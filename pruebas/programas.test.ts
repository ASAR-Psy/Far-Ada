// Compila y ejecuta los programas de lecciones y retos con un Arduino simulado (int de 16 bits, como el Uno).
// No sustituye a probarlos en una placa: comprueba la escritura y la lógica, no la electrónica.
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { lecciones, retos } from '../src/lib/contenido.ts';
import { umbrales } from '../src/lib/medicion.ts';
import type { Interactivo, PasoTraza } from '../src/lib/tipos.ts';

/* ---------- Simuladores paso a paso ---------- */

type Traza = Extract<Interactivo, { tipo: 'traza' }>;
const TIPO = '(?:const )?(unsigned long|int|long|float|bool)';

/** Ejecuta la traza de verdad y anota qué queda después de cada línea. */
function ejecutarTraza(t: Traza): Omit<PasoTraza, 'nota'>[] {
  const nombres = [...new Set(t.pasos.flatMap((p) => Object.keys(p.vars ?? {})))];
  const foto = `(()=>{const o={};${nombres.map((n) => `try{o.${n}=String(${n})}catch{}`).join('')}return o})()`;
  const tipos = new Map<string, string>();
  const js = t.codigo.map((linea, i) => {
    const k = i + 1, l = linea.trim();
    let m: RegExpMatchArray | null;
    if (!l || /^(\}|\} else \{|\/\/.*)$/.test(l)) return l;
    if ((m = l.match(/^void (setup|loop)\(\) \{(\}?)$/))) return `function ${m[1]}(){${m[2]}`;
    if ((m = l.match(/^(?:void|int|float|bool|long) (\w+)\((.*)\) \{$/))) return `function ${m[1]}(${m[2].replace(new RegExp(TIPO + ' ', 'g'), '')}){__p(${k},${foto});`;
    if ((m = l.match(/^for \(int (\w+) = (.+?); (.+?); (.+?)\) \{$/))) return `for(let ${m[1]}=${m[2]};__c(${k},${m[3]},${foto});${m[4]}){`;
    if ((m = l.match(/^(if|while) \((.+)\) \{$/))) return `${m[1]}(__c(${k},${m[2]},${foto})){`;
    if ((m = l.match(/^return (.+);$/))) return `{const __z=${m[1]};__p(${k},${foto});return __z}`;
    if ((m = l.match(new RegExp(`^${TIPO} (\\w+) = (.+);$`)))) { tipos.set(m[2], m[1]); return `let ${m[2]}=__t(${JSON.stringify(m[1])},${m[3]});__p(${k},${foto});`; }
    if ((m = l.match(/^(\w+) = (.+);$/))) return `${m[1]}=__t(${JSON.stringify(tipos.get(m[1]))},${m[2]});__p(${k},${foto});`;
    if (/;$/.test(l)) return `${l}__p(${k},${foto});`;
    throw new Error(`Línea que la prueba no entiende: ${l}`);
  }).join('\n');
  const pasos: Omit<PasoTraza, 'nota'>[] = [], lecturas = [...(t.lecturas ?? [])];
  let salida: string | undefined, vuelta = 0;
  const __p = (linea: number, vars: Record<string, string>) => { pasos.push({ linea, vars, ...(salida === undefined ? {} : { salida }) }); salida = undefined; };
  const entorno = {
    __p, __c: (k: number, c: boolean, v: Record<string, string>) => (__p(k, v), c),
    __t: (tipo: string, v: number | boolean) => (tipo === 'int' ? (Math.trunc(Number(v)) << 16) >> 16 : v),
    Serial: { begin() {}, println(x: unknown) { salida = String(x); } },
    pinMode() {}, digitalWrite() {}, delay() {}, analogRead: () => lecturas.shift(), millis: () => t.tiempos![vuelta],
    OUTPUT: 1, INPUT_PULLUP: 2, HIGH: 1, LOW: 0, A0: 14
  };
  const { setup, loop } = new Function(...Object.keys(entorno), `${js}\nreturn {setup:typeof setup==='function'?setup:()=>{},loop}`)(...Object.values(entorno));
  setup();
  for (; vuelta < (t.vueltas ?? 0); vuelta++) loop();
  return pasos;
}

const trazas = lecciones.flatMap((l) => l.explicacion.flatMap((p) => (p.interactivo?.tipo === 'traza' ? [[`${l.id} · ${p.titulo}`, p.interactivo] as const] : [])));

describe('simuladores paso a paso', () => {
  it('hay varios', () => expect(trazas.length).toBeGreaterThanOrEqual(6));
  it.each(trazas)('%s: muestra lo mismo que el programa real', (_, t) => {
    expect(t.pasos.map(({ nota, vars, ...p }) => ({ ...p, vars: vars ?? {} }))).toEqual(ejecutarTraza(t));
    for (const p of t.pasos) expect(p.nota).toBeTruthy();
  });
});

/* ---------- Compilación ---------- */

const parece = (c: string) => /;\s*(\/\/.*)?$/m.test(c);
const programas = new Map<string, string>(), rotos = new Map<string, string>();
const poner = (id: string, codigo: string | undefined, roto = false) => { if (codigo && parece(codigo)) (roto ? rotos : programas).set(id, codigo); };
for (const l of lecciones) {
  l.explicacion.forEach((p, i) => { poner(`${l.id}-p${i + 1}`, p.codigo); if (p.interactivo?.tipo === 'traza') poner(`${l.id}-p${i + 1}`, p.interactivo.codigo.join('\n')); });
  for (const e of l.ejercicios) {
    const buena = e.opciones?.find((o) => o.correcta)?.texto.replace(/`/g, '') ?? '';
    poner(e.id, e.codigo?.replace('____', buena), e.noCompila);
    if (e.lenguaje === 'codigo') poner(e.id, [e.prefijo, ...e.bloques!, e.sufijo].filter((x) => x !== undefined).join('\n'));
  }
}
for (const r of retos) r.pasos.forEach((p, i) => poner(`${r.id}-paso${i + 1}`, p.codigo));

/** Completa un fragmento para que sea un programa con setup() y loop(). `ver`: variables que se escriben al final del fragmento. */
function entero(codigo: string, ver: string[] = []) {
  const fragmento = !/^(void|int|float|bool|long) \w+\(.*\) \{/m.test(codigo);
  const c = fragmento ? `void loop() {\n${codigo}\n${ver.map((v) => `Serial.println(${v});`).join('')}\n}` : codigo;
  return c + (/void setup\(/.test(c) ? '' : '\nvoid setup() {}') + (/void loop\(/.test(c) ? '' : '\nvoid loop() {}');
}

const PRELUDIO = `
#include <cstdio>
#include <vector>
#define HIGH 1
#define LOW 0
#define INPUT 0
#define OUTPUT 1
#define INPUT_PULLUP 2
#define constrain(x,a,b) ((x)<(a)?(a):((x)>(b)?(b):(x)))
const int A0 = 14; int S_LED = 0;
std::vector<int> E_; size_t e_ = 0;
int entrada_() { return E_.empty() ? 0 : E_[e_ < E_.size() ? e_++ : E_.size() - 1]; }
int analogRead(int) { return entrada_(); }
int digitalRead(int) { return entrada_(); }
unsigned long millis() { return entrada_(); }
void delay(unsigned long) {} void pinMode(int, int) {}
void digitalWrite(int, int v) { printf("[%d]", v); } void analogWrite(int, int v) { printf("[%d]", v); }
long map(long x, long a, long b, long c, long d) { return (x - a) * (d - c) / (b - a) + c; }
struct { void begin(long) {}
  void print(const char* s) { printf("%s", s); } void print(long n) { printf("%ld", n); } void print(int n) { printf("%d", n); } void print(double n) { printf("%.2f", n); }
  template <class T> void println(T x) { print(x); printf("\\n"); } } Serial;
#define int short
int lectura = 0, antes = HIGH, cuenta = 0; unsigned long anterior = 0; bool encendido = false, encendida = false;
void parpadear() { printf("*"); }
`;

interface Caso { id: string; nombre: string; entradas?: number[]; vueltas?: number; ver?: string[]; sale: string }
const casos: Caso[] = [
  { id: 'e3-l2-p3', nombre: 'división entera y con decimales', ver: ['mal', 'bien'], sale: '0.00\n2.50\n' },
  { id: 'e3-l2-a', nombre: 'x termina en 14', ver: ['x'], sale: '14\n' },
  { id: 'e3-l2-c', nombre: 'el int se desborda', ver: ['cuenta'], sale: '-32768\n' },
  { id: 'e3-l2-e', nombre: 'el voltaje siempre es cero', entradas: [900], ver: ['voltaje'], sale: '0.00\n' },
  { id: 'e3-l2-f', nombre: 'enciende si pasa de 2,5 V', entradas: [300, 700], vueltas: 2, sale: '[0][1]' },
  { id: 'e3-l3-p3', nombre: 'el LED sigue al botón', entradas: [1, 0, 1], vueltas: 3, sale: '[0][1][0]' },
  { id: 'e3-l4-a', nombre: 'print y println', sale: '123\n4\n' },
  { id: 'e3-l4-f', nombre: 'línea con nombre', entradas: [512], sale: 'Lectura: 512\n' },
  { id: 'e3-l5-p1', nombre: 'tres parpadeos', sale: '[1][0][1][0][1][0]' },
  { id: 'e3-l5-p3', nombre: 'espera al botón', entradas: [1, 1, 0], sale: '[1]' },
  { id: 'e3-l5-a', nombre: 'cinco vueltas', sale: '*****' },
  { id: 'e3-l5-c', nombre: 'cuatro líneas', sale: '10\n7\n4\n1\n' },
  { id: 'e3-l5-f', nombre: 'promedio de diez', entradas: [500, 510, 520, 530, 540, 460, 470, 480, 490, 500], sale: '500\n' },
  { id: 'e3-l6-p1', nombre: 'parpadear(3)', sale: '[1][0][1][0][1][0]' },
  { id: 'e3-l6-p3', nombre: 'lectura a voltios', entradas: [512], sale: '2.50\n' },
  { id: 'e3-l6-d', nombre: 'sin paréntesis no enciende', vueltas: 2, sale: '' },
  { id: 'e3-l6-e', nombre: 'siempre muestra 1', vueltas: 3, sale: '1\n1\n1\n' },
  { id: 'e3-l7-p3', nombre: 'map da 127 a la mitad', entradas: [512], sale: '[127]' },
  { id: 'e3-l7-c', nombre: 'map descarta decimales', ver: ['brillo'], sale: '127\n' },
  { id: 'e3-l7-f', nombre: 'el brillo no se sale', entradas: [100, 500, 900], vueltas: 3, sale: '[0][127][255]' },
  { id: 'e3-l8-p1', nombre: 'cambia cada segundo', entradas: [400, 1000, 1500, 2000], vueltas: 4, sale: '[1][0]' },
  { id: 'e3-l8-d', nombre: 'sin guardar la hora cambia siempre', entradas: [900, 1000, 1001, 1002], vueltas: 4, sale: '[1][0][1]' },
  { id: 'e3-l8-f', nombre: 'lleva el estado en cada vuelta', entradas: [100, 500, 600, 1000], vueltas: 4, sale: '[0][1][1][0]' },
  { id: 'e3-r1-paso3', nombre: 'reto: cada pulsación cambia y cuenta una vez', entradas: [1, 0, 0, 0, 1, 1, 0, 1], vueltas: 8, sale: '[1]1\n[0]2\n' },
  { id: 'e3-r2-paso1', nombre: 'reto: muestra la lectura', entradas: [321], sale: '321\n' },
  { id: 'e3-r2-paso6', nombre: 'reto: dos umbrales sin parpadeo', entradas: [700, 500, 390, 500, 590, 610, 500], vueltas: 7, sale: '[0]700\n[0]500\n[1]390\n[1]500\n[1]590\n[0]610\n[0]500\n' }
];

const hay = spawnSync('c++', ['--version']).status === 0;
describe.skipIf(!hay)('programas de Arduino', () => {
  let carpeta: string;
  const nombre = (id: string) => 'P_' + id.replace(/\W/g, '_');
  const escribir = (archivo: string, texto: string) => { const ruta = join(carpeta, archivo); writeFileSync(ruta, texto); return ruta; };
  const salidas = new Map<string, string>();
  beforeAll(() => {
    carpeta = mkdtempSync(join(tmpdir(), 'far-ada-'));
    const piezas = [...programas].map(([id, c]) => `namespace ${nombre(id)} {\n#line 1 "${id}"\n${entero(c, casos.find((x) => x.id === id)?.ver)}\n}`);
    const pruebas = casos.map((c, i) => `if(n==${i}){using namespace ${nombre(c.id)};E_={${(c.entradas ?? []).join(',')}};${nombre(c.id)}::setup();for(long v=0;v<${c.vueltas ?? 1};v++)${nombre(c.id)}::loop();}`);
    const fuente = escribir('todo.cpp', `${PRELUDIO}${piezas.join('\n')}\n#undef int\nint main(int c,char**v){int n=v[1][0]*0;sscanf(v[1],"%d",&n);\n${pruebas.join('\n')}\nreturn 0;}`);
    const programa = join(carpeta, 'todo');
    execFileSync('c++', ['-std=c++17', '-w', fuente, '-o', programa], { stdio: ['ignore', 'ignore', 'pipe'] });
    casos.forEach((c, i) => salidas.set(c.nombre, execFileSync(programa, [String(i)], { encoding: 'utf8', timeout: 5000 })));
  }, 60000);
  afterAll(() => { if (carpeta) rmSync(carpeta, { recursive: true }); });

  it('compilan todos', () => expect(programas.size).toBeGreaterThan(45));
  it.each(casos)('$id: $nombre', (c) => expect(salidas.get(c.nombre)).toBe(c.sale));
  it('los que tienen un error a propósito no compilan', () => {
    expect(rotos.size).toBeGreaterThan(0);
    for (const [id, c] of rotos) {
      const r = spawnSync('c++', ['-std=c++17', '-fsyntax-only', escribir(`${id}.cpp`, PRELUDIO + entero(c))], { encoding: 'utf8', env: { ...process.env, LC_ALL: 'C' } });
      expect(r.status).not.toBe(0);
      // Según el sistema, el compilador usa comillas rectas o curvas.
      expect(r.stderr).toMatch(/expected ['‘];['’]/);
    }
  });
});

describe('umbrales de la lámpara', () => {
  it('propone dos números separados entre las dos lecturas', () => {
    expect(umbrales('200', '700')).toMatchObject({ bajo: 400, alto: 500 });
    expect(umbrales('0', '1023')).toMatchObject({ bajo: 409, alto: 614 });
  });
  it('explica lecturas imposibles, al revés o muy juntas', () => {
    expect(umbrales('', '700')).toEqual({ nota: '' });
    expect(umbrales('700', '200').nota).toContain('intercambiadas');
    expect(umbrales('300', '320').nota).toContain('muy cerca');
    for (const x of ['1024', '2,5', '-3', 'hola']) { const u = umbrales('100', x); expect(u.bajo).toBeUndefined(); expect(u.nota).toContain('0 y 1023'); }
  });
});

import { describe, expect, it } from 'vitest';
import { etapas, lecciones, piezasBase, retos } from '../src/lib/contenido.ts';
import { calcular, escribir, leer, parecido } from '../src/lib/numeros.ts';
import { barajar, completar, corregir } from '../src/lib/ejercicio.ts';
import { conclusionLuz, leerLed, leerLuz, type Medicion } from '../src/lib/medicion.ts';
import { rellenar } from '../src/lib/texto.ts';

const todos = lecciones.flatMap((l) => l.ejercicios.map((e) => [e.id, e] as const));

describe('contenido', () => {
  it('no repite identificadores', () => {
    for (const ids of [lecciones.map((l) => l.id), todos.map(([id]) => id), retos.map((r) => r.id), piezasBase.map((p) => p.id)]) expect(new Set(ids).size).toBe(ids.length);
  });
  it('las lecciones cubren todos los tipos de ejercicio', () => {
    expect(lecciones.length).toBeGreaterThanOrEqual(3);
    expect(new Set(todos.map(([, e]) => e.tipo))).toEqual(new Set(['predecir', 'calcular', 'ordenar', 'falla', 'completar']));
  });
  it('cada lección tiene fuentes seguras y etapa válida', () => {
    for (const l of [...lecciones, ...retos]) {
      expect(etapas.some((e) => e.numero === l.etapa)).toBe(true);
      expect(l.fuentes.length).toBeGreaterThan(0);
      for (const f of l.fuentes) expect(f.url).toMatch(/^https:\/\//);
    }
  });

  it.each(todos)('%s: una respuesta correcta y explicación para cada error', (_, e) => {
    expect([e.opciones, e.numero, e.bloques].filter(Boolean)).toHaveLength(1);
    expect(e.bien && e.concepto).toBeTruthy();
    if (e.opciones) {
      expect(e.opciones.filter((o) => o.correcta)).toHaveLength(1);
      expect(new Set(e.opciones.map((o) => o.texto)).size).toBe(e.opciones.length);
      for (const o of e.opciones) if (!o.correcta) expect(o.titulo && o.porque && o.pista).toBeTruthy();
      for (const o of e.opciones) if (o.comprobacion) {
        const [cuenta, valor] = o.comprobacion.split('=');
        expect(parecido(calcular(cuenta), Number(valor), 1e-9)).toBe(true);
        // Si la opción es una cantidad, debe ser la de la cuenta.
        const n = leer(o.texto);
        if (n.length) expect(n[0]).toBeCloseTo(Number(valor), 9);
      }
    }
    // El hueco de «completar» se muestra como ____ en el código.
    if (e.tipo === 'completar') expect(e.codigo?.split('____')).toHaveLength(2);
    if (e.bloques) {
      const bien = e.bloques.map((_, i) => i);
      expect(corregir(e, {}, { orden: bien }).bien).toBe(true);
      for (let i = 0; i < 30; i++) expect(corregir(e, {}, { orden: barajar(e) }).bien).toBe(false);
    }
  });

  const numericos = todos.flatMap(([id, e]) => (e.numero ? [e.numero.datos, ...(e.numero.variantes ?? [])].map((d, i) => [`${id} (datos ${i + 1})`, e, d] as const) : []));
  it.each(numericos)('%s: recalcula el resultado y distingue los errores', (_, e, d) => {
    const n = e.numero!, resultado = calcular(n.formula, d), datos = completar(e, d);
    expect(resultado).toBeGreaterThan(0);
    // Lo que la app muestra como solución debe aceptarse al escribirlo.
    expect(corregir(e, datos, { texto: escribir(resultado) }).bien).toBe(true);
    expect(parecido(leer(escribir(resultado))[0], resultado, 0.001)).toBe(true);
    for (const x of n.errores) {
      const malo = calcular(x.formula, d);
      if (parecido(malo, resultado)) throw new Error(`"${x.formula}" da el resultado correcto con ${JSON.stringify(d)}`);
      expect(corregir(e, datos, { texto: escribir(malo) }).bien).toBe(false);
    }
    for (const t of [e.enunciado, e.bien, n.otro.pista, ...n.errores.flatMap((x) => [x.titulo, x.porque, x.pista])]) expect(rellenar(t, datos)).not.toMatch(/\{\w+\}/);
  });
});

describe('cálculos citados en los textos', () => {
  it.each([
    ['5 V y 1 kΩ dan 5 mA', '5 / 1000 * 1000', 5], ['5 V y 2 kΩ dan 2,5 mA', '5 / 2000 * 1000', 2.5],
    ['3 V y 15 mA piden 200 Ω', '(5 - 2) / 0.015', 200], ['con 220 Ω pasan 13,6 mA', '(5 - 2) / 220 * 1000', 13.6],
    ['con 10 kΩ pasan 0,3 mA', '(5 - 2) / 10000 * 1000', 0.3], ['10 kΩ deja pasar unas 45 veces menos que 220 Ω', '10000 / 220', 45],
    ['serie: 5 V con 1 y 1,5 kΩ dan 2 mA', '5 / (1 + 1.5)', 2], ['serie: 5 V con 1 y 1 kΩ dan 2,5 mA', '5 / (1 + 1)', 2.5], ['serie: 5 V con 1 y 4 kΩ dan 1 mA', '5 / (1 + 4)', 1],
    ['paralelo: 300 y 600 Ω dan 200 Ω', '300 * 600 / (300 + 600)', 200], ['paralelo: 5 V en 1 y 2 kΩ dan 7,5 mA', '5 / 1 + 5 / 2', 7.5], ['5 V y 10 kΩ dan 0,5 mA', '5 / 10', 0.5],
    ['divisor de 1 y 2 kΩ: 3,33 V', '5 * 2 / (1 + 2)', 3.33], ['divisor al revés: 1,67 V', '5 * 1 / (2 + 1)', 1.67], ['lectura 512: 2,5 V', '512 / 1023 * 5', 2.5], ['un paso de analogRead: 0,005 V', '5 / 1023', 0.00489],
    ['un int en milisegundos: 32,8 s', '32767 / 1000', 32.8], ['unsigned long en días: 49,7', '4294967295 / 1000 / 3600 / 24', 49.7], ['8 GB son 4 millones de veces 2 kB', '8000000 / 2 / 1000000', 4], ['64 de 255 es cerca de 0,25', '64 / 255', 0.25], ['INPUT_PULLUP: 5 V y 20 kΩ dan 0,25 mA', '5 / 20', 0.25],
    ['mixto: 1 kΩ y dos ramas de 2 kΩ dan 2,5 mA', '5 / (1 + 2 * 2 / (2 + 2))', 2.5]
  ])('%s', (_, cuenta, valor) => expect(parecido(calcular(cuenta), valor, 0.015)).toBe(true));
});

describe('retos', () => {
  it.each(retos.map((r) => [r.id, r] as const))('%s: materiales en el kit, riesgo y lección previa', (_, r) => {
    for (const m of r.materiales) expect(piezasBase.some((p) => p.id === m.kit), m.kit).toBe(true);
    expect(r.riesgo.acciones.length).toBeGreaterThan(0);
    expect(lecciones.some((l) => l.id === r.leccionPrevia)).toBe(true);
    // Ninguna resistencia del reto supera los 20 mA de diseño de un pin.
    const m = r.medicion;
    if (m?.tipo === 'led') for (const ohm of m.resistencias) expect(((m.fuente - 1.6) / ohm) * 1000).toBeLessThan(20);
    if (m?.tipo === 'luz') expect((m.fuente / m.fija) * 1000).toBeLessThan(20);
  });
});

describe('etapa 2', () => {
  const numeros = (t: string) => [...t.replace(/\u00a0/g, ' ').matchAll(/(\d+(?:,\d+)?) ?(kΩ|Ω|mA|V)/g)].map((x) => ({ n: Number(x[1].replace(',', '.')), u: x[2] }));
  const uno = (t: string | undefined, u: string) => numeros(t ?? '').find((x) => x.u === u)?.n;
  const diagramas = lecciones.filter((l) => l.etapa === 2).flatMap((l) => [
    ...l.explicacion.map((p, i) => [`${l.id} página ${i + 1}`, p.diagrama] as const),
    ...l.ejercicios.flatMap((e) => [[e.id, e.tipo === 'falla' ? undefined : e.diagrama] as const, [`${e.id} resuelto`, e.diagramaBien] as const])
  ]).flatMap(([n, d]) => (d ? [[n, d] as const] : []));

  it('los datos de cada serie son coherentes entre sí', () => {
    const e = lecciones.flatMap((l) => l.ejercicios).find((x) => x.id === 'e2-l1-d')!;
    for (const d of [e.numero!.datos, ...e.numero!.variantes!]) expect(d.I * (d.A + d.B)).toBeCloseTo(d.V, 9);
  });
  it.each(diagramas)('%s: lo que muestra el dibujo cumple la ley de Ohm', (_, d) => {
    if (d.tipo === 'ramas' && !d.arriba) for (const r of d.ramas) {
      const v = uno(d.fuente, 'V'), k = uno(r.etiqueta, 'kΩ'), i = uno(r.dato, 'mA');
      if (v && k && i !== undefined) expect(v / k).toBeCloseTo(i, 2);
    }
    if (d.tipo === 'divisor') {
      const v = uno(d.fuente, 'V'), a = uno(d.arriba?.etiqueta, 'kΩ'), b = uno(d.abajo?.etiqueta, 'kΩ'), s = uno(d.salida, 'V');
      if (v && a && b && s !== undefined) expect((v * b) / (a + b)).toBeCloseTo(s, 2);
    }
  });
  it('en paralelo, los puntos van en proporción a la corriente', () => {
    for (const [n, d] of diagramas) if (d.tipo === 'ramas' && !d.arriba) {
      const [a, b] = d.ramas.map((r) => ({ k: uno(r.etiqueta, 'kΩ'), r: r.ritmo! }));
      if (a.k && b.k) expect(a.k === b.k ? a.r === b.r : a.k < b.k === a.r > b.r, n).toBe(true);
    }
  });
});

describe('medidor de luz', () => {
  const m = retos.find((r) => r.id === 'e2-r1')!.medicion as Extract<Medicion, { tipo: 'luz' }>;
  it('calcula la LDR y la lectura del Arduino', () => {
    const l = leerLuz(m, '10 000', '2,5');
    expect(l.ohmios).toBeCloseTo(10000, 6);
    expect(l.medido).toBe('10\u00a0kΩ');
    expect(l.nota).toContain('512');
    expect(leerLuz(m, '10000', '0,5').ohmios).toBeCloseTo(90000, 6);
  });
  it('reconoce conexiones sueltas y datos imposibles', () => {
    expect(leerLuz(m, '10000', '0').nota).toContain('LDR');
    expect(leerLuz(m, '10000', '5').nota).toContain('GND');
    expect(leerLuz(m, '10000', '2500').nota).toContain('milivoltios');
    expect(leerLuz(m, '220', '2').nota).toContain('1\u00a0kΩ o más');
    for (const x of ['0', '5', '2500', 'hola']) expect(leerLuz(m, '10000', x).ohmios).toBeUndefined();
  });
  it('concluye solo cuando están las tres', () => {
    const c = (...v: string[]) => conclusionLuz(v.map((x) => leerLuz(m, '10000', x)));
    expect([c('0,3', '2', ''), c('0,3', '2', '4'), c('4', '2', '0,3'), c('2', '0,3', '4')].map((x) => x.slice(0, 11))).toEqual(['', 'Más luz, má', 'Tu medidor ', 'El voltaje ']);
  });
  it('el reto del LED sigue comparando igual', () => {
    const r = retos.find((x) => x.id === 'e1-r1')!.medicion as Extract<Medicion, { tipo: 'led' }>;
    expect(leerLed(r, '220', '3').medido).toBe('13,6\u00a0mA');
    expect(leerLed(r, '100', '3').nota).toContain('220');
    expect(leerLed(r, '', '')).toEqual({});
  });
});

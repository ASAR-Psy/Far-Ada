import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import type { CambioKit, Evento } from '../src/lib/tipos.ts';
import { calcular, escribir, leer } from '../src/lib/numeros.ts';
import { formato, unir } from '../src/lib/texto.ts';
import { calcularSemana, claveDia, mensajeSemana } from '../src/lib/racha.ts';
import { agenda, pendientes, proximo } from '../src/lib/repaso.ts';
import { combinar, leerCopia } from '../src/lib/copia.ts';
import { ejercicios, leccionPorId, lecciones, piezasBase, retos } from '../src/lib/contenido.ts';
import { corregir, elegirDatos, pregunta } from '../src/lib/ejercicio.ts';
import { crearSesion, seguidos, sesionValida } from '../src/lib/sesion.ts';
import { materialesDe, piezasActuales } from '../src/lib/kit.ts';
import { crearRecordatorio } from '../src/lib/recordatorio.ts';
import { circula } from '../src/lib/circuito.ts';
import * as almacen from '../src/lib/almacen.ts';

const buscar = (id: string) => ejercicios.get(id)?.ejercicio;
const sesion = (dia: string, leccion: string | null = null): Evento => ({ tipo: 'sesion', id: `s-${dia}-${leccion}`, cuando: Date.parse(`${dia}T18:00`), dia, leccion, aciertos: 5, total: 6 });
const respuesta = (ejercicio: string, cuando: Date, bien: boolean, id = `r-${ejercicio}-${+cuando}`): Evento => ({ tipo: 'respuesta', id, cuando: +cuando, ejercicio, bien });
const dia = (t: string) => new Date(`${t}T18:00`);

describe('números', () => {
  it('escribe con coma y separa los miles', () => {
    expect([0.5, 0.0005, 10000, 1000, 13.636363, 0.1 + 0.2, 0].map(escribir)).toEqual(['0,5', '0,0005', '10\u00a0000', '1000', '13,64', '0,3', '0']);
  });
  it('lee lo que una persona escribiría', () => {
    expect(leer('0,5')).toEqual([0.5]); expect(leer(' 0.5 mA')).toEqual([0.5]); expect(leer('10 000 Ω')).toEqual([10000]); expect(leer(',5')).toEqual([0.5]);
    expect(leer('4.700')).toEqual([4.7, 4700]); expect(leer('hola')).toEqual([]); expect(leer('')).toEqual([]); expect(leer('5/2')).toEqual([]);
  });
  it('calcula con prioridad y rechaza lo que no es una cuenta', () => {
    expect(calcular('(V - L) / (M / 1000)', { V: 5, L: 2, M: 10 })).toBeCloseTo(300);
    expect(calcular('2 + 3 * 4 - -1')).toBe(15);
    for (const x of ['alert(1)', '2 +', '(2', '2; 3', '2 3']) expect(() => calcular(x)).toThrow();
  });
});

describe('texto', () => {
  it('escapa HTML y aplica el formato mínimo', () => expect(formato('<b>x</b> **y** `<z>`')).toBe('&lt;b&gt;x&lt;/b&gt; <b>y</b> <code>&lt;z&gt;</code>'));
  it('no separa el número de su unidad', () => { expect(unir('pasan 5 mA y 10 kΩ')).toBe('pasan 5\u00a0mA y 10\u00a0kΩ'); expect(unir('hay 5 Veces')).toBe('hay 5 Veces'); });
});

describe('racha', () => {
  // Semana del lunes 28 de diciembre de 2026 al domingo 3 de enero de 2027.
  it('empieza vacía y suma un día', () => {
    expect(calcularSemana([], dia('2026-12-28'))).toMatchObject({ racha: 0, total: 0, faltan: 5, hoyHecho: false });
    expect(calcularSemana([sesion('2026-12-28')], dia('2026-12-28'))).toMatchObject({ racha: 1, hoyHecho: true, dias: [{ letra: 'L' }] });
  });
  it('dos sesiones el mismo día cuentan una vez', () => expect(calcularSemana([sesion('2026-12-28'), sesion('2026-12-28', 'e1-l1')], dia('2026-12-28')).total).toBe(1));
  it('descansar dos días no la rompe, y cruza el año', () => {
    const s = ['2026-12-28', '2026-12-29', '2026-12-31', '2027-01-01', '2027-01-03'].map((d) => sesion(d));
    expect(calcularSemana(s, dia('2027-01-04')).racha).toBe(5);
    expect(calcularSemana([...s, sesion('2027-01-04')], dia('2027-01-04')).racha).toBe(6);
  });
  it('la semana de arranque pide solo los días que quedaban', () => {
    const s = [sesion('2027-01-02'), sesion('2027-01-03')]; // sábado y domingo
    expect(calcularSemana(s, dia('2027-01-03')).meta).toBe(2);
    expect(calcularSemana(s, dia('2027-01-05')).racha).toBe(2);
  });
  it('una semana incompleta reinicia la racha pero no el total', () => {
    const s = [...['2026-12-28', '2026-12-29'].map((d) => sesion(d)), sesion('2027-01-05')];
    expect(calcularSemana(s, dia('2027-01-05'))).toMatchObject({ racha: 1, total: 3 });
  });
  it('un reto físico también carga el día', () => expect(calcularSemana([{ tipo: 'reto', id: 'x', cuando: 1, dia: '2026-12-28', reto: 'e1-r1', medidas: [] }], dia('2026-12-28')).hoyHecho).toBe(true));
  it('los mensajes no castigan', () => {
    for (const hechos of [[], ['2026-12-28'], ['2026-12-28', '2026-12-29', '2026-12-30', '2026-12-31', '2027-01-01']])
      for (const hoy of ['2026-12-28', '2026-12-30', '2027-01-01', '2027-01-03']) {
        const m = mensajeSemana(calcularSemana(hechos.filter((d) => d <= hoy).map((d) => sesion(d)), dia(hoy)));
        expect(m).not.toMatch(/perdiste|fallaste|undefined|NaN/i);
      }
  });
  it('usa la fecha local, no la de Londres', () => expect(claveDia(new Date(2026, 11, 26, 23, 50))).toBe('2026-12-26'));
});

describe('repaso espaciado', () => {
  const hoy = dia('2026-12-28');
  it('lo que cuesta vuelve mañana; lo que sale bien, más tarde', () => {
    const a = agenda([respuesta('mal', hoy, false), respuesta('bien', hoy, true)]);
    expect(pendientes(a, dia('2026-12-29'))).toEqual(['mal']);
    expect(a.get('bien')!.scheduled_days).toBeGreaterThan(1);
    expect(proximo(a, hoy)).toEqual({ dias: 1, cuantos: 1 });
  });
  it('acertar varias veces aleja el repaso', () => {
    let evs: Evento[] = [], f = hoy, previo = 0;
    for (let i = 0; i < 4; i++) { evs = [...evs, respuesta('x', f, true)]; const c = agenda(evs).get('x')!; expect(c.scheduled_days).toBeGreaterThan(previo); previo = c.scheduled_days; f = c.due; }
  });
  it('el orden de llegada de los datos no cambia el resultado', () => {
    const e = [respuesta('x', hoy, false), respuesta('x', dia('2026-12-29'), true), respuesta('x', dia('2027-01-02'), true)];
    expect(agenda([...e].reverse()).get('x')!.due).toEqual(agenda(e).get('x')!.due);
  });
});

describe('sesión', () => {
  const [l1, l2] = lecciones;
  it('la primera es solo la lección', () => {
    const s = crearSesion(l1, new Map(), buscar);
    expect(s.pasos.map((p) => p.tipo)).toEqual([...l1.explicacion.map(() => 'pagina'), ...l1.ejercicios.map(() => 'ejercicio')]);
  });
  it('la siguiente empieza con el repaso pendiente', () => {
    const a = agenda(l1.ejercicios.map((e) => respuesta(e.id, dia('2026-12-28'), false)));
    const s = crearSesion(l2, a, buscar, dia('2026-12-29'));
    expect(s.pasos.filter((p) => p.tipo === 'repaso')).toHaveLength(l1.ejercicios.length);
    expect(sesionValida(s, leccionPorId, buscar)).toBe(true);
  });
  it('rechaza una sesión guardada que ya no encaja', () => {
    for (const x of [null, {}, { leccion: 'zz', i: 0, pasos: [{ tipo: 'pagina', pagina: 0 }] }, { leccion: 'e1-l1', i: 99, pasos: [] }, { leccion: null, i: 0, pasos: [{ tipo: 'repaso', ejercicio: 'zz', datos: {} }] }]) expect(sesionValida(x, leccionPorId, buscar)).toBe(false);
  });
  it('la pregunta a Claude lleva el contexto y pide guía', () => {
    const e = buscar('e1-l2-b')!, t = pregunta({ leccion: 'Ley de Ohm', ejercicio: e, datos: elegirDatos(e, false), respuesta: { texto: '27' }, duda: 'no entiendo' });
    for (const x of ['Lección: Ley de Ohm', '9 V', '3 kΩ', 'Mi respuesta: 27 mA', 'Mi duda: no entiendo', 'No me des la solución']) expect(t).toContain(x);
    expect(t).not.toMatch(/\{\w+\}/);
  });
  it('cada error numérico recibe su propia explicación', () => {
    const e = buscar('e1-l2-b')!, d = elegirDatos(e, false), t = (x: string) => { const r = corregir(e, d, { texto: x }); return r.bien ? 'bien' : r.ayuda.titulo; };
    expect(t('3')).toBe('bien'); expect(t('0,003')).toMatch(/amperios/); expect(t('27')).toMatch(/multiplicaste/); expect(t('3000')).toMatch(/de más/); expect(t('77')).toMatch(/por partes/);
  });
});

describe('Mi kit', () => {
  const reto = retos[0];
  it('avisa qué falta, qué confirmar y qué tienes', () => {
    const cambio = (id: string, cantidad: number): CambioKit => ({ id, cantidad, cambiado: 1 });
    const est = (c: CambioKit[], id: string) => materialesDe(reto, piezasActuales(piezasBase, c)).find((m) => m.kit === id)!.estado;
    expect(est([], 'arduino-uno')).toBe('confirmar'); expect(est([cambio('arduino-uno', 1)], 'arduino-uno')).toBe('tengo');
    expect(est([cambio('resistencia-220', 3)], 'resistencia-220')).toBe('tengo'); expect(est([cambio('led', 0)], 'led')).toBe('falta'); expect(est([cambio('jumpers', 1)], 'jumpers')).toBe('falta');
  });
  it('el catálogo no trae piezas de nadie', () => { for (const p of piezasActuales(piezasBase, [])) expect(p.cantidad, p.id).toBeNull(); });
  it('suma piezas propias y oculta las borradas', () => {
    const mia: CambioKit = { id: 'mia-1', nombre: 'Zócalo', categoria: 'Otros', cantidad: 2, cambiado: 1 };
    expect(piezasActuales(piezasBase, [mia]).at(-1)).toMatchObject({ nombre: 'Zócalo', propia: true });
    expect(piezasActuales(piezasBase, [{ ...mia, borrada: true }])).toHaveLength(piezasBase.length);
  });
});

describe('copias', () => {
  const base = { app: 'far-ada', version: 1, creada: 1, eventos: [sesion('2026-12-28')], kit: [], colores: null, movimiento: null };
  it('combinar no pierde ni duplica, en cualquier orden', () => {
    const a = { eventos: [sesion('2026-12-28'), sesion('2026-12-29')], kit: [{ id: 'led', cantidad: 15, cambiado: 5 }], colores: null, movimiento: { valor: 'no' as const, cambiado: 9 } };
    const b = { eventos: [sesion('2026-12-29'), sesion('2026-12-30')], kit: [{ id: 'led', cantidad: 9, cambiado: 8 }], colores: { eleccion: { principal: '#3F6212', acento: '#F59E0B', bateria: null, fondo: '#F3F7E9' }, cambiado: 3 }, movimiento: { valor: 'suave' as const, cambiado: 2 } };
    for (const j of [combinar(a, b), combinar(b, a), combinar(combinar(a, b), b)]) { expect(j.eventos).toHaveLength(3); expect(j.kit).toEqual([{ id: 'led', cantidad: 9, cambiado: 8 }]); expect(j.colores).toEqual(b.colores); expect(j.movimiento).toEqual(a.movimiento); }
  });
  it('acepta una copia sana y rechaza las que no', () => {
    expect(leerCopia(JSON.stringify(base)).eventos).toHaveLength(1);
    for (const x of ['hola', '{}', JSON.stringify({ ...base, version: 2 }), JSON.stringify({ ...base, eventos: [{ tipo: 'sesion' }] }), JSON.stringify({ ...base, eventos: [{ ...sesion('2026-13-99') }] }), JSON.stringify({ ...base, kit: [{ id: 'led', cantidad: -1, cambiado: 1 }] })]) expect(() => leerCopia(x)).toThrow();
  });
  it('acepta copias anteriores a las animaciones', () => { const { movimiento: _, ...vieja } = base; expect(leerCopia(JSON.stringify(vieja))).toMatchObject({ movimiento: null, eventos: { length: 1 } }); });
  it('ignora colores inválidos sin perder el progreso', () => expect(leerCopia(JSON.stringify({ ...base, colores: { eleccion: { principal: 'url(x)' }, cambiado: 1 } })).colores).toBeNull());
  it('guarda, combina y vuelve a leer de la base de datos', async () => {
    await almacen.guardarEventos([sesion('2026-12-28')]);
    await almacen.guardarCombinado([sesion('2026-12-28'), sesion('2026-12-29')], [{ id: 'led', cantidad: 3, cambiado: 1 }], null, null);
    await almacen.guardarAjuste('bienvenida', true);
    expect(await almacen.leerTodo()).toMatchObject({ bienvenida: true, colores: null, kit: [{ cantidad: 3 }], eventos: { length: 2 } });
  });
});

it('el recordatorio es un calendario válido', () => {
  const t = crearRecordatorio('23:50', new Date(2026, 11, 31, 10));
  expect(t).toContain('DTSTART:20261231T235000'); expect(t).toContain('DTEND:20270101T001000'); expect(t).toContain('RRULE:FREQ=DAILY'); expect(t.split('\r\n').at(-2)).toBe('END:VCALENDAR');
});

describe('movimiento', () => {
  it('cuenta los aciertos seguidos y vuelve a empezar tras un error', () => {
    const p = (...r: (boolean | undefined)[]) => seguidos({ leccion: null, i: 0, pasos: r.map((primero) => ({ tipo: 'ejercicio', ejercicio: 'x', datos: {}, primero })) });
    expect([p(), p(true, true, true, undefined), p(true, false), p(true, false, true, true)]).toEqual([0, 3, 0, 2]);
  });
  it('la corriente solo se mueve donde de verdad circula', () => {
    for (const l of lecciones) for (const d of [...l.explicacion.map((x) => x.diagrama), ...l.ejercicios.flatMap((e) => [e.diagrama, e.diagramaBien])])
      if (d?.tipo === 'circuito' && d.encendido) expect(circula(d), d.alt).toBe(true);
    const falla = lecciones.flatMap((l) => l.ejercicios).filter((e) => e.tipo === 'falla' && e.diagramaBien?.tipo === 'circuito' && e.diagramaBien.encendido);
    expect(falla.length).toBe(3);
    for (const e of falla) { expect(e.diagrama!.tipo === 'circuito' && circula(e.diagrama!), e.id).toBe(false); expect(e.diagramaBien?.tipo === 'circuito' && circula(e.diagramaBien), e.id).toBe(true); }
  });
});

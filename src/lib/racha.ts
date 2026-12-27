import type { Evento } from './tipos.ts';

export const META = 5;
const LETRAS = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];

export function claveDia(fecha: Date): string {
  const dos = (n: number) => String(n).padStart(2, '0');
  return `${fecha.getFullYear()}-${dos(fecha.getMonth() + 1)}-${dos(fecha.getDate())}`;
}
// Al mediodía, para que los cambios de hora no muevan el día.
const aFecha = (clave: string) => { const [a, m, d] = clave.split('-').map(Number); return new Date(a, m - 1, d, 12); };
const mas = (f: Date, dias: number) => new Date(f.getFullYear(), f.getMonth(), f.getDate() + dias, 12);
/** 0 = lunes … 6 = domingo */
const posicion = (f: Date) => (f.getDay() + 6) % 7;
const lunes = (f: Date) => claveDia(mas(f, -posicion(f)));

export interface Semana {
  /** Días practicados de esta semana, en orden, con su inicial. */
  dias: { clave: string; letra: string }[];
  meta: number;
  racha: number;
  total: number;
  hoyHecho: boolean;
  /** Días que faltan para la meta y días que quedan (incluye hoy si aún no practicas). */
  faltan: number;
  quedan: number;
  primera: boolean;
}

/**
 * La racha suma los días practicados mientras cada semana cumpla su meta.
 * Descansar hasta dos días por semana no la rompe. La semana de arranque pide
 * solo los días que quedaban. El total de días nunca baja.
 */
export function calcularSemana(eventos: Evento[], ahora = new Date()): Semana {
  const dias = [...new Set(eventos.flatMap((e) => (e.tipo === 'respuesta' ? [] : [e.dia])))].sort();
  const hoy = claveDia(ahora);
  const actual = lunes(ahora);
  const porSemana = new Map<string, string[]>();
  for (const d of dias) {
    const s = lunes(aFecha(d));
    porSemana.set(s, [...(porSemana.get(s) ?? []), d]);
  }
  const inicio = dias[0] ?? hoy;
  const semanaInicio = lunes(aFecha(inicio));
  const metaDe = (s: string) => (s === semanaInicio ? Math.min(META, 7 - posicion(aFecha(inicio))) : META);

  const estaSemana = porSemana.get(actual) ?? [];
  let racha = estaSemana.length;
  for (let s = lunes(mas(aFecha(actual), -7)); s >= semanaInicio; s = lunes(mas(aFecha(s), -7))) {
    const hechos = porSemana.get(s)?.length ?? 0;
    if (hechos < metaDe(s)) break;
    racha += hechos;
  }
  const hoyHecho = dias.includes(hoy);
  const meta = metaDe(actual);
  return {
    dias: estaSemana.map((clave) => ({ clave, letra: LETRAS[posicion(aFecha(clave))] })),
    meta, racha, total: dias.length, hoyHecho,
    faltan: Math.max(0, meta - estaSemana.length),
    quedan: 7 - posicion(ahora) - (hoyHecho ? 1 : 0),
    primera: actual === semanaInicio
  };
}

export const plural = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`;

/** Frase bajo la batería. Informa y anima; nunca castiga. */
export function mensajeSemana(s: Semana): string {
  if (s.faltan === 0) return s.hoyHecho ? 'Meta de la semana cumplida. Lo que practiques de más también suma.' : 'Meta de la semana cumplida. Hoy puedes descansar sin perder la racha.';
  const base = s.hoyHecho
    ? `Te ${s.faltan === 1 ? 'falta' : 'faltan'} ${plural(s.faltan, 'día', 'días')} para la meta de la semana.`
    : `Hoy cargas la celda ${s.dias.length + 1}.`;
  if (s.primera && s.meta < META && !s.dias.length) return `Hoy cargas tu primera celda. Como empiezas con la semana avanzada, esta vez la meta es de ${plural(s.meta, 'día', 'días')}.`;
  const margen = s.quedan - s.faltan;
  if (margen > 0) return `${base} Puedes descansar ${plural(margen, 'día', 'días')} y llegar igual.`;
  if (margen === 0) return `${base} Con ${s.faltan === 1 ? 'uno más' : `los ${s.faltan} que quedan`} mantienes la racha.`;
  return `${base} Esta semana la racha empezará de nuevo, pero tus ${plural(s.total, 'día practicado', 'días practicados')} siguen contando.`;
}

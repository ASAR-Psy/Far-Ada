import { escribir, leer } from './numeros.ts';
import type { Reto } from './tipos.ts';

export type Medicion = NonNullable<Reto['medicion']>;
type Led = Extract<Medicion, { tipo: 'led' }>;
type Luz = Extract<Medicion, { tipo: 'luz' }>;
export interface Lectura { ohmios?: number; voltios?: number; calculado?: string; medido?: string; nota?: string }

const N = '\u00a0', tres = (n: number) => escribir(Number(n.toPrecision(3)));
const enOhmios = (r: number) => (r >= 1000 ? `${tres(r / 1000)}${N}kΩ` : `${tres(r)}${N}Ω`);
const mayor = (t: string) => { const n = leer(t); return n.length ? Math.max(...n) : NaN; };
const voltaje = (t: string) => { const n = leer(t).map(Math.abs); return n.length ? Math.min(...n) : NaN; };
const NO_ES_NUMERO = 'Escribe el voltaje como un número, por ejemplo 2,9.';
const excede = (v: number) => `No debería pasar de ${v}${N}V. Revisa que midas en voltaje continuo (V) y no en milivoltios.`;

/** Compara lo medido con lo esperado, sin exigir exactitud. */
export function leerLed(m: Led, tOhmios: string, tVoltios: string): Lectura {
  const ohmios = mayor(tOhmios), voltios = voltaje(tVoltios);
  if (tOhmios.trim() && !(ohmios > 0)) return { nota: 'Escribe la resistencia en ohmios, por ejemplo 220.' };
  if (ohmios < 200) return { nota: `Usa 220${N}Ω o más: con menos, pasa demasiada corriente. Desconecta el USB antes de cambiarla.` };
  if (Number.isNaN(ohmios)) return {};
  const esperado = ((m.fuente - m.led) / ohmios) * 1000, calculado = `${tres(esperado)}${N}mA`;
  if (!tVoltios.trim()) return { calculado };
  if (Number.isNaN(voltios)) return { calculado, nota: NO_ES_NUMERO };
  if (voltios > m.fuente * 1.1) return { calculado, nota: excede(m.fuente) };
  const medido = (voltios / ohmios) * 1000, lejos = Math.abs(medido - esperado) / esperado > 0.25;
  return { ohmios, voltios, calculado, medido: `${tres(medido)}${N}mA`, nota: lejos ? 'Se aleja de lo esperado. Si tu LED no es rojo, es normal. Si es rojo, revisa que las puntas toquen solo la resistencia.' : 'Muy cerca de lo calculado: la ley de Ohm se cumple en tu mesa.' };
}

/** Resistencia de la LDR a partir de la salida del divisor. */
export function leerLuz(m: Luz, tFija: string, tVoltios: string): Lectura {
  const fija = mayor(tFija), voltios = voltaje(tVoltios);
  if (!(fija > 0)) return { nota: 'Escribe primero tu resistencia fija en ohmios, por ejemplo 10000.' };
  if (fija < 1000) return { nota: `Usa una resistencia fija de 1${N}kΩ o más. Desconecta el USB antes de cambiarla.` };
  if (!tVoltios.trim()) return {};
  if (Number.isNaN(voltios)) return { nota: NO_ES_NUMERO };
  if (voltios > m.fuente * 1.1) return { nota: excede(m.fuente) };
  if (voltios < 0.005) return { nota: `0${N}V: revisa que la LDR esté unida a 5V y al punto medio.` };
  if (voltios > m.fuente * 0.99) return { nota: `Casi todo el voltaje está en la salida: revisa que la resistencia fija llegue a GND. Si está bien, tu luz es muy intensa.` };
  const ohmios = (fija * (m.fuente - voltios)) / voltios;
  return { ohmios, voltios, medido: enOhmios(ohmios), nota: `El Arduino leería cerca de ${Math.round((voltios / m.fuente) * 1023)}.` };
}

/** Dos umbrales entre la lectura a oscuras y la lectura con luz, separados para que la lámpara no parpadee. */
export function umbrales(tTapado: string, tLuz: string): { bajo?: number; alto?: number; nota: string } {
  const a = leer(tTapado)[0], b = leer(tLuz)[0];
  if (!tTapado.trim() || !tLuz.trim()) return { nota: '' };
  if (![a, b].every((x) => Number.isInteger(x) && x >= 0 && x <= 1023)) return { nota: 'Las lecturas son números enteros entre 0 y 1023.' };
  if (b <= a) return { nota: 'Con luz, la lectura debería ser mayor. Si es al revés, la LDR y la resistencia de 10 kΩ están intercambiadas: desconecta el USB y cámbialas.' };
  if (b - a < 50) return { nota: 'Las dos lecturas están muy cerca. Tapa mejor el sensor o acércale más luz, y mide otra vez.' };
  return { bajo: Math.round(a + (b - a) * 0.4), alto: Math.round(a + (b - a) * 0.6), nota: 'Copia estos dos números en tu programa.' };
}

/** Conclusión cuando ya están todas las condiciones, de menos a más luz. */
export function conclusionLuz(l: Lectura[]): string {
  const v = l.map((x) => x.voltios);
  if (v.some((x) => x === undefined)) return '';
  const n = v as number[];
  if (n.every((x, i) => !i || x > n[i - 1])) return 'Más luz, más voltaje: tu medidor funciona.';
  if (n.every((x, i) => !i || x < n[i - 1])) return 'Tu medidor funciona al revés: con más luz baja el voltaje. La LDR quedó abajo y la fija arriba, así que la resistencia calculada no vale. Desconecta el USB e intercámbialas.';
  return 'El voltaje no sigue el orden de la luz. Repite las mediciones, esperando unos segundos en cada una.';
}

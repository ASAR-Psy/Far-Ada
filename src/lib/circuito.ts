import type { DiagramaCircuito } from './tipos.ts';

/** ¿Pasa corriente? Hace falta un camino cerrado, el LED bien orientado y algo que la limite. */
export function circula(d: DiagramaCircuito): boolean {
  const piezas = [d.arriba, d.derecha, d.abajo].flatMap((r) => (r ? [r.pieza] : []));
  if (piezas.some((p) => p === 'corte' || p === 'interruptor-abierto' || p === 'led-invertido')) return false;
  return piezas.includes('resistencia');
}

import type { CambioKit, PiezaKit, Reto } from './tipos.ts';

export type EstadoPieza = 'tengo' | 'falta' | 'confirmar';
export interface PiezaActual extends PiezaKit { propia: boolean }

/** Catálogo base más los cambios del usuario. */
export function piezasActuales(base: PiezaKit[], cambios: CambioKit[]): PiezaActual[] {
  const por = new Map(cambios.map((c) => [c.id, c]));
  const deBase = base.map((p) => ({ ...p, cantidad: por.has(p.id) ? por.get(p.id)!.cantidad : p.cantidad, propia: false }));
  const ids = new Set(base.map((p) => p.id));
  const propias = cambios
    .filter((c) => !ids.has(c.id) && c.nombre && !c.borrada)
    .map((c) => ({ id: c.id, nombre: c.nombre!, cantidad: c.cantidad, categoria: c.categoria ?? 'Añadidas por ti', propia: true }));
  return [...deBase, ...propias];
}

export const estadoPieza = (cantidad: number | null, necesaria = 1): EstadoPieza =>
  cantidad === null ? 'confirmar' : cantidad >= necesaria ? 'tengo' : 'falta';

export function materialesDe(reto: Reto, piezas: PiezaActual[]) {
  const por = new Map(piezas.map((p) => [p.id, p]));
  return reto.materiales.map((m) => {
    const p = por.get(m.kit);
    return { ...m, nombre: p?.nombre ?? m.kit, tienes: p?.cantidad ?? null, estado: estadoPieza(p ? p.cantidad : 0, m.cantidad) };
  });
}

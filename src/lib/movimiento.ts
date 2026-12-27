import type { Movimiento } from './tipos.ts';

export const aplicarMovimiento = (valor: Movimiento = 'completo') => { document.documentElement.dataset.mov = valor; };

/** El ajuste del sistema manda: si pide menos movimiento, no hay animaciones. */
export const pideMenos = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
/** Duración para las animaciones hechas con código. */
export const duracion = (ms: number) => (pideMenos() || document.documentElement.dataset.mov === 'no' ? 0 : ms);

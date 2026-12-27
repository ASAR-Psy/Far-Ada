import { createEmptyCard, fsrs, Rating, type Card } from 'ts-fsrs';
import type { Evento } from './tipos.ts';

// Sin azar ni pasos de minutos: así dos equipos con los mismos datos dan las mismas fechas.
const motor = fsrs({ enable_fuzz: false, enable_short_term: false });
export const MAX_REPASO = 8;

/** Reconstruye la agenda de repaso a partir de las respuestas guardadas. */
export function agenda(eventos: Evento[]): Map<string, Card> {
  const cartas = new Map<string, Card>();
  for (const e of ordenar(eventos)) {
    if (e.tipo !== 'respuesta') continue;
    const cuando = new Date(e.cuando);
    const carta = cartas.get(e.ejercicio) ?? createEmptyCard(cuando);
    cartas.set(e.ejercicio, motor.next(carta, cuando, e.bien ? Rating.Good : Rating.Again).card);
  }
  return cartas;
}

export const ordenar = (eventos: Evento[]) =>
  [...eventos].sort((a, b) => a.cuando - b.cuando || (a.id < b.id ? -1 : 1));

const finDelDia = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1).getTime();

/** Ejercicios que tocan hoy; primero los más atrasados. */
export function pendientes(cartas: Map<string, Card>, ahora = new Date(), existe: (id: string) => boolean = () => true): string[] {
  return [...cartas]
    .filter(([id, c]) => existe(id) && c.due.getTime() < finDelDia(ahora))
    .sort(([, a], [, b]) => a.due.getTime() - b.due.getTime())
    .map(([id]) => id);
}

/** Para practicar cuando no toca nada: lo menos afianzado primero. */
export const flojos = (cartas: Map<string, Card>, existe: (id: string) => boolean = () => true) =>
  [...cartas].filter(([id]) => existe(id)).sort(([, a], [, b]) => a.stability - b.stability).map(([id]) => id);

export function proximo(cartas: Map<string, Card>, ahora = new Date()): { dias: number; cuantos: number } | null {
  const hoy = finDelDia(ahora);
  const dias = [...cartas.values()].map((c) => Math.max(0, Math.ceil((c.due.getTime() - hoy + 1) / 86_400_000)));
  if (!dias.length) return null;
  const min = Math.min(...dias);
  return { dias: min, cuantos: dias.filter((d) => d === min).length };
}

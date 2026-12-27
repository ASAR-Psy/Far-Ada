import type { Card } from 'ts-fsrs';
import type { Datos, Ejercicio, Leccion } from './tipos.ts';
import { elegirDatos } from './ejercicio.ts';
import { flojos, MAX_REPASO, pendientes } from './repaso.ts';

export type Paso =
  | { tipo: 'pagina'; pagina: number }
  | { tipo: 'repaso' | 'ejercicio'; ejercicio: string; datos: Datos; /** Resultado del primer intento. */ primero?: boolean };

export interface Sesion { leccion: string | null; pasos: Paso[]; i: number }

/** Repaso pendiente + lección. Sin lección ni pendientes, practica lo menos afianzado. */
export function crearSesion(leccion: Leccion | null, cartas: Map<string, Card>, buscar: (id: string) => Ejercicio | undefined, ahora = new Date()): Sesion {
  const propio = (id: string) => leccion?.ejercicios.some((e) => e.id === id) ?? false;
  const sirve = (id: string) => !!buscar(id) && !propio(id);
  let ids = pendientes(cartas, ahora, sirve).slice(0, MAX_REPASO);
  if (!leccion && !ids.length) ids = flojos(cartas, sirve).slice(0, 6);
  return {
    leccion: leccion?.id ?? null,
    i: 0,
    pasos: [
      ...ids.map((id): Paso => ({ tipo: 'repaso', ejercicio: id, datos: elegirDatos(buscar(id)!, true) })),
      ...(leccion?.explicacion.map((_, pagina): Paso => ({ tipo: 'pagina', pagina })) ?? []),
      ...(leccion?.ejercicios.map((e): Paso => ({ tipo: 'ejercicio', ejercicio: e.id, datos: elegirDatos(e, false) })) ?? [])
    ]
  };
}

/** Una sesión guardada solo sirve si todo su contenido sigue existiendo. */
export function sesionValida(s: unknown, leccion: (id: string | null) => Leccion | undefined, buscar: (id: string) => Ejercicio | undefined): s is Sesion {
  const x = s as Sesion;
  if (!x || !Array.isArray(x.pasos) || !Number.isInteger(x.i) || x.i < 0 || x.i >= x.pasos.length) return false;
  const l = leccion(x.leccion);
  if (x.leccion && !l) return false;
  return x.pasos.every((p) => (p.tipo === 'pagina' ? !!l?.explicacion[p.pagina] : !!buscar(p.ejercicio)));
}

/** Aciertos al primer intento sin interrupción, hasta el último ejercicio respondido. */
export function seguidos(s: Sesion): number {
  let n = 0;
  for (const p of s.pasos) if (p.tipo !== 'pagina' && p.primero !== undefined) n = p.primero ? n + 1 : 0;
  return n;
}

export const cuenta = (s: Sesion) => {
  const hechos = s.pasos.flatMap((p) => (p.tipo === 'pagina' || p.primero === undefined ? [] : [p]));
  return { total: hechos.length, aciertos: hechos.filter((p) => p.primero).length, fallos: hechos.filter((p) => !p.primero).map((p) => p.ejercicio) };
};

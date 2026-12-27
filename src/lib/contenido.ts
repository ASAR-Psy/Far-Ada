import type { Ejercicio, Etapa, Leccion, PiezaKit, Reto } from './tipos.ts';
import kit from '../../contenido/kit.json';
import ruta from '../../contenido/ruta.json';

const cargar = <T>(archivos: Record<string, unknown>) => Object.values(archivos) as T[];

/** Cualquier archivo nuevo en contenido/lecciones o contenido/retos aparece solo. */
export const lecciones = cargar<Leccion>(
  import.meta.glob('../../contenido/lecciones/*.json', { eager: true, import: 'default' })
).sort((a, b) => a.etapa - b.etapa || a.orden - b.orden);

export const retos = cargar<Reto>(
  import.meta.glob('../../contenido/retos/*.json', { eager: true, import: 'default' })
).sort((a, b) => a.etapa - b.etapa || a.id.localeCompare(b.id));

export const etapas = ruta.etapas as Etapa[];
/** Catálogo común. Nadie empieza con piezas: cada persona marca las suyas. */
export const piezasBase: PiezaKit[] = kit.piezas.map((p) => ({ ...p, cantidad: null }));

export const ejercicios = new Map<string, { ejercicio: Ejercicio; leccion: Leccion }>(
  lecciones.flatMap((leccion) => leccion.ejercicios.map((ejercicio) => [ejercicio.id, { ejercicio, leccion }] as const))
);
export const leccionPorId = (id: string | null) => lecciones.find((l) => l.id === id);
export const retoPorId = (id: string | null) => retos.find((r) => r.id === id);

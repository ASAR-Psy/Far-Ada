import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type { AjusteColores, AjusteMovimiento, CambioKit, Evento } from './tipos.ts';

interface Esquema extends DBSchema {
  eventos: { key: string; value: Evento };
  kit: { key: string; value: CambioKit };
  ajustes: { key: string; value: unknown };
}
let bd: Promise<IDBPDatabase<Esquema>> | null = null;
const abrir = () =>
  (bd ??= openDB<Esquema>('far-ada', 1, {
    upgrade(d) {
      d.createObjectStore('eventos', { keyPath: 'id' });
      d.createObjectStore('kit', { keyPath: 'id' });
      d.createObjectStore('ajustes');
    }
  }));

export async function leerTodo() {
  const d = await abrir();
  const [eventos, kit, colores, movimiento, bienvenida, sesion, ultimaCopia] = await Promise.all([
    d.getAll('eventos'), d.getAll('kit'), d.get('ajustes', 'colores'), d.get('ajustes', 'movimiento'), d.get('ajustes', 'bienvenida'), d.get('ajustes', 'sesion'), d.get('ajustes', 'ultimaCopia')
  ]);
  return { eventos, kit, colores: (colores ?? null) as AjusteColores | null, movimiento: (movimiento ?? null) as AjusteMovimiento | null, bienvenida: !!bienvenida, sesion: sesion ?? null, ultimaCopia: (ultimaCopia ?? null) as number | null };
}
// commit() confirma sin esperar otra vuelta por la página: así un cambio hecho
// justo antes de cerrar o recargar la app no se pierde.
export const guardarEventos = async (nuevos: Evento[]) => {
  const t = (await abrir()).transaction('eventos', 'readwrite');
  const puestos = nuevos.map((e) => t.store.put(e));
  t.commit();
  await Promise.all([...puestos, t.done]);
};
export const guardarKit = async (cambios: CambioKit[]) => {
  const t = (await abrir()).transaction('kit', 'readwrite');
  const puestos = cambios.map((c) => t.store.put(c));
  t.commit();
  await Promise.all([...puestos, t.done]);
};
export const guardarAjuste = async (clave: string, valor: unknown) => {
  const t = (await abrir()).transaction('ajustes', 'readwrite');
  const puesto = t.store.put(valor, clave);
  t.commit();
  await Promise.all([puesto, t.done]);
};

/** Todo o nada: si algo falla, el progreso queda como estaba. */
export async function guardarCombinado(eventos: Evento[], kit: CambioKit[], colores: AjusteColores | null, movimiento: AjusteMovimiento | null) {
  const t = (await abrir()).transaction(['eventos', 'kit', 'ajustes'], 'readwrite');
  await Promise.all([
    ...eventos.map((e) => t.objectStore('eventos').put(e)),
    ...kit.map((c) => t.objectStore('kit').put(c)),
    ...(colores ? [t.objectStore('ajustes').put(colores, 'colores')] : []),
    ...(movimiento ? [t.objectStore('ajustes').put(movimiento, 'movimiento')] : []),
    t.done
  ]);
}

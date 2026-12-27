import type { AjusteColores, AjusteMovimiento, CambioKit, Copia, Evento } from './tipos.ts';
import { eleccionValida } from './colores.ts';

const esTexto = (x: unknown): x is string => typeof x === 'string' && x.length > 0 && x.length <= 200;
const esNumero = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x);
const esCantidad = (x: unknown) => x === null || (esNumero(x) && x >= 0 && Number.isInteger(x));

const esDia = (x: unknown) => typeof x === 'string' && /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(x);

function eventoValido(x: any): x is Evento {
  if (!x || !esTexto(x.id) || !esNumero(x.cuando)) return false;
  if (x.tipo === 'respuesta') return esTexto(x.ejercicio) && typeof x.bien === 'boolean';
  if (x.tipo === 'sesion') return esDia(x.dia) && (x.leccion === null || esTexto(x.leccion)) && esNumero(x.aciertos) && esNumero(x.total);
  if (x.tipo === 'reto') return esDia(x.dia) && esTexto(x.reto) && Array.isArray(x.medidas) && x.medidas.every((m: any) => m && esNumero(m.ohmios) && esNumero(m.voltios));
  return false;
}
const kitValido = (x: any): x is CambioKit =>
  !!x && esTexto(x.id) && esNumero(x.cambiado) && esCantidad(x.cantidad) && (x.nombre === undefined || esTexto(x.nombre)) && (x.categoria === undefined || esTexto(x.categoria));

/** Lee un archivo exportado. Lanza un error con un mensaje para la persona si no sirve. */
export function leerCopia(texto: string): Copia {
  let d: any;
  try { d = JSON.parse(texto); } catch { throw new Error('Ese archivo no se puede leer. Elige uno que se llame far-ada-copia-….json.'); }
  if (d?.app !== 'far-ada') throw new Error('Ese archivo no es una copia de Far-Ada.');
  if (d.version !== 1) throw new Error('Esa copia es de una versión más nueva. Actualiza la app en este equipo y vuelve a intentarlo.');
  if (!Array.isArray(d.eventos) || !Array.isArray(d.kit) || !d.eventos.every(eventoValido) || !d.kit.every(kitValido))
    throw new Error('La copia está dañada. No cambié nada; exporta una nueva desde el otro equipo.');
  const colores: AjusteColores | null = d.colores && eleccionValida(d.colores.eleccion) && esNumero(d.colores.cambiado) ? d.colores : null;
  // Las copias anteriores a las animaciones no traen este ajuste.
  const movimiento: AjusteMovimiento | null = ['completo', 'suave', 'no'].includes(d.movimiento?.valor) && esNumero(d.movimiento.cambiado) ? d.movimiento : null;
  return { app: 'far-ada', version: 1, creada: esNumero(d.creada) ? d.creada : 0, eventos: d.eventos, kit: d.kit, colores, movimiento };
}

type Datos = Pick<Copia, 'eventos' | 'kit' | 'colores' | 'movimiento'>;
const reciente = <T extends { cambiado: number }>(a: T | null, b: T | null) => (!b ? a : !a || b.cambiado > a.cambiado ? b : a);

/** Une dos progresos sin perder nada: suma los eventos y, en ajustes, gana el más reciente. */
export function combinar(aqui: Datos, llega: Datos): Datos {
  const eventos = new Map([...aqui.eventos, ...llega.eventos].map((e) => [e.id, e]));
  const kit = new Map<string, CambioKit>();
  for (const c of [...aqui.kit, ...llega.kit]) { const y = kit.get(c.id); if (!y || c.cambiado > y.cambiado) kit.set(c.id, c); }
  return { eventos: [...eventos.values()], kit: [...kit.values()], colores: reciente(aqui.colores, llega.colores), movimiento: reciente(aqui.movimiento, llega.movimiento) };
}

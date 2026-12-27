import type { AjusteColores, AjusteMovimiento, CambioKit, Eleccion, Evento, Movimiento } from './tipos.ts';
import { ejercicios, leccionPorId, lecciones, piezasBase, retos } from './contenido.ts';
import * as almacen from './almacen.ts';
import { aplicarColores, iguales, ORIGINAL } from './colores.ts';
import { combinar, leerCopia } from './copia.ts';
import { aplicarMovimiento } from './movimiento.ts';
import { piezasActuales } from './kit.ts';
import { calcularSemana, claveDia } from './racha.ts';
import { agenda, pendientes } from './repaso.ts';
import { crearSesion, cuenta, seguidos, sesionValida, type Sesion } from './sesion.ts';

export interface Resumen { leccion: string | null; aciertos: number; total: number; fallos: string[]; diaNuevo: boolean }

const buscar = (id: string) => ejercicios.get(id)?.ejercicio;
const nuevoId = () => crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;

class Estado {
  listo = $state(false);
  error = $state('');
  bienvenida = $state(false);
  eventos = $state.raw<Evento[]>([]);
  cambiosKit = $state.raw<CambioKit[]>([]);
  colores = $state.raw<AjusteColores | null>(null);
  movimiento = $state.raw<AjusteMovimiento | null>(null);
  sesion = $state<Sesion | null>(null);
  resumen = $state.raw<Resumen | null>(null);
  ultimaCopia = $state<number | null>(null);
  ahora = $state.raw(new Date());
  aviso = $state.raw<{ texto: string; accion?: { texto: string; hacer: () => void } } | null>(null);

  semana = $derived(calcularSemana(this.eventos, this.ahora));
  cartas = $derived(agenda(this.eventos));
  porRepasar = $derived(pendientes(this.cartas, this.ahora, (id) => ejercicios.has(id)));
  piezas = $derived(piezasActuales(piezasBase, this.cambiosKit));
  hechas = $derived(new Set(this.eventos.flatMap((e) => (e.tipo === 'sesion' && e.leccion ? [e.leccion] : []))));
  retosHechos = $derived(new Set(this.eventos.flatMap((e) => (e.tipo === 'reto' ? [e.reto] : []))));
  siguiente = $derived(lecciones.find((l) => !this.hechas.has(l.id)) ?? null);
  reto = $derived(retos.find((r) => !this.retosHechos.has(r.id)) ?? retos.at(-1)!);
  seguidos = $derived(this.sesion ? seguidos(this.sesion) : 0);
  eleccion = $derived(this.colores?.eleccion ?? ORIGINAL);

  async iniciar() {
    try {
      const d = await almacen.leerTodo();
      this.eventos = d.eventos;
      this.cambiosKit = d.kit;
      this.colores = d.colores;
      this.movimiento = d.movimiento;
      this.bienvenida = d.bienvenida;
      this.ultimaCopia = d.ultimaCopia;
      this.sesion = sesionValida(d.sesion, leccionPorId, buscar) ? d.sesion : null;
    } catch {
      this.error = 'No puedo guardar en este navegador. Si estás en una ventana privada, abre la app en una normal.';
    }
    aplicarColores(this.eleccion);
    aplicarMovimiento(this.movimiento?.valor);
    this.listo = true;
  }

  /** Todo lo que se guarda pasa por aquí: si falla, la persona se entera. */
  #guardar(tarea: Promise<unknown>) {
    tarea.catch(() => (this.error = 'No pude guardar el último cambio. Exporta una copia en Progreso y vuelve a abrir la app.'));
  }
  #sumar(...nuevos: Evento[]) {
    this.eventos = [...this.eventos, ...nuevos];
    this.#guardar(almacen.guardarEventos(nuevos));
  }
  avisar(texto: string, accion?: { texto: string; hacer: () => void }) { this.aviso = { texto, accion }; }

  terminarBienvenida() { this.bienvenida = true; this.#guardar(almacen.guardarAjuste('bienvenida', true)); }

  /* ---- Sesión ---- */
  empezar(leccion: string | null) {
    this.ahora = new Date();
    if (this.sesion && this.sesion.leccion === leccion) return;
    const s = crearSesion(leccionPorId(leccion) ?? null, this.cartas, buscar, this.ahora);
    this.sesion = s.pasos.length ? s : null;
    this.#guardarSesion();
  }
  #guardarSesion() { this.#guardar(almacen.guardarAjuste('sesion', $state.snapshot(this.sesion))); }

  primerIntento(bien: boolean) {
    const p = this.sesion?.pasos[this.sesion.i];
    if (!p || p.tipo === 'pagina' || p.primero !== undefined) return;
    p.primero = bien;
    this.#sumar({ tipo: 'respuesta', id: nuevoId(), cuando: Date.now(), ejercicio: p.ejercicio, bien });
    this.#guardarSesion();
  }
  /** Avanza un paso. Devuelve true cuando la sesión terminó. */
  avanzar(): boolean {
    const s = this.sesion;
    if (!s) return true;
    if (s.i < s.pasos.length - 1) { s.i++; this.#guardarSesion(); return false; }
    this.ahora = new Date();
    const diaNuevo = !this.semana.hoyHecho, c = cuenta(s);
    this.#sumar({ tipo: 'sesion', id: nuevoId(), cuando: this.ahora.getTime(), dia: claveDia(this.ahora), leccion: s.leccion, aciertos: c.aciertos, total: c.total });
    this.resumen = { leccion: s.leccion, ...c, diaNuevo };
    this.sesion = null;
    this.#guardarSesion();
    navigator.storage?.persist?.().catch(() => {});
    return true;
  }
  retroceder() { if (this.sesion && this.sesion.i > 0) { this.sesion.i--; this.#guardarSesion(); } }

  terminarReto(reto: string, medidas: { ohmios: number; voltios: number }[]) {
    this.ahora = new Date();
    this.#sumar({ tipo: 'reto', id: nuevoId(), cuando: this.ahora.getTime(), dia: claveDia(this.ahora), reto, medidas });
  }

  /* ---- Mi kit ---- */
  cambiarPieza(id: string, cambio: Partial<CambioKit>) {
    const antes = this.cambiosKit.find((c) => c.id === id);
    const base = this.piezas.find((p) => p.id === id);
    const c: CambioKit = { id, cantidad: base?.cantidad ?? null, ...antes, ...cambio, cambiado: Date.now() };
    this.cambiosKit = [...this.cambiosKit.filter((x) => x.id !== id), c];
    this.#guardar(almacen.guardarKit([c]));
  }
  agregarPieza(nombre: string, cantidad: number, categoria: string) { this.cambiarPieza(`mia-${nuevoId()}`, { nombre, cantidad, categoria }); }

  /* ---- Colores ---- */
  ponerColores(e: Eleccion) {
    if (iguales(e, this.eleccion)) return;
    this.colores = { eleccion: e, cambiado: Date.now() };
    aplicarColores(e);
    this.#guardar(almacen.guardarAjuste('colores', this.colores));
  }

  ponerMovimiento(valor: Movimiento) {
    this.movimiento = { valor, cambiado: Date.now() };
    aplicarMovimiento(valor);
    this.#guardar(almacen.guardarAjuste('movimiento', this.movimiento));
  }

  /* ---- Copias ---- */
  textoCopia() {
    return JSON.stringify({ app: 'far-ada', version: 1, creada: Date.now(), eventos: this.eventos, kit: this.cambiosKit, colores: this.colores, movimiento: this.movimiento }, null, 1);
  }
  copiaHecha() { this.ultimaCopia = Date.now(); this.#guardar(almacen.guardarAjuste('ultimaCopia', this.ultimaCopia)); }

  async importar(texto: string): Promise<string> {
    const llega = leerCopia(texto), antes = this.eventos.length, dias = this.semana.total;
    const junto = combinar({ eventos: this.eventos, kit: this.cambiosKit, colores: this.colores, movimiento: this.movimiento }, llega);
    await almacen.guardarCombinado(junto.eventos, junto.kit, junto.colores, junto.movimiento);
    this.eventos = junto.eventos;
    this.cambiosKit = junto.kit;
    this.colores = junto.colores;
    this.movimiento = junto.movimiento;
    aplicarMovimiento(this.movimiento?.valor);
    aplicarColores(this.eleccion);
    if (!llega.eventos.length && llega.kit.length) return 'Listo: tu kit quedó actualizado. Tu avance sigue igual.';
    if (junto.eventos.length === antes) return 'Este equipo ya tenía todo ese avance. Revisé también tu kit y tu apariencia.';
    const nuevos = this.semana.total - dias;
    return `Listo: combiné los dos avances sin borrar nada${nuevos ? `. ${nuevos === 1 ? 'Se sumó 1 día practicado' : `Se sumaron ${nuevos} días practicados`}` : ''}.`;
  }
}
export const estado = new Estado();

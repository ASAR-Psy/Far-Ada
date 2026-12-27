import type { Ayuda, Datos, Ejercicio } from './tipos.ts';
import { calcular, escribir, leer, parecido } from './numeros.ts';
import { plano } from './texto.ts';

export type Respuesta = { opcion: number } | { texto: string } | { orden: number[] };
export type Resultado = { bien: true } | { bien: false; ayuda: Ayuda };

/** En la lección se usan los datos originales; en el repaso, otros números. */
export function elegirDatos(e: Ejercicio, repaso: boolean, azar = Math.random): Datos {
  if (!e.numero) return {};
  const v = e.numero.variantes ?? [];
  const datos = repaso && v.length ? v[Math.floor(azar() * v.length)] : e.numero.datos;
  return completar(e, datos);
}

/** Añade a los datos los valores intermedios y el resultado. */
export function completar(e: Ejercicio, datos: Datos): Datos {
  const pasos = Object.fromEntries(Object.entries(e.numero!.pasos ?? {}).map(([k, f]) => [k, calcular(f, datos)]));
  return { ...datos, ...pasos, resultado: calcular(e.numero!.formula, datos) };
}

export function corregir(e: Ejercicio, datos: Datos, r: Respuesta): Resultado {
  if ('opcion' in r) {
    const o = e.opciones![r.opcion];
    return o.correcta ? { bien: true } : { bien: false, ayuda: { titulo: o.titulo!, porque: o.porque!, pista: o.pista! } };
  }
  if ('orden' in r) {
    const lugar = (b: number) => r.orden.indexOf(b);
    const rota = e.reglas!.find((x) => lugar(x.antes) > lugar(x.despues));
    return rota ? { bien: false, ayuda: rota } : { bien: true };
  }
  const n = e.numero!, leidos = leer(r.texto);
  if (leidos.some((x) => parecido(x, datos.resultado))) return { bien: true };
  const error = n.errores.find((x) => leidos.some((l) => parecido(l, calcular(x.formula, datos))));
  return { bien: false, ayuda: error ?? n.otro };
}

/** Baraja los bloques; nunca entrega un orden que ya sea correcto. */
export function barajar(e: Ejercicio, azar = Math.random): number[] {
  const orden = e.bloques!.map((_, i) => i);
  for (let vez = 0; vez < 50; vez++) {
    for (let i = orden.length - 1; i > 0; i--) { const j = Math.floor(azar() * (i + 1)); [orden[i], orden[j]] = [orden[j], orden[i]]; }
    if (!corregir(e, {}, { orden }).bien) return orden;
  }
  return orden.reverse();
}

/** La respuesta en palabras, para "Preguntar a Claude" y para la solución. */
export function describir(e: Ejercicio, r: Respuesta | null): string {
  if (!r) return 'aún no respondo';
  if ('opcion' in r) return e.opciones![r.opcion].texto;
  if ('orden' in r) return '\n' + r.orden.map((b, i) => `${i + 1}. ${e.bloques![b].trim()}`).join('\n');
  return r.texto.trim() ? `${r.texto.trim()} ${e.numero!.unidad}`.trim() : 'aún no respondo';
}

export function solucion(e: Ejercicio, datos: Datos): string {
  if (e.opciones) return e.opciones.find((o) => o.correcta)!.texto;
  if (e.numero) return `${escribir(datos.resultado)} ${e.numero.unidad}`.trim();
  return e.bloques!.map((b, i) => `${i + 1}. ${b.trim()}`).join('\n');
}

export interface Consulta { leccion: string; ejercicio?: Ejercicio; pagina?: string; datos: Datos; respuesta: Respuesta | null; duda: string }

/** Texto que copia "Preguntar a Claude". */
export function pregunta(c: Consulta): string {
  const l = ['Estoy aprendiendo electrónica desde cero con mi app Far-Ada.', '', `Lección: ${c.leccion}`];
  if (c.pagina) l.push(`Tema: ${c.pagina}`);
  const e = c.ejercicio;
  if (e) {
    l.push(`Ejercicio: ${plano(e.enunciado, c.datos)}`);
    if (e.diagrama) l.push(`Diagrama: ${plano(e.diagrama.alt, c.datos)}`);
    if (e.codigo) l.push(`Texto del ejercicio:\n${e.codigo}`);
    if (e.opciones) l.push(`Opciones: ${e.opciones.map((o) => o.texto).join(' | ')}`);
    if (e.bloques) l.push(`Bloques: ${e.bloques.map((b) => b.trim()).join(' | ')}`);
    l.push(`Mi respuesta: ${describir(e, c.respuesta)}`);
  }
  l.push(`Mi duda: ${c.duda.trim() || 'explícame cómo empezar'}`, '', 'Guíame con preguntas y pistas, paso a paso. No me des la solución hasta que lo intente o te la pida. Responde en español sencillo.');
  return l.join('\n');
}

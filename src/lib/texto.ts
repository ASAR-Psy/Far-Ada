import { escribir } from './numeros.ts';
import type { Datos } from './tipos.ts';

/** Sustituye {V}, {resultado}… solo cuando ese dato existe. */
export const rellenar = (texto: string, datos: Datos = {}) =>
  texto.replace(/\{(\w+)\}/g, (todo, clave) => (clave in datos ? escribir(datos[clave]) : todo));

/** Evita que un número quede separado de su unidad al cambiar de línea. */
export const unir = (texto: string) =>
  texto
    .replace(/(\d) (?=(?:000|kΩ|Ω|mA|A|V|ms|min)(?![\wáéíóúñ]))/g, '$1\u00a0')
    .replace(/([\w)]) (=|÷|×|−) (?=[\w(])/g, '$1\u00a0$2\u00a0');

export const escapar = (t: string) =>
  t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Markdown mínimo: **negrita**, `código` y saltos de línea. Todo lo demás se escapa. */
export const formato = (texto: string, datos?: Datos) =>
  escapar(rellenar(texto, datos))
    .split(/(`[^`]+`)/)
    .map((t) => (t.startsWith('`') ? `<code>${t.slice(1, -1)}</code>` : unir(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')))
    .join('')
    .replace(/\n/g, '<br>');

export const plano = (texto: string, datos?: Datos) => rellenar(texto, datos).replace(/\*\*|`/g, '');

/** Evalúa cuentas sencillas (+ − × ÷ y paréntesis) sin usar eval. */
export function calcular(expresion: string, datos: Record<string, number> = {}): number {
  const fichas = expresion.match(/\d+(?:\.\d+)?|[A-Za-z]+|[-+*/()]/g) ?? [];
  if (fichas.join('') !== expresion.replace(/\s+/g, '')) throw new Error(`Cuenta no válida: ${expresion}`);
  let i = 0;
  const suma = (): number => {
    let v = producto();
    while (fichas[i] === '+' || fichas[i] === '-') v = fichas[i++] === '+' ? v + producto() : v - producto();
    return v;
  };
  const producto = (): number => {
    let v = atomo();
    while (fichas[i] === '*' || fichas[i] === '/') v = fichas[i++] === '*' ? v * atomo() : v / atomo();
    return v;
  };
  const atomo = (): number => {
    const f = fichas[i++];
    if (f === undefined) throw new Error(`Cuenta incompleta: ${expresion}`);
    if (f === '-') return -atomo();
    if (f === '(') {
      const v = suma();
      if (fichas[i++] !== ')') throw new Error(`Falta un paréntesis: ${expresion}`);
      return v;
    }
    if (/^\d/.test(f)) return Number(f);
    if (!(f in datos)) throw new Error(`Falta el dato ${f}: ${expresion}`);
    return datos[f];
  };
  const v = suma();
  if (i !== fichas.length) throw new Error(`Cuenta no válida: ${expresion}`);
  return v;
}

/** 0.5 → "0,5"; 10000 → "10 000". Hasta 4 cifras significativas. */
export function escribir(n: number): string {
  if (n === 0) return '0';
  const limpio = Number(n.toPrecision(4));
  const [entero, decimal] = limpio.toFixed(12).replace(/\.?0+$/, '').split('.');
  const grupos = entero.replace('-', '').length > 4 ? entero.replace(/\B(?=(\d{3})+$)/g, '\u00a0') : entero;
  return decimal ? `${grupos},${decimal}` : grupos;
}

/** Lee lo que escribe la persona. Acepta coma o punto, espacios y la unidad al final. */
export function leer(texto: string): number[] {
  const t = texto.trim().replace(/[\s\u00a0]/g, '').replace(/(?:[mkM]?[AVΩ]|[mk]?ohmios?|voltios?|ms|%)$/i, '');
  if (!/^[-+]?(\d+([.,]\d+)*|[.,]\d+)$/.test(t)) return [];
  const lecturas = new Set<number>();
  if (/^[-+]?\d*([.,]\d+)?$/.test(t)) lecturas.add(Number(t.replace(',', '.')));
  // "4.700" y "10.000,5" también pueden ser miles.
  if (/^[-+]?[1-9]\d{0,2}(\.\d{3})+(,\d+)?$/.test(t)) lecturas.add(Number(t.replace(/\./g, '').replace(',', '.')));
  if (/^[-+]?[1-9]\d{0,2}(,\d{3})+(\.\d+)?$/.test(t)) lecturas.add(Number(t.replace(/,/g, '')));
  return [...lecturas].filter(Number.isFinite);
}

export const parecido = (a: number, b: number, margen = 0.015) =>
  a === b || Math.abs(a - b) <= Math.abs(b) * margen;

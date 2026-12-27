import type { Eleccion } from './tipos.ts';

const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const hex = (c: number[]) => '#' + c.map((x) => Math.round(x).toString(16).padStart(2, '0')).join('').toUpperCase();
export const mezcla = (a: string, b: string, t: number) => { const d = rgb(b); return hex(rgb(a).map((x, i) => x + (d[i] - x) * t)); };
export function luz(h: string) {
  const [r, g, b] = rgb(h).map((x) => { x /= 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export const contraste = (a: string, b: string) => { const [x, y] = [luz(a), luz(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
function hasta(color: string, hacia: string, sirve: (c: string) => boolean) {
  for (let t = 0; t <= 1; t += 0.04) { const c = mezcla(color, hacia, t); if (sirve(c)) return c; }
  return hacia;
}
const encima = (c: string) => (contraste('#FFFFFF', c) >= 4.5 ? '#FFFFFF' : '#000000');

export const ORIGINAL: Eleccion = { principal: '#4F46E5', acento: '#EA580C', bateria: null, fondo: '#EEF2FF' };
export const TEMAS: ({ nombre: string } & Eleccion)[] = [
  { nombre: 'Far-Ada', ...ORIGINAL },
  { nombre: 'Océano', principal: '#0369A1', acento: '#F59E0B', bateria: null, fondo: '#EAF6FD' },
  { nombre: 'Bosque', principal: '#3F6212', acento: '#F59E0B', bateria: null, fondo: '#F3F7E9' },
  { nombre: 'Ciruela', principal: '#86198F', acento: '#FB923C', bateria: null, fondo: '#FBF1FD' },
  { nombre: 'Cobre', principal: '#7C4A21', acento: '#FDBA74', bateria: null, fondo: '#FBF4EC' },
  { nombre: 'Grafito', principal: '#334155', acento: '#FACC15', bateria: null, fondo: '#F1F5F9' }
];
export const iguales = (a: Eleccion, b: Eleccion) =>
  a.principal === b.principal && a.acento === b.acento && a.bateria === b.bateria && a.fondo === b.fondo;

const HEX = /^#[0-9A-F]{6}$/;
export const eleccionValida = (e: unknown): e is Eleccion => {
  const x = e as Eleccion;
  return !!x && [x.principal, x.acento, x.fondo].every((c) => typeof c === 'string' && HEX.test(c)) && (x.bateria === null || (typeof x.bateria === 'string' && HEX.test(x.bateria)));
};

/** Cuatro colores elegidos → todas las variables, corregidas para que siempre se lea. */
export function calcularColores(e: Eleccion): Record<string, string> {
  const p = e.principal, bateria = e.bateria ?? p, original = p === ORIGINAL.principal;
  const fondo = hasta(e.fondo, '#FFFFFF', (c) => luz(c) >= 0.85);
  const suave = original ? '#E0E7FF' : hasta(mezcla(p, '#FFFFFF', 0.84), '#FFFFFF', (c) => luz(c) >= 0.74);
  const enlace = hasta(p, '#000000', (c) => Math.min(contraste(c, suave), contraste(c, fondo)) >= 4.5);
  const blanco = encima(p) === '#FFFFFF';
  return {
    '--principal': p, '--sobre-principal': encima(p),
    '--principal-2': original ? '#4338CA' : mezcla(p, blanco ? '#000000' : '#FFFFFF', 0.14),
    '--enlace': enlace,
    '--contorno': Math.min(contraste(p, '#FFFFFF'), contraste(p, fondo)) < 3 ? enlace : 'transparent',
    '--acento': e.acento, '--sobre-acento': contraste('#000000', e.acento) >= 4.5 ? '#000000' : '#FFFFFF',
    '--bateria': bateria,
    '--celda': [0.45, 0.6, 0.75, 0.9].map((t) => mezcla(bateria, '#000000', t)).concat([0.6, 0.75, 0.9].map((t) => mezcla(bateria, '#FFFFFF', t))).find((c) => contraste(c, e.acento) >= 3) ?? '#FFFFFF',
    '--fondo': fondo, '--texto': original ? '#1E1B4B' : mezcla('#10101C', p, 0.22),
    '--suave': suave,
    '--borde': original ? '#6D72EE' : hasta(mezcla(p, '#FFFFFF', 0.2), '#000000', (c) => contraste(c, '#FFFFFF') >= 3.4),
    '--pista': original ? '#A5B4FC' : mezcla(enlace, '#FFFFFF', 0.55),
    '--linea': original ? '#C7D2FE' : mezcla(enlace, '#FFFFFF', 0.72),
    '--realce': original ? '#F5F7FF' : mezcla(suave, '#FFFFFF', 0.7),
    '--sombra': original ? '#312E81' : mezcla(enlace, '#000000', 0.45)
  };
}

export function notaColores(e: Eleccion): string {
  const v = calcularColores(e), avisos: string[] = [];
  if (v['--fondo'] !== e.fondo) avisos.push('Aclaré el fondo para que el texto se lea.');
  if (v['--contorno'] !== 'transparent') avisos.push('Tu color es claro: añadí un borde a los botones.');
  return avisos.join(' ') || `Se lee bien: texto ${v['--sobre-principal'] === '#FFFFFF' ? 'blanco' : 'negro'} sobre tus botones.`;
}

export function aplicarColores(e: Eleccion) {
  const v = calcularColores(e);
  for (const [k, x] of Object.entries(v)) document.documentElement.style.setProperty(k, x);
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', v['--fondo']);
}

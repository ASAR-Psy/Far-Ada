import { expect, it } from 'vitest';
import { calcularColores, contraste, luz, TEMAS } from '../src/lib/colores.ts';

it('cualquier combinación de colores se lee', () => {
  const niveles = ['00', '55', 'AA', 'FF'], todos = niveles.flatMap((r) => niveles.flatMap((g) => niveles.map((b) => `#${r}${g}${b}`)));
  const fondos = ['#FFFFFF', '#000000', '#FFFF00', '#EEF2FF', '#808080'], acentos = ['#EA580C', '#FFFFFF', '#000000', '#FFFF00', '#777777'];
  const casos = [...TEMAS, ...todos.flatMap((principal) => fondos.flatMap((fondo) => acentos.flatMap((acento) => [null, '#FFFFFF', '#000000'].map((bateria) => ({ principal, acento, bateria, fondo })))))];
  const fallas: string[] = [];
  for (const e of casos) {
    const v = calcularColores(e), ok = (a: string, b: string, min: number) => contraste(a, b) >= min || fallas.push(`${JSON.stringify(e)} ${a}/${b}`);
    ok(v['--sobre-principal'], v['--principal'], 4.5); ok(v['--sobre-acento'], v['--acento'], 4.5); ok(v['--texto'], v['--fondo'], 7);
    ok(v['--enlace'], v['--fondo'], 4.5); ok(v['--enlace'], v['--suave'], 4.5); ok(v['--celda'], v['--acento'], 3); ok('#475569', v['--fondo'], 4.5);
    if (luz(v['--fondo']) < 0.85) fallas.push('fondo oscuro');
  }
  expect(casos.length).toBeGreaterThan(4000);
  expect(fallas.slice(0, 5)).toEqual([]);
});

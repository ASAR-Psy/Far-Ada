<script lang="ts">
  import type { DiagramaRamas } from '../lib/tipos.ts';
  /** Dos ramas en paralelo, con una resistencia opcional antes de separarse. */
  let { d, alt, t, vivo, vueltas }: { d: DiagramaRamas; alt: string; t: (x: string) => string; vivo: boolean; vueltas: string } = $props();
  const X = [178, 272];
  const ZV = 'l12 6-24 12 24 12-24 12 24 12-12 6';
  const arriba = (hasta: number) => (d.arriba ? `M46 76V38h30l6-12 11 24 11-24 11 24 11-24 11 24 6-12H${hasta}` : `M46 76V38H${hasta}`);
  // Cada rama tiene su propia corriente: más puntos por segundo donde pasa más.
  const camino = (n: number) => `${arriba(X[n])}V61${ZV}V144H46V96`;
</script>

<svg viewBox="0 6 318 160" width="100%" role="img" aria-label={alt}>
  <g fill="none" stroke="var(--texto)" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">
    <path d="M46 78V38M46 92V144H272" /><path d="M26 78h40" /><path d="M35 92h22" stroke-width="7" />
    <path d={arriba(272).replace('M46 76V38', 'M46 38')} />
    {#each d.ramas as r, n (n)}
      {#if r.pieza === 'resistencia'}<path d={`M${X[n]} 38V61${ZV}V144`} />
      {:else if r.pieza === 'corte'}<path d={`M${X[n]} 38v34M${X[n]} 110v34M${X[n] - 8} 72h16M${X[n] - 8} 110h16`} />{/if}
    {/each}
    <circle cx={X[0]} cy="38" r="4.5" fill="var(--texto)" /><circle cx={X[0]} cy="144" r="4.5" fill="var(--texto)" />
  </g>
  {#if vivo}
    {#each d.ramas as r, n (n)}
      {#if r.pieza === 'resistencia'}{#key `${r.ritmo}|${vueltas}`}<path class="flujo" d={camino(n)} stroke="var(--acento)" stroke-width="7" style:--paso={`${1 / (r.ritmo ?? 3)}s`} style:--vueltas={vueltas} />{/key}{/if}
    {/each}
  {/if}
  <g font-weight="800" font-size="18" fill="var(--texto)">
    <text x="72" y="92">{t(d.fuente)}</text><text x="22" y="70" text-anchor="middle" font-size="17">+</text>
    {#if d.arriba}<text x="112" y="68" text-anchor="middle">{t(d.arriba.etiqueta ?? '')}</text>{/if}
    {#each d.ramas as r, n (n)}
      <text x={X[n] - 17} y={r.dato ? 88 : 97} text-anchor="end">{t(r.etiqueta ?? '')}</text>
      {#if r.dato}<text x={X[n] - 17} y="108" text-anchor="end" font-size="16">{t(r.dato)}</text>{/if}
    {/each}
  </g>
  {#if d.letras}
    {#each [['A', 100, 144], ['B', X[0], 129], ['C', X[1], 129]] as const as [letra, x, y] (letra)}
      <circle cx={x} cy={y} r="13" fill="var(--enlace)" /><text {x} y={y + 6} text-anchor="middle" font-weight="800" font-size="17" fill="#fff">{letra}</text>
    {/each}
  {/if}
</svg>

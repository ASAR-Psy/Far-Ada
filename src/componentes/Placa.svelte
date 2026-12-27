<script lang="ts">
  import type { DiagramaPlaca, PiezaPlaca } from '../lib/tipos.ts';
  /** El Arduino a la izquierda y, en cada fila, lo que se conecta a un pin. Todas vuelven a GND. */
  let { d, alt, t, vivo, vueltas, ritmo }: { d: DiagramaPlaca; alt: string; t: (x: string) => string; vivo: boolean; vueltas: string; ritmo: number } = $props();
  const B = 74, R = 294;
  const filas = $derived.by(() => {
    let y = 34;
    return d.filas.map((f) => { const esta = { ...f, y, xs: f.piezas.length === 1 ? [184] : [130, 238] }; y += f.toma ? 92 : 66; return esta; });
  });
  const ultima = $derived(filas.at(-1)!);
  const gnd = $derived(ultima.y + (ultima.toma ? 88 : 60));
  const Z = 'l5-10 9 20 9-20 9 20 9-20 9 20 5-10';
  const ancho = (p: PiezaPlaca) => (p.pieza === 'led' ? 13 : p.pieza === 'boton' ? 22 : 27.5);
  /** Recorrido por la fila; las resistencias siguen el zigzag. */
  const linea = (f: (typeof filas)[number]) => f.piezas.reduce((s, p, i) => `${s}H${f.xs[i] - ancho(p)}${p.pieza === 'resistencia' || p.pieza === 'ldr' ? Z : `H${f.xs[i] + ancho(p)}`}`, `M${B} ${f.y}`) + `H${R}`;
</script>

<svg viewBox={`0 0 318 ${gnd + 20}`} width="100%" role="img" aria-label={alt}>
  <rect x="4" y="8" width={B - 4} height={gnd + 4} rx="14" fill="var(--pista)" stroke="var(--texto)" stroke-width="3" />
  <g fill="none" stroke="var(--texto)" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">
    <path d={`M${R} ${filas[0].y}V${gnd}H${B}`} />
    {#each filas as f (f.pin)}
      {#each f.piezas as p, i (i)}
        {const x = $derived(f.xs[i])}
        {const w = $derived(ancho(p))}
        <path d={`M${i ? f.xs[i - 1] + ancho(f.piezas[i - 1]) : B} ${f.y}H${x - w}`} />
        {#if p.pieza === 'resistencia' || p.pieza === 'ldr'}<path d={`M${x - w} ${f.y}${Z}`} />
          {#if p.pieza === 'ldr'}<circle cx={x} cy={f.y} r="22" stroke-width="2.5" /><path d={`M${x + 34} ${f.y - 26}l-12 10m1-8-1 8 8 0M${x + 40} ${f.y - 14}l-12 10m1-8-1 8 8 0`} stroke="var(--acento)" stroke-width="2.5" />{/if}
        {:else if p.pieza === 'led'}
          {#if p.brillo}<circle cx={x} cy={f.y} r="24" fill="var(--acento)" stroke="none" opacity={0.08 + p.brillo * 0.22} />{/if}
          <path d={`M${x - 13} ${f.y - 14}v28l26-14z`} fill="var(--tarjeta)" />
          {#if p.brillo}<path d={`M${x - 13} ${f.y - 14}v28l26-14z`} fill="var(--acento)" fill-opacity={0.15 + p.brillo * 0.85} />{/if}
          <path d={`M${x + 13} ${f.y - 14}v28`} />
        {:else}
          <g class="tapa" style:transform={`translateY(${p.cerrado ? 0 : -11}px)`}><path d={`M${x - 22} ${f.y - 5}h44M${x} ${f.y - 5}v-12M${x - 9} ${f.y - 17}h18`} /></g>
          <circle cx={x - 22} cy={f.y} r="4.5" fill="var(--texto)" /><circle cx={x + 22} cy={f.y} r="4.5" fill="var(--texto)" />
        {/if}
      {/each}
      <path d={`M${f.xs.at(-1)! + ancho(f.piezas.at(-1)!)} ${f.y}H${R}`} />
      {#if f.toma}<path d={`M184 ${f.y}V${f.y + 56}H${B}`} stroke="var(--enlace)" /><circle cx="184" cy={f.y} r="4.5" fill="var(--texto)" />{/if}
    {/each}
  </g>
  {#if vivo}{#each filas as f (f.pin)}{#if f.viva}{#key `${ritmo}|${vueltas}`}<path class="flujo" d={`${linea(f)}V${gnd}H${B}`} stroke="var(--acento)" stroke-width="7" style:--paso={`${1 / ritmo}s`} style:--vueltas={vueltas} />{/key}{/if}{/each}{/if}
  <g font-weight="800" font-size="16" fill="var(--texto)">
    {#each filas as f (f.pin)}
      <text x={B - 8} y={f.y + 6} text-anchor="end">{f.pin}</text>
      {#if f.toma}<text x={B - 8} y={f.y + 62} text-anchor="end">{f.toma}</text>{/if}
      {#each f.piezas as p, i (i)}{#if p.etiqueta}<text x={f.xs[i] + (f.toma && !i ? -8 : 0)} y={f.y + 38} text-anchor="middle">{t(p.etiqueta)}</text>{/if}{/each}
    {/each}
    <text x={B - 8} y={gnd + 6} text-anchor="end">GND</text>
  </g>
</svg>

<style>
  .tapa { transition: transform .14s ease-out; }
</style>

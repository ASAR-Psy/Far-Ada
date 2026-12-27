<script lang="ts">
  import type { DiagramaDivisor } from '../lib/tipos.ts';
  /** Dos piezas entre la fuente y GND, con la salida en el punto medio. */
  let { d, alt, t, vivo, vueltas, ritmo }: { d: DiagramaDivisor; alt: string; t: (x: string) => string; vivo: boolean; vueltas: string; ritmo: number } = $props();
  const ZV = 'l12 6-24 12 24 12-24 12 24 12-12 6', LARGO = 'l12 6-24 12 24 12-24 12 24 12-24 12 24 12-12 6';
  const cursor = $derived(d.cursor === undefined ? 0 : 142 - d.cursor * 72);
</script>

<svg viewBox="0 6 318 206" width="100%" role="img" aria-label={alt}>
  <g fill="none" stroke="var(--texto)" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">
    <path d="M46 100V24H172M46 114V190H172" /><path d="M26 100h40" /><path d="M35 114h22" stroke-width="7" />
    {#if d.cursor !== undefined}
      <path d={`M172 24V64${LARGO}V190`} />
      <g class="cursor" style:transform={`translateY(${cursor}px)`}><path d="M236 0h-42M204-9l-11 9 11 9" stroke="var(--enlace)" /></g>
      <path d={`M236 ${cursor}V107h18`} stroke="var(--enlace)" />
    {:else}
      {#each [[d.arriba, 34], [d.abajo, 120]] as const as [r, y], n (n)}
        <path d={`M172 ${y - 10}V${y}${r?.pieza === 'corte' ? `v12M172 ${y + 48}v12M164 ${y + 12}h16M164 ${y + 48}h16` : ZV}V${n ? 190 : 120}`} />
        {#if r?.pieza === 'ldr'}<circle cx="172" cy={y + 30} r="25" stroke-width="2.5" /><path d={`M212 ${y - 2}l-13 13m1-9-1 9 9-1M222 ${y + 10}l-13 13m1-9-1 9 9-1`} stroke="var(--acento)" stroke-width="3" />{/if}
      {/each}
      <path d="M172 107H254" stroke="var(--enlace)" /><circle cx="172" cy="107" r="4.5" fill="var(--texto)" />
    {/if}
    <circle cx="260" cy="107" r="5.5" stroke="var(--enlace)" />
    <path d="M172 190v6M160 196h24M165 201h14M170 206h4" stroke-width="2.5" />
  </g>
  {#if vivo}{#key `${ritmo}|${vueltas}`}<path class="flujo" d={d.cursor !== undefined ? `M46 98V24H172V64${LARGO}V190H46V118` : `M46 98V24H172V34${ZV}V120${ZV}V190H46V118`} stroke="var(--acento)" stroke-width="7" style:--paso={`${1 / ritmo}s`} style:--vueltas={vueltas} />{/key}{/if}
  <g font-weight="800" font-size="18" fill="var(--texto)">
    <text x="72" y="114">{t(d.fuente)}</text><text x="22" y="92" text-anchor="middle" font-size="17">+</text>
    {#if d.cursor !== undefined}<text x="146" y="84" text-anchor="end">{t(d.arriba?.etiqueta ?? '')}</text>
    {:else}<text x="142" y="70" text-anchor="end">{t(d.arriba?.etiqueta ?? '')}</text><text x="142" y="156" text-anchor="end">{t(d.abajo?.etiqueta ?? '')}</text>{/if}
    <text x="260" y="136" text-anchor="middle">{t(d.salida)}</text><text x="196" y="204" font-size="15">GND</text>
  </g>
</svg>

<style>
  .cursor { transition: transform .2s var(--llegar); }
</style>

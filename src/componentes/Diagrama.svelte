<script lang="ts">
  import type { Datos, DatosDiagrama, DiagramaCircuito, Ranura } from '../lib/tipos.ts';
  import { rellenar } from '../lib/texto.ts';
  import Computador from './Computador.svelte';
  import Placa from './Placa.svelte';
  import Divisor from './Divisor.svelte';
  import Ramas from './Ramas.svelte';
  import { circula } from '../lib/circuito.ts';
  /** vivo: muestra la corriente en movimiento. ritmo: puntos por segundo. seguido: no se detiene (solo tras un toque de la persona). */
  let { d, datos = {}, vivo = false, ritmo = 3.2, seguido = false }: { d: DatosDiagrama; datos?: Datos; vivo?: boolean; ritmo?: number; seguido?: boolean } = $props();
  const t = (x: string) => rellenar(x, datos).replace(/ /g, '\u00a0');
  const alt = $derived(rellenar(d.alt, datos));
  const punta = (g: number) => 7 + g * 0.7;

  const ZIG = 'l7-12 13 24 13-24 13 24 13-24 13 24 7-12', ZAG = 'l-7 12-13-24-13 24-13-24-13 24-13-24-7 12';
  // El recorrido de la corriente: sale del +, da la vuelta y regresa al −.
  const camino = (c: DiagramaCircuito) =>
    `M46 76V38${c.arriba?.pieza === 'resistencia' ? `h67${ZIG}h80` : 'H272'}V144${c.abajo?.pieza === 'resistencia' ? `h-80${ZAG}h-67` : 'H46'}V96`;
  const fluye = $derived(vivo && d.tipo === 'circuito' && circula(d));
  // Lo que se mueve solo se detiene antes de 5 segundos (WCAG 2.2.2).
  const vueltas = $derived(seguido ? 'infinite' : String(Math.max(1, Math.floor(4.4 * (d.tipo === 'ramas' ? Math.min(...d.ramas.map((r) => r.ritmo ?? 3)) : ritmo)))));
</script>

{#snippet horizontal(r: Ranura | undefined, y: number)}
  {#if !r}<path class="traza" pathLength="1" d={`M46 ${y}H272`} />
  {:else if r.pieza === 'resistencia'}<path class="traza" pathLength="1" d={`M46 ${y}h67${ZIG}h80`} />
  {:else if r.pieza === 'corte'}<path d={`M46 ${y}h86M186 ${y}h86`} /><path d={`M132 ${y - 8}v16M186 ${y - 8}v16`} />
  {:else if r.pieza.startsWith('interruptor')}
    <path d={`M46 ${y}h84M188 ${y}h84`} />
    <path class="palanca" d={`M130 ${y}h58`} style:transform-origin={`130px ${y}px`} style:transform={`rotate(${r.pieza === 'interruptor-abierto' ? -26 : 0}deg)`} />
    <circle cx="130" cy={y} r="5" fill="var(--texto)" /><circle cx="188" cy={y} r="5" fill="var(--texto)" />
  {/if}
{/snippet}

{#if d.tipo === 'agua'}
  <svg viewBox="0 0 318 178" width="100%" role="img" aria-label={alt}>
    <path d="M30 62h92v72H30z" fill="var(--pista)" />
    <path d="M122 110h44l14 7h40v10h-40l-14 7h-44z" fill="var(--pista)" />
    <path d="M220 122c26 0 36 12 38 38" fill="none" stroke="var(--pista)" stroke-width="10" stroke-linecap="round" />
    {#if vivo}<path class="flujo" d="M126 122H220c26 0 36 12 38 38" stroke="var(--tarjeta)" stroke-width="5" style:--paso={`${1 / ritmo}s`} style:--vueltas={vueltas} />{/if}
    <g fill="none" stroke="var(--texto)" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">
      <path d="M30 34v102h136l14-8h40M122 34v74h44l14 8h40" />
      <path d="M14 66v64M8 72l6-7 6 7M8 124l6 7 6-7" stroke-width="2.5" />
    </g>
    <g font-weight="800" font-size="16" fill="var(--texto)">
      <text x="30" y="22">Voltaje: la altura</text>
      <text x="152" y="72">Resistencia:</text><text x="152" y="91">lo estrecho</text>
      <text x="30" y="170">Corriente: el chorro</text>
    </g>
  </svg>
{:else if d.tipo === 'ramas'}
  <Ramas {d} {alt} {t} {vivo} {vueltas} />
{:else if d.tipo === 'placa'}
  <Placa {d} {alt} {t} {vivo} {vueltas} {ritmo} />
{:else if d.tipo === 'computador'}
  <Computador {alt} {vivo} {vueltas} />
{:else if d.tipo === 'divisor'}
  <Divisor {d} {alt} {t} vivo={vivo && d.arriba?.pieza !== 'corte' && d.abajo?.pieza !== 'corte'} {vueltas} {ritmo} />
{:else}
  {const led = $derived(d.derecha?.pieza.startsWith('led'))}
  {const g = $derived(d.flecha?.grosor ?? 6)}
  {const p = $derived(punta(g))}
  <svg viewBox="0 6 318 160" width="100%" role="img" aria-label={alt}>
    <g fill="none" stroke="var(--texto)" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">
      <path d="M46 78V38M46 92V144" /><path d="M26 78h40" /><path d="M35 92h22" stroke-width="7" />
      {@render horizontal(d.arriba, 38)}
      {@render horizontal(d.abajo, 144)}
      {#if led}
        <path d="M272 38v36M272 102v42" />
        {#if d.encendido}<circle class="halo" cx="272" cy="88" r="27" fill="var(--acento)" stroke="none" />{/if}
        <g class="led" style:transform={`rotate(${d.derecha?.pieza === 'led-invertido' ? 180 : 0}deg)`}>
          <path class="cuerpo" d="M257 75h30l-15 25z" fill={d.encendido ? 'var(--acento)' : 'var(--tarjeta)'} /><path d="M257 101h30" />
        </g>
        {#if d.encendido}<path class="rayos" d="M294 72l9-7M297 86h12M294 100l9 7" stroke="var(--acento)" />{/if}
      {:else}<path d="M272 38v106" />{/if}
    </g>
    {#if fluye}
      {#key `${ritmo}|${vueltas}`}<path class="flujo" d={camino(d)} stroke="var(--acento)" stroke-width="7" style:--paso={`${1 / ritmo}s`} style:--vueltas={vueltas} />{/key}
    {/if}
    {#if d.flecha}
      <g class="flecha" fill="none" stroke="var(--acento)" stroke-width={g} stroke-linecap="round" stroke-linejoin="round">
        {#if d.flecha.en === 'derecha'}<path d={`M272 66v44M${272 - p} ${110 - p}l${p} ${p} ${p} ${-p}`} />
        {:else}<path d={`M184 144h-46M${138 + p} ${144 - p}l${-p} ${p} ${p} ${p}`} />{/if}
      </g>
    {/if}
    <g font-weight="800" font-size="19" fill="var(--texto)">
      <text x="76" y={d.tierra ? 80 : 92}>{t(d.fuente)}</text>
      {#if d.tierra}<text x="76" y="106">GND</text>{/if}
      <text x="22" y="70" text-anchor="middle" font-size="17">+</text>
      {#if d.arriba?.etiqueta}<text x="159" y="74" text-anchor="middle">{t(d.arriba.etiqueta)}</text>{/if}
      {#if d.derecha?.etiqueta}<text x="240" y="95" text-anchor="end">{t(d.derecha.etiqueta)}</text>{/if}
      {#if d.abajo?.etiqueta}<text x="159" y="124" text-anchor="middle">{t(d.abajo.etiqueta)}</text>{/if}
      {#if d.flecha?.etiqueta}<text x={d.flecha.en === 'derecha' ? 248 : 160} y={d.flecha.en === 'derecha' ? 97 : 124} text-anchor={d.flecha.en === 'derecha' ? 'end' : 'middle'}>{t(d.flecha.etiqueta)}</text>{/if}
    </g>
    {#if d.letras}
      {#each [['A', 110, 62], ['B', 228, 88], ['C', 159, 122]] as const as [letra, x, y] (letra)}
        <circle cx={x} cy={y} r="13" fill="var(--enlace)" /><text {x} y={y + 6} text-anchor="middle" font-weight="800" font-size="17" fill="#fff">{letra}</text>
      {/each}
    {/if}
  </svg>
{/if}

<style>
  .traza { animation: trazar .6s var(--llegar); }
  .palanca { transition: transform .32s var(--rebote); }
  .led { transform-origin: 272px 88px; transition: transform .5s var(--rebote); }
  .cuerpo { transition: fill .25s; }
  .halo { opacity: .22; transform-origin: 272px 88px; animation: encender .5s var(--llegar); }
  .rayos { transform-origin: 280px 86px; animation: rayos .5s var(--rebote); }
  .flecha { transition: stroke-width .3s var(--llegar); }
  @keyframes trazar { from { stroke-dasharray: 1; stroke-dashoffset: 1; } to { stroke-dasharray: 1; stroke-dashoffset: 0; } }
  @keyframes encender { from { opacity: 0; transform: scale(.3); } }
  @keyframes rayos { from { opacity: 0; transform: scale(.5); } }
</style>

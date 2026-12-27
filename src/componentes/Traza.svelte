<script lang="ts">
  import type { Interactivo } from '../lib/tipos.ts';
  import { formato } from '../lib/texto.ts';
  import Icono from './Icono.svelte';
  /** Ejecuta un programa paso a paso: qué línea se acaba de ejecutar, qué guarda cada variable y qué se muestra. */
  let { i }: { i: Extract<Interactivo, { tipo: 'traza' }> } = $props();
  let n = $state(0);
  const p = $derived(i.pasos[n]);
  const nombres = $derived([...new Set(i.pasos.flatMap((x) => Object.keys(x.vars ?? {})))]);
  /** Último valor conocido de cada variable, aunque haya estado fuera de la vista. */
  const antes = $derived(Object.assign({}, ...i.pasos.slice(0, n).map((x) => x.vars ?? {})) as Record<string, string>);
  const consola = $derived(i.pasos.slice(0, n + 1).flatMap((x) => (x.salida === undefined ? [] : [x.salida])));
  const lineas = $derived(i.pasos.filter((x) => x.salida !== undefined).length);
</script>

<div class="traza">
  <ol class="codigo" aria-label="Programa">
    {#each i.codigo as l, k (k)}<li class={{ on: p.linea === k + 1 }} aria-current={p.linea === k + 1 ? 'step' : undefined}><span>{l || ' '}</span></li>{/each}
  </ol>
  <div class="vars">
    {#each nombres as v (v)}
      {const valor = $derived(p.vars?.[v])}
      <span class={['var', { nueva: valor !== undefined && valor !== antes[v] }]}><code>{v}</code><b class="fa-num">{valor ?? '–'}</b></span>
    {/each}
  </div>
  {#if lineas}<div class="consola"><p class="fa-2">Monitor serie</p><p class="lineas fa-num" style:min-height={`${lineas * 1.5}em`}>{consola.join('\n')}</p></div>{/if}
  <p role="status" class="explica"><b>Paso {n + 1} de {i.pasos.length}.</b> {@html formato(p.nota)}</p>
  <div class="mandos">
    <button type="button" class="fa-btn2" aria-disabled={n === 0} onclick={() => { if (n) n--; }}><Icono n="volver" chico />Anterior</button>
    {#if n < i.pasos.length - 1}<button type="button" class="fa-btn2" onclick={() => n++}>Siguiente<Icono n="adelante" chico /></button>
    {:else}<button type="button" class="fa-btn2" onclick={() => (n = 0)}><Icono n="reintentar" chico />Repetir</button>{/if}
  </div>
</div>

<style>
  .traza { display: flex; flex-direction: column; gap: 12px; }
  .codigo { padding: 10px 0; list-style: none; font-size: .9rem; }
  .codigo li { padding: 0 12px; border-left: 4px solid transparent; width: max-content; min-width: 100%; }
  .codigo li.on { background: var(--tarjeta); border-color: var(--acento); font-weight: 700; }
  .vars { display: flex; flex-wrap: wrap; gap: 8px; }
  .var { display: flex; align-items: center; gap: 8px; padding: 6px 12px 6px 6px; border: 2px solid var(--linea); border-radius: 14px; background: var(--tarjeta); }
  .var.nueva { border-color: var(--acento); }
  .var.nueva b { animation: fa-pop .4s var(--rebote); }
  .consola { padding: 10px 14px; border-radius: 16px; background: var(--realce); }
  .lineas { white-space: pre-line; font: 600 .95rem/1.5 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; }
  .explica { min-height: 4.6em; }
  .mandos { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 8.5em), 1fr)); gap: 10px; }
  .mandos [aria-disabled='true'] { opacity: .45; }
</style>

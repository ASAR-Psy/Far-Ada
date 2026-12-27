<script lang="ts">
  import { flip } from 'svelte/animate';
  import { duracion } from '../lib/movimiento.ts';
  import type { Ejercicio } from '../lib/tipos.ts';
  import { escapar, formato } from '../lib/texto.ts';
  import Icono from './Icono.svelte';
  let { e, orden = $bindable(), fijo = false, estado = '' }: { e: Ejercicio; orden: number[]; fijo?: boolean; estado?: '' | 'ok' | 'casi' } = $props();
  let lista: HTMLOListElement, arrastra = $state<number | null>(null), anuncio = $state('');

  // El código largo se parte después de un paréntesis, no a mitad de palabra.
  const visible = (t: string) => (e.lenguaje === 'codigo' ? escapar(t).replace(/\(/g, '(<wbr>') : formato(t));

  function mover(de: number, a: number) {
    if (fijo || a < 0 || a >= orden.length || de === a) return;
    const n = [...orden];
    n.splice(a, 0, ...n.splice(de, 1));
    orden = n;
    anuncio = `Movido a la posición ${a + 1} de ${n.length}`;
  }
  function tomar(ev: PointerEvent, bloque: number) {
    if (fijo) return;
    arrastra = bloque;
    (ev.currentTarget as HTMLElement).setPointerCapture(ev.pointerId);
  }
  function arrastrar(ev: PointerEvent) {
    if (arrastra === null) return;
    const de = orden.indexOf(arrastra), filas = [...lista.children] as HTMLElement[];
    const borde = lista.getBoundingClientRect().top;
    // offsetTop no cambia mientras la fila se desliza.
    const medio = (i: number) => borde + filas[i].offsetTop + filas[i].offsetHeight / 2;
    if (de > 0 && ev.clientY < medio(de - 1)) mover(de, de - 1);
    else if (de < orden.length - 1 && ev.clientY > medio(de + 1)) mover(de, de + 1);
  }
</script>

{#if e.prefijo}<pre class="borde-codigo">{e.prefijo}</pre>{/if}
<ol bind:this={lista}>
  {#each orden as bloque, i (bloque)}
    <li class={[estado, { arrastra: arrastra === bloque }]} style:--i={i} animate:flip={{ duration: () => duracion(200) }}>
      <!-- svelte-ignore a11y_no_static_element_interactions -->
      <span class="asa" onpointerdown={(ev) => tomar(ev, bloque)} onpointermove={arrastrar} onpointerup={() => (arrastra = null)} onpointercancel={() => (arrastra = null)}><Icono n="mover" chico /></span>
      <span class={['texto', { mono: e.lenguaje === 'codigo' }]}>{@html visible(e.bloques![bloque].trim())}</span>
      <span class="botones">
        <button type="button" class="fa-ico" aria-label={`Subir: ${e.bloques![bloque].trim()}`} aria-disabled={fijo || i === 0} onclick={() => mover(i, i - 1)}><Icono n="subir" chico /></button>
        <button type="button" class="fa-ico" aria-label={`Bajar: ${e.bloques![bloque].trim()}`} aria-disabled={fijo || i === orden.length - 1} onclick={() => mover(i, i + 1)}><Icono n="bajar" chico /></button>
      </span>
    </li>
  {/each}
</ol>
{#if e.sufijo}<pre class="borde-codigo">{e.sufijo}</pre>{/if}
<p class="oculto" aria-live="polite">{anuncio}</p>

<style>
  ol { position: relative; display: flex; flex-direction: column; gap: 10px; padding: 0; list-style: none; }
  li { display: flex; align-items: center; gap: 6px; min-height: 64px; padding: 8px 10px 8px 4px; border: 2px solid var(--borde); border-radius: 18px; background: var(--tarjeta); box-shadow: 0 8px 14px -8px var(--s35), inset 0 -4px 7px var(--p10); }
  li.arrastra { border-color: var(--enlace); background: var(--suave); }
  li.ok { animation: fa-pop .4s var(--rebote) calc(var(--i) * 110ms) backwards; border-color: #0F766E; background: var(--ok-suave); }
  li.casi { border-color: #C2410C; background: var(--casi-suave); }
  .asa { display: grid; place-items: center; width: 32px; align-self: stretch; color: var(--texto-2); cursor: grab; touch-action: none; }
  .texto { flex: 1; min-width: 0; font-weight: 700; line-height: 1.35; overflow-wrap: anywhere; hyphens: auto; }
  .mono { hyphens: none; font: 600 .875rem/1.45 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; }
  .botones { display: flex; gap: 8px; }
  .botones [aria-disabled='true'] { opacity: .4; cursor: default; }
  .borde-codigo { margin: 0; padding-left: 6px; font: 600 .95rem ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; }
</style>

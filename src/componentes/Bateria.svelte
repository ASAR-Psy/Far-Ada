<script lang="ts">
  import { META, type Semana } from '../lib/racha.ts';
  let { semana, grande = false, nueva = false }: { semana: Semana; grande?: boolean; nueva?: boolean } = $props();
  const NOMBRES: Record<string, string> = { L: 'lunes', M: 'martes', X: 'miércoles', J: 'jueves', V: 'viernes', S: 'sábado', D: 'domingo' };
  // Los días extra (sexto y séptimo) también se ven.
  const celdas = $derived(Array.from({ length: Math.max(META, semana.dias.length) }, (_, i) => semana.dias[i]?.letra ?? ''));
  const lista = $derived(new Intl.ListFormat('es').format(semana.dias.map((d) => NOMBRES[d.letra])));
</script>

<div class={['fa-bat', { grande }]} role="img" aria-label={`Batería de la semana: ${semana.dias.length} de ${META} celdas cargadas${lista ? `, ${lista}` : ''}`}>
  <div class="fa-bat-c" style:grid-template-columns={`repeat(${celdas.length}, minmax(0, 1fr))`}>
    {#each celdas as letra, i (i)}
      {#if nueva && i === semana.dias.length - 1}<span class="fa-cel"><span class="fa-cel on nueva">{letra}</span></span>
      {:else}<span class={['fa-cel', { on: !!letra }]}>{letra}</span>{/if}
    {/each}
  </div>
  <span class="fa-bat-b"></span>
</div>

<style>
  .fa-cel > .fa-cel { width: 100%; height: 100%; }
  .grande .fa-bat-c > .fa-cel { height: 64px; font-size: 1.375rem; }
  .grande .fa-cel > .fa-cel { font-size: inherit; }
</style>

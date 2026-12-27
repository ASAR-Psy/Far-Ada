<script lang="ts">
  import type { Fuente } from '../lib/tipos.ts';
  let { fuentes }: { fuentes: Fuente[] } = $props();
</script>

<section class="col" style="gap: 2px">
  <p style="font-weight: 800">Fuentes gratuitas</p>
  <p class="fa-2">Necesitan conexión.</p>
  {#each fuentes as f (f.url)}
    <p><a class="enlace" href={f.url} target="_blank" rel="noopener noreferrer">{f.titulo} ({f.idioma})</a></p>
  {/each}
</section>

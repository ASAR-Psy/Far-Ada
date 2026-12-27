<script lang="ts">
  import { pregunta, type Consulta } from '../lib/ejercicio.ts';
  import { copiarTexto } from '../lib/archivos.ts';
  import Icono from './Icono.svelte';
  let { consulta }: { consulta: () => Omit<Consulta, 'duda'> } = $props();
  let panel: HTMLDialogElement, vista = $state<HTMLTextAreaElement>();
  let duda = $state(''), resultado = $state<'' | 'copiada' | 'manual'>(''), base = $state.raw<Omit<Consulta, 'duda'> | null>(null);
  const texto = $derived(base ? pregunta({ ...base, duda }) : '');

  // showModal retiene el foco, cierra con Escape y devuelve el foco al botón.
  function abrir() { base = consulta(); resultado = ''; panel.showModal(); }
  async function copiar() {
    if (await copiarTexto(texto)) { resultado = 'copiada'; return; }
    resultado = 'manual'; vista?.focus(); vista?.select();
  }
</script>

<button type="button" class="fa-btn2" onclick={abrir}><Icono n="duda" chico />Preguntar a Claude</button>

<dialog bind:this={panel} aria-labelledby="titulo-duda" onclick={(e) => e.target === panel && panel.close()}>
  <div class="cuerpo">
    <div class="cabeza"><h2 id="titulo-duda">Preguntar a Claude</h2>
      <button type="button" class="fa-ico" aria-label="Cerrar" onclick={() => panel.close()}><Icono n="cerrar" /></button></div>
    <div class="col" style="gap: 6px">
      <label for="duda" style="font-weight: 800">¿Qué no te queda claro?</label>
      <textarea id="duda" class="fa-campo" bind:value={duda} oninput={() => (resultado = '')} placeholder="Por ejemplo: no entiendo cuándo convertir a ohmios"></textarea>
    </div>
    <div class="col" style="gap: 6px">
      <label for="vista-duda" style="font-weight: 800">Esto se copiará</label>
      <textarea id="vista-duda" class="fa-campo vista" readonly bind:this={vista} value={texto}></textarea>
    </div>
    <button type="button" class="fa-btn" onclick={copiar}>{#if resultado === 'copiada'}<Icono n="listo" />{/if}{resultado === 'copiada' ? 'Copiada' : 'Copiar pregunta'}</button>
    <p role="status" class="centro">
      {resultado === 'copiada' ? 'Ahora pégala en Claude.' : resultado === 'manual' ? 'No pude copiarla sola. El texto ya está seleccionado: cópialo tú.' : 'Tú la pegas en Claude. Nada se envía solo.'}
    </p>
    {#if resultado === 'copiada'}<p class="centro"><a class="enlace" href="https://claude.ai/new" target="_blank" rel="noopener noreferrer">Abrir Claude</a></p>{/if}
  </div>
</dialog>

<style>
  dialog { width: 100%; max-width: 640px; max-height: 92dvh; margin: auto auto 0; padding: 0; border: 0; border-radius: 30px 30px 0 0; background: var(--fondo); color: var(--texto); overflow-y: auto; }
  dialog::backdrop { background: rgba(30, 27, 75, .62); }
  .cuerpo { display: flex; flex-direction: column; gap: 14px; padding: 20px 20px max(24px, env(safe-area-inset-bottom)); }
  .vista { min-height: 180px; background: var(--realce); }
  .centro { text-align: center; }
  @media (min-width: 900px) { dialog { margin: auto; border-radius: 30px; } }
</style>

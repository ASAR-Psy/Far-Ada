<script lang="ts">
  import { tick } from 'svelte';
  import type { Ayuda, Datos, Ejercicio } from '../lib/tipos.ts';
  import { barajar, corregir, solucion, type Respuesta } from '../lib/ejercicio.ts';
  import { formato } from '../lib/texto.ts';
  import Chispas from './Chispas.svelte';
  import Diagrama from './Diagrama.svelte';
  import Duda from './Duda.svelte';
  import Icono from './Icono.svelte';
  import Ordenar from './Ordenar.svelte';

  let { e, datos, repaso, leccion, seguidos, alPrimero, alSeguir }: {
    e: Ejercicio; datos: Datos; repaso: boolean; leccion: string; seguidos: number; alPrimero: (bien: boolean) => void; alSeguir: () => void;
  } = $props();
  const TIPOS = { predecir: 'Predecir', calcular: 'Calcular', ordenar: 'Ordenar', falla: 'Hallar la falla', completar: 'Completar' };

  let opcion = $state<number | null>(null), texto = $state('');
  // svelte-ignore state_referenced_locally
  let orden = $state(e.bloques ? barajar(e) : []);
  let fase = $state<'responder' | 'casi' | 'bien' | 'solucion'>('responder');
  let intentos = $state(0), aviso = $state(''), ayuda = $state.raw<Ayuda | null>(null);
  let panel = $state<HTMLElement>(), campo = $state<HTMLInputElement>(), titulo: HTMLElement;

  const respuesta = $derived<Respuesta | null>(e.opciones ? (opcion === null ? null : { opcion }) : e.bloques ? { orden } : texto.trim() ? { texto } : null);
  const cerrado = $derived(fase === 'bien' || fase === 'solucion');
  const largas = $derived(!!e.opciones && (e.opciones.length % 2 === 1 || e.opciones.some((o) => o.texto.length > 12)));

  async function mostrarPanel() { await tick(); panel?.focus({ preventScroll: true }); panel?.scrollIntoView({ block: 'nearest', behavior: 'instant' }); }
  async function comprobar(ev?: SubmitEvent) {
    ev?.preventDefault();
    if (fase !== 'responder') return;
    if (!respuesta) { aviso = e.numero ? 'Escribe un número para comprobarlo.' : 'Elige una respuesta para comprobarla.'; campo?.focus(); return; }
    aviso = '';
    const r = corregir(e, datos, respuesta);
    if (!intentos++) alPrimero(r.bien);
    if (r.bien) fase = 'bien'; else { ayuda = r.ayuda; fase = 'casi'; }
    await mostrarPanel();
  }
  async function reintentar() {
    fase = 'responder'; opcion = null;
    await tick();
    if (campo) { campo.focus(); campo.select(); } else titulo.focus({ preventScroll: true });
    titulo.scrollIntoView({ block: 'center', behavior: 'instant' });
  }
  async function verSolucion() {
    fase = 'solucion';
    if (e.opciones) opcion = e.opciones.findIndex((o) => o.correcta);
    if (e.bloques) orden = e.bloques.map((_, i) => i);
    await mostrarPanel();
  }
  function elegir(i: number) { if (cerrado) return; opcion = i; aviso = ''; if (fase === 'casi') fase = 'responder'; }
</script>

<div class="ejercicio">
  <div class="col arriba entra">
    <div><p class="nota">{repaso ? 'Repaso · ' : ''}{TIPOS[e.tipo]}</p>
      <h1 tabindex="-1" bind:this={titulo}>{@html formato(e.enunciado, datos)}</h1></div>
    {#if e.diagrama}<div class="fa-panel" style="padding: 10px 14px"><Diagrama d={cerrado && e.diagramaBien ? e.diagramaBien : e.diagrama} {datos} vivo={cerrado} /></div>{/if}
    {#if e.codigo}<pre class="codigo">{e.codigo}</pre>{/if}

    {#if e.opciones}
      <div role="group" aria-label="Respuestas" class={['opciones', { largas }]}>
        {#each e.opciones as o, i (i)}
          {const esta = $derived(opcion === i)}
          <button type="button" class={['fa-op', { sel: esta && fase === 'responder', ok: esta && cerrado, casi: esta && fase === 'casi' }]} aria-pressed={esta} aria-disabled={cerrado} onclick={() => elegir(i)}>
            {#if esta}<Icono n={fase === 'casi' ? 'reintentar' : 'listo'} chico />{/if}{@html formato(o.texto)}
          </button>
        {/each}
      </div>
    {:else if e.bloques}
      <Ordenar {e} bind:orden fijo={fase !== 'responder'} estado={fase === 'casi' ? 'casi' : cerrado ? 'ok' : ''} />
    {:else if e.numero}
      <form id="cuenta" class="col" style="gap: 6px" onsubmit={comprobar}>
        <label for="numero" style="font-weight: 800">Tu respuesta{e.numero.unidad ? `, en ${e.numero.unidad}` : ''}</label>
        <div class="fila"><input id="numero" class={['fa-campo fa-num', { ok: cerrado, casi: fase === 'casi' }]} bind:this={campo} bind:value={texto} readonly={fase !== 'responder'} type="text" inputmode="decimal" autocomplete="off" enterkeyhint="done" />{#if e.numero.unidad}<span class="unidad">{e.numero.unidad}</span>{/if}</div>
      </form>
    {/if}
  </div>

  {#if fase === 'responder'}
    <div class="pie">
      <p role="status" class="aviso">{aviso}</p>
      <button type={e.numero ? 'submit' : 'button'} form={e.numero ? 'cuenta' : undefined} class="fa-btn" onclick={e.numero ? undefined : () => comprobar()}>Comprobar</button>
      {@render duda()}
    </div>
  {:else}
    <section class={['respuesta entra', { casi: fase === 'casi' }]} tabindex="-1" bind:this={panel} aria-labelledby="titulo-respuesta">
      {#if fase === 'casi' && ayuda}
        <h2 id="titulo-respuesta"><Icono n="idea" />{ayuda.titulo}</h2>
        <p>{@html formato(ayuda.porque, datos)}</p>
        <p><b>Pista:</b> {@html formato(ayuda.pista, datos)}</p>
        <button type="button" class="fa-btn" onclick={reintentar}>Intentar de nuevo</button>
        {#if intentos > 1}<button type="button" class="fa-btn2" onclick={verSolucion}>Ver la solución</button>{/if}
      {:else}
        <h2 id="titulo-respuesta"><span class="sello"><Icono n={fase === 'bien' ? 'bien' : 'idea'} />{#if fase === 'bien'}<Chispas n={seguidos >= 3 ? 18 : 12} radio={seguidos >= 3 ? 104 : 76} />{/if}</span>{fase === 'bien' ? 'Correcto' : 'Así se resuelve'}{#if !e.bloques}: {@html formato(solucion(e, datos))}{/if}</h2>
        {#if fase === 'bien' && seguidos >= 3}<p class="fa-tag seguidos"><Icono n="bateria" chico />{seguidos} aciertos seguidos</p>{/if}
        <p class="fa-num">{@html formato(e.bien, datos)}</p>
        <button type="button" class="fa-btn" onclick={alSeguir}>Continuar</button>
      {/if}
      {@render duda()}
    </section>
  {/if}
</div>

{#snippet duda()}<Duda consulta={() => ({ leccion, ejercicio: e, datos, respuesta })} />{/snippet}

<style>
  .ejercicio { flex: 1; display: flex; flex-direction: column; }
  .arriba { padding: 4px 20px 16px; }
  h1 { font-size: 1.5rem; }
  .opciones { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, max(40%, 7.5em)), 1fr)); gap: 12px; }
  .opciones.largas { grid-template-columns: minmax(0, 1fr); }
  .largas .fa-op { font-size: 1.125rem !important; }
  .fa-campo { min-height: 60px; font-size: 1.375rem; font-weight: 800; flex: 1; min-width: 0; }
  .fa-campo.ok { border-color: #0F766E; background: var(--ok-suave); }
  .fa-campo.casi { border-color: #C2410C; background: var(--casi-suave); }
  .unidad { font-size: 1.25rem; font-weight: 800; }
  .pie { margin-top: auto; padding: 0 20px max(24px, env(safe-area-inset-bottom)); display: flex; flex-direction: column; gap: 12px; }
  .aviso { min-height: 24px; text-align: center; font-weight: 700; }
  .sello { position: relative; display: grid; animation: fa-pop .5s var(--rebote) .1s; }
  .seguidos { align-self: flex-start; background: var(--acento); color: var(--sobre-acento); }
  .fa-campo.ok { animation: fa-pop .45s var(--rebote); }
  .respuesta { --desde-x: 0px; --desde-y: 10px; animation: subir .36s var(--llegar); margin-top: auto; display: flex; flex-direction: column; gap: 12px; padding: 18px 20px max(24px, env(safe-area-inset-bottom)); border-radius: 28px 28px 0 0; background: var(--ok-suave); box-shadow: 0 -12px 26px -16px rgba(17, 94, 89, .45), inset 0 3px 5px #fff; }
  .respuesta h2 { display: flex; align-items: center; gap: 10px; color: var(--ok); }
  .respuesta.casi { background: var(--casi-suave); box-shadow: 0 -12px 26px -16px rgba(124, 45, 18, .45), inset 0 3px 5px #fff; }
  .respuesta.casi h2 { color: var(--casi); }
  @keyframes subir { from { transform: translateY(28px); opacity: 0; } }
  @media (min-width: 700px) { .respuesta { border-radius: 28px; margin-bottom: 24px; } }
</style>

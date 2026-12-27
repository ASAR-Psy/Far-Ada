<script lang="ts">
  import { tick } from 'svelte';
  import { estado } from '../lib/estado.svelte.ts';
  import { ejercicios, leccionPorId } from '../lib/contenido.ts';
  import { formato } from '../lib/texto.ts';
  import Diagrama from '../componentes/Diagrama.svelte';
  import Duda from '../componentes/Duda.svelte';
  import EjercicioVista from '../componentes/Ejercicio.svelte';
  import Fuentes from '../componentes/Fuentes.svelte';
  import Icono from '../componentes/Icono.svelte';
  import Interactivo from '../componentes/Interactivo.svelte';

  const s = $derived(estado.sesion);
  const paso = $derived(s?.pasos[s.i]);
  const leccion = $derived(leccionPorId(s?.leccion ?? null));
  const pagina = $derived(paso?.tipo === 'pagina' ? leccion?.explicacion[paso.pagina] : undefined);
  const ultimaPagina = $derived(paso?.tipo === 'pagina' && paso.pagina === (leccion?.explicacion.length ?? 0) - 1);
  const actual = $derived(paso && paso.tipo !== 'pagina' ? ejercicios.get(paso.ejercicio) : undefined);

  let sentido = $state(1), fase = $state('');
  const FASES = { repaso: ['Calentamos', 'reintentar'], pagina: ['Idea nueva', 'idea'], ejercicio: ['Ahora tú', 'taller'] } as const;

  async function seguir() {
    const antes = paso?.tipo;
    sentido = 1;
    if (estado.avanzar()) { location.hash = '#/completada'; return; }
    fase = paso && paso.tipo !== antes ? paso.tipo : '';
    await enfocar();
  }
  async function atras() { sentido = -1; fase = ''; estado.retroceder(); await enfocar(); }
  async function enfocar() { await tick(); scrollTo(0, 0); document.querySelector('h1')?.focus({ preventScroll: true }); }
</script>

{#if s && paso}
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <div class="sesion" onpointerdown={() => (fase = '')} style:--desde-x={`${sentido * 26}px`} style:--desde-y="0px">
    <header>
      <a class="fa-ico" href="#/hoy" aria-label="Salir de la sesión; tu avance se guarda"><Icono n="cerrar" /></a>
      <div class="fa-barra" role="progressbar" aria-label="Avance de la sesión" aria-valuemin="0" aria-valuemax={s.pasos.length} aria-valuenow={s.i + 1}><span style:width={`${((s.i + 1) / s.pasos.length) * 100}%`}></span>{#key s.i}<i class="destello"></i>{/key}</div>
      <span class="fa-num" style="font-weight: 800">{s.i + 1} de {s.pasos.length}</span>
    </header>

    <!-- Marca el cambio de ritmo. No tapa toques y el lector de pantalla ya oye el tipo de paso. -->
    {#if fase}{#key s.i}<div class="fase" aria-hidden="true"><span><Icono n={FASES[fase as keyof typeof FASES][1]} />{FASES[fase as keyof typeof FASES][0]}</span></div>{/key}{/if}

    {#key s.i}
      {#if pagina && leccion}
        <main class="pagina entra">
          <div><p class="nota">{leccion.titulo}</p><h1 tabindex="-1">{pagina.titulo}</h1></div>
          {#each pagina.texto as t, i (i)}
            <p class="lectura">{@html formato(t)}</p>
            {#if i === 0 && pagina.diagrama}<div class="fa-panel" style="padding: 12px 14px"><Diagrama d={pagina.diagrama} vivo /></div>{/if}
          {/each}
          {#if pagina.interactivo}<Interactivo i={pagina.interactivo} />{/if}
          {#if pagina.codigo}<pre class="codigo">{pagina.codigo}</pre>{/if}
          {#if pagina.formula}
            <section class="fa-panel" style="padding: 14px 18px"><p class="fa-tit" style="font-size: 1.625rem">{@html formato(pagina.formula.principal)}</p><p>{@html formato(pagina.formula.nota)}</p></section>
          {/if}
          {#if ultimaPagina}<Fuentes fuentes={leccion.fuentes} />{/if}
          <div class="col" style="margin-top: auto; gap: 12px">
            <button type="button" class="fa-btn" onclick={seguir}>{ultimaPagina ? 'Probar con ejercicios' : 'Continuar'}</button>
            <Duda consulta={() => ({ leccion: leccion.titulo, pagina: pagina.titulo, datos: {}, respuesta: null })} />
            {#if paso.tipo === 'pagina' && paso.pagina > 0}<button type="button" class="fa-btn2" onclick={atras}><Icono n="volver" chico />Página anterior</button>{/if}
          </div>
        </main>
      {:else if actual && paso.tipo !== 'pagina'}
        <main class="flexible"><EjercicioVista e={actual.ejercicio} datos={paso.datos} repaso={paso.tipo === 'repaso'} leccion={actual.leccion.titulo} seguidos={estado.seguidos} alPrimero={(b) => estado.primerIntento(b)} alSeguir={seguir} /></main>
      {/if}
    {/key}
  </div>
{/if}

<style>
  .sesion { overflow-x: clip; max-width: 640px; min-height: 100dvh; margin: 0 auto; display: flex; flex-direction: column; padding: env(safe-area-inset-top) env(safe-area-inset-right) 0 env(safe-area-inset-left); }
  header { display: flex; align-items: center; gap: 14px; padding: 16px 20px 12px; }
  .pagina { flex: 1; display: flex; flex-direction: column; gap: 14px; padding: 4px 20px max(24px, env(safe-area-inset-bottom)); }
  .flexible { flex: 1; display: flex; flex-direction: column; }
  h1 { font-size: 1.875rem; }
  header :global(.fa-barra) { position: relative; }
  .destello { position: absolute; inset: 0; border-radius: inherit; background: linear-gradient(90deg, transparent, rgba(255, 255, 255, .75), transparent); transform: translateX(-100%); animation: barrer .8s var(--llegar) .1s; }
  .fase { position: fixed; inset: calc(58px + env(safe-area-inset-top)) 0 auto; z-index: 8; display: grid; place-items: center; pointer-events: none; opacity: 0; animation: fase 1.05s ease-out; }
  .fase span { display: flex; align-items: center; gap: 10px; padding: 10px 22px; border-radius: 22px; background: var(--principal); color: var(--sobre-principal); box-shadow: var(--boton); font: 700 1.375rem/1.1 'Baloo 2 Variable', sans-serif; animation: crecer .5s var(--rebote); }
  @keyframes barrer { to { transform: translateX(100%); } }
  @keyframes fase { 0% { opacity: 0; } 12%, 68% { opacity: 1; } 100% { opacity: 0; } }
  @keyframes crecer { from { transform: scale(.7); } }
</style>

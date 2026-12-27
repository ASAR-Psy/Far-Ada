<script lang="ts">
  import { estado } from '../lib/estado.svelte.ts';
  import { ejercicios, leccionPorId } from '../lib/contenido.ts';
  import { mensajeSemana, plural } from '../lib/racha.ts';
  import { proximo } from '../lib/repaso.ts';
  import Chispas from '../componentes/Chispas.svelte';
  import Bateria from '../componentes/Bateria.svelte';
  import Icono from '../componentes/Icono.svelte';

  const r = $derived(estado.resumen);
  const leccion = $derived(leccionPorId(r?.leccion ?? null));
  const costaron = $derived(new Intl.ListFormat('es').format((r?.fallos ?? []).slice(0, 2).map((id) => ejercicios.get(id)!.ejercicio.concepto)));
  const sigue = $derived(proximo(estado.cartas, estado.ahora));
  const cuando = $derived(!sigue ? '' : sigue.dias === 0 ? 'hoy' : sigue.dias === 1 ? 'mañana' : `en ${sigue.dias} días`);
</script>

{#if r}
  <main class="completada entra">
    <div class="titulo"><div class="cierre" aria-hidden="true"><svg viewBox="0 0 96 96" width="96" height="96">
        <circle class="aro" cx="48" cy="48" r="36" pathLength="1" /><circle class="luz" cx="48" cy="48" r="25" /><path class="visto" d="m37 49 8 8 15-17" pathLength="1" /></svg><Chispas n={20} radio={112} /></div>
      <h1 tabindex="-1">Circuito cerrado</h1>
      <p>{leccion ? `Completaste «${leccion.titulo}».` : 'Completaste tu repaso.'}</p></div>

    <section class="fa-card col">
      <div class="entre"><h2 class={{ sube: r.diaNuevo }}>Racha: {plural(estado.semana.racha, 'día', 'días')}</h2><b>{estado.semana.dias.length} de {estado.semana.meta}</b></div>
      <Bateria semana={estado.semana} grande nueva={r.diaNuevo} />
      <p>{mensajeSemana(estado.semana)}</p>
    </section>

    <section class="fa-card col">
      <h2 style="font-size: 1.25rem">Lo que te llevas hoy</h2>
      {#if leccion}<p class="punto"><Icono n="bien" color="#0F766E" /><span><b>Ya puedes</b> {leccion.logro}.</span></p>{/if}
      {#if sigue}<p class="punto"><Icono n="reloj" color="var(--enlace)" /><span>
        {#if costaron}<b>Volverás a practicar</b> {costaron}. Tu próximo repaso es {cuando}.{:else}<b>Tu próximo repaso</b> es {cuando}, con {plural(sigue.cuantos, 'ejercicio', 'ejercicios')}.{/if}</span></p>{/if}
      <p class="punto fa-num"><Icono n="diana" color="var(--enlace)" /><span><b>{r.aciertos} de {plural(r.total, 'ejercicio', 'ejercicios')}</b> al primer intento.</span></p>
    </section>

    <div class="col" style="margin-top: auto; gap: 12px; padding-top: 8px">
      <a class="fa-btn" href="#/hoy">Terminar por hoy</a>
      <a class="fa-btn2" href={`#/taller/reto/${estado.reto.id}`}>Ver el reto de la semana</a>
    </div>
  </main>
{/if}

<style>
  .completada { max-width: 560px; min-height: 100dvh; margin: 0 auto; display: flex; flex-direction: column; gap: 16px; padding: calc(36px + env(safe-area-inset-top)) 20px max(24px, env(safe-area-inset-bottom)); }
  .titulo { display: flex; flex-direction: column; gap: 6px; text-align: center; padding-bottom: 8px; font-size: 1.125rem; }
  h1 { font-size: 2.25rem; }
  .punto { display: flex; gap: 12px; }
  .cierre { position: relative; width: 96px; margin: 0 auto; --espera: .75s; }
  .cierre svg { display: block; fill: none; stroke-linecap: round; stroke-linejoin: round; overflow: visible; }
  .aro { stroke: var(--principal); stroke-width: 9; transform: rotate(-90deg); transform-origin: 48px 48px; animation: cerrar .75s var(--llegar) .1s backwards; }
  .luz { fill: var(--acento); transform-origin: 48px 48px; animation: prender .5s var(--rebote) .7s backwards; }
  .visto { stroke: var(--sobre-acento); stroke-width: 6; animation: cerrar .35s ease-out .95s backwards; }
  .sube { transform-origin: left center; animation: fa-pop .5s var(--rebote) 1.45s; }
  @keyframes cerrar { from { stroke-dasharray: 1; stroke-dashoffset: 1; } to { stroke-dasharray: 1; stroke-dashoffset: 0; } }
  @keyframes prender { from { opacity: 0; transform: scale(.2); } }
</style>

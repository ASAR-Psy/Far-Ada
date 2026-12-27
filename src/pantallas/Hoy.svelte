<script lang="ts">
  import { estado } from '../lib/estado.svelte.ts';
  import { etapas, leccionPorId, lecciones } from '../lib/contenido.ts';
  import { mensajeSemana, plural } from '../lib/racha.ts';
  import { MAX_REPASO, proximo } from '../lib/repaso.ts';
  import Bateria from '../componentes/Bateria.svelte';
  import Diagrama from '../componentes/Diagrama.svelte';
  import Icono from '../componentes/Icono.svelte';
  import Logo from '../componentes/Logo.svelte';

  const enCurso = $derived(estado.sesion);
  const leccion = $derived(enCurso ? leccionPorId(enCurso.leccion) ?? null : estado.siguiente);
  const repasos = $derived(enCurso ? enCurso.pasos.filter((p) => p.tipo === 'repaso').length : Math.min(MAX_REPASO, estado.porRepasar.length));
  const minRepaso = $derived(Math.ceil(repasos * 0.8));
  const tramos = $derived([
    ...(repasos ? [{ nombre: 'Repaso', min: minRepaso }] : []),
    ...(leccion ? [{ nombre: 'Lección', min: leccion.minutos.leccion }, { nombre: 'Ejercicios', min: leccion.minutos.ejercicios }] : [])
  ]);
  const total = $derived(tramos.reduce((a, t) => a + t.min, 0));
  const etapa = $derived((leccion ?? lecciones.at(-1)!).etapa);
  const reto = $derived(estado.reto);
  const sigue = $derived(proximo(estado.cartas, estado.ahora));
  const titulo = $derived(leccion ? leccion.portada : repasos ? 'Repaso de hoy' : 'Estás al día');
  const boton = $derived(enCurso ? 'Seguir donde quedaste' : leccion ? (estado.semana.hoyHecho ? 'Seguir con otra lección' : 'Empezar sesión') : repasos ? 'Empezar repaso' : 'Practicar lo que más cuesta');
  const diasSinCopia = $derived(estado.ultimaCopia ? (estado.ahora.getTime() - estado.ultimaCopia) / 86_400_000 : Infinity);

  function empezar() { estado.empezar(leccion?.id ?? null); if (estado.sesion) location.hash = '#/sesion'; }
</script>

<header class="cabeza solo-movil" style="flex-wrap: wrap">
  <div class="fila"><Logo /><span class="fa-tit" style="font-size: 1.625rem">Far-Ada</span></div>
  <div class="fila" style="gap: 8px">
    <span class="fa-tag racha"><Icono n="bateria" chico />Racha: {plural(estado.semana.racha, 'día', 'días')}</span>
    <a class="fa-ico" href="#/colores" aria-label="Cambiar colores y animaciones"><Icono n="paleta" /></a>
  </div>
</header>

<section class="fa-card sesion">
  <div class="fa-panel dibujo"><Diagrama vivo d={{ tipo: 'circuito', fuente: 'Voltaje', arriba: { pieza: 'resistencia' }, flecha: { en: 'abajo', etiqueta: 'Corriente', grosor: 6 }, alt: 'Circuito con una fuente de voltaje, una resistencia y una flecha que muestra la corriente' }} /></div>
  <div class="col" style="gap: 18px">
    <div><p class="nota">{enCurso ? `Sesión en curso, paso ${enCurso.i + 1} de ${enCurso.pasos.length}` : estado.semana.hoyHecho ? 'Hoy ya cargaste tu celda' : total ? `Sesión de hoy, unos ${total}\u00a0minutos` : 'Hoy'}</p>
      <h1 tabindex="-1">{titulo}</h1></div>
    {#if tramos.length}
      <ol class="fa-pista tramos" style:grid-template-columns={`repeat(${tramos.length}, minmax(0, 1fr))`}>
        {#each tramos as t, i (t.nombre)}<li><span class={['fa-nodo', { on: i === 0 }]}></span><span><b>{t.nombre}</b><br /><span class="fa-2">{t.min}&nbsp;min</span></span></li>{/each}
      </ol>
    {:else if sigue}<p>Completaste las lecciones disponibles. Tu próximo repaso es {sigue.dias <= 1 ? 'mañana' : `en ${sigue.dias} días`}.</p>{/if}
    <button type="button" class="fa-btn" onclick={empezar}>{boton}</button>
  </div>
</section>

<div class="rejilla dos">
  <section class="fa-card col">
    <div class="entre"><h2>Tu semana</h2><b>{estado.semana.dias.length} de {estado.semana.meta} días</b></div>
    <Bateria semana={estado.semana} />
    <p>{mensajeSemana(estado.semana)}</p>
    <div class="col etapa">
      <p><b>Etapa {etapa} de {etapas.length}:</b> {etapas[etapa - 1].titulo.toLowerCase()}</p>
      <div class="fa-pista puntos" role="img" aria-label={`Estás en la etapa ${etapa} de ${etapas.length}`}>{#each etapas as e (e.numero)}<span class={['fa-nodo', { on: e.numero === etapa, ok: e.numero < etapa }]}></span>{/each}</div>
    </div>
  </section>

  <section class="fa-card col">
    <p class="nota">Reto físico de la semana</p>
    <h2>{reto.titulo}</h2>
    <div class="fila" style="flex-wrap: wrap; gap: 8px"><span class="fa-tag">{reto.minutos}&nbsp;min</span><span class="fa-tag">{reto.placa}</span>
      {#if estado.retosHechos.has(reto.id)}<span class="fa-tag hecho"><Icono n="listo" chico />Hecho</span>{/if}</div>
    <p class="fila" style="align-items: flex-start"><Icono n="escudo" /><span><b>{reto.riesgo.nivel}:</b> {reto.riesgo.motivo} {reto.riesgo.acciones[0]}</span></p>
    <a class="fa-btn2" style="margin-top: auto" href={`#/taller/reto/${reto.id}`}>Ver materiales y montaje</a>
  </section>
</div>

{#if estado.semana.total >= 3 && diasSinCopia > 7}
  <section class="fa-card col">
    <p><b>Guarda una copia de tu progreso.</b> Vive solo en este equipo; una copia lo protege si cambias o borras el navegador.</p>
    <a class="fa-btn2" href="#/progreso">Ir a mis copias</a>
  </section>
{/if}

<style>
  .racha { background: var(--acento); color: var(--sobre-acento); padding: 6px 12px; }
  .hecho { background: var(--ok-suave); color: var(--ok); }
  .sesion { display: flex; flex-direction: column; gap: 16px; }
  .dibujo { padding: 10px 12px; }
  .tramos li { display: flex; flex-direction: column; align-items: center; gap: 6px; text-align: center; line-height: 1.3; position: relative; }
  .tramos li + li::before { content: ''; position: absolute; top: 8px; right: 50%; width: 100%; height: 4px; background: var(--pista); }
  .etapa { margin-top: auto; padding-top: 8px; gap: 12px; }
  .puntos { display: flex; justify-content: space-between; }
  .puntos::before { content: ''; position: absolute; inset: 8px 8px auto; height: 4px; background: var(--pista); }
  @media (min-width: 900px) {
    .sesion { flex-direction: row-reverse; align-items: center; gap: 28px; }
    .sesion > * { flex: 1 1 0; min-width: 0; }
    .dibujo { padding: 20px; }
  }
</style>

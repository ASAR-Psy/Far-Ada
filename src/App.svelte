<script lang="ts">
  import { onMount, tick } from 'svelte';
  import { registerSW } from 'virtual:pwa-register';
  import { estado } from './lib/estado.svelte.ts';
  import { retoPorId } from './lib/contenido.ts';
  import { claveDia } from './lib/racha.ts';
  import Icono, { type NombreIcono } from './componentes/Icono.svelte';
  import Logo from './componentes/Logo.svelte';
  import Bienvenida from './pantallas/Bienvenida.svelte';
  import Colores from './pantallas/Colores.svelte';
  import Completada from './pantallas/Completada.svelte';
  import Hoy from './pantallas/Hoy.svelte';
  import Kit from './pantallas/Kit.svelte';
  import Progreso from './pantallas/Progreso.svelte';
  import Reto from './pantallas/Reto.svelte';
  import Ruta from './pantallas/Ruta.svelte';
  import Sesion from './pantallas/Sesion.svelte';
  import Taller from './pantallas/Taller.svelte';

  const SECCIONES: [string, string, NombreIcono][] = [['hoy', 'Hoy', 'hoy'], ['ruta', 'Ruta', 'ruta'], ['taller', 'Taller', 'taller'], ['progreso', 'Progreso', 'progreso']];
  const TITULOS: Record<string, string> = { hoy: 'Hoy', ruta: 'Ruta', taller: 'Taller', progreso: 'Progreso', colores: 'Apariencia', sesion: 'Sesión', completada: 'Sesión completada', bienvenida: 'Bienvenida' };

  let ruta = $state(leerRuta()), hayVersion = $state(false);
  let actualizar: (recargar?: boolean) => Promise<void>;
  function leerRuta() { return location.hash.replace(/^#\/?/, '').split('/').filter(Boolean); }

  // Cada dirección solo se muestra si tiene sentido en este momento.
  const vista = $derived.by(() => {
    if (!estado.bienvenida) return 'bienvenida';
    const [v] = ruta;
    if (v === 'sesion' && !estado.sesion) return 'hoy';
    if (v === 'completada' && !estado.resumen) return 'hoy';
    return v in TITULOS ? v : 'hoy';
  });
  const completa = $derived(['sesion', 'completada', 'bienvenida'].includes(vista));
  const reto = $derived(vista === 'taller' && ruta[1] === 'reto' ? retoPorId(ruta[2]) : undefined);

  async function navegar() {
    ruta = leerRuta();
    estado.aviso = null;
    await tick();
    scrollTo(0, 0);
    document.querySelector('h1')?.focus({ preventScroll: true });
  }
  function despertar() { if (!document.hidden && claveDia(new Date()) !== claveDia(estado.ahora)) estado.ahora = new Date(); }

  $effect(() => { document.title = vista === 'bienvenida' ? 'Far-Ada' : `${reto?.titulo ?? (ruta[1] === 'kit' ? 'Mi kit' : TITULOS[vista])} · Far-Ada`; });
  $effect(() => {
    if (!estado.aviso) return;
    const t = setTimeout(() => (estado.aviso = null), estado.aviso.accion ? 9000 : 5000);
    return () => clearTimeout(t);
  });
  onMount(() => {
    estado.iniciar();
    actualizar = registerSW({ onNeedRefresh: () => (hayVersion = true) });
  });
</script>

<svelte:window onhashchange={navegar} onfocus={despertar} />
<svelte:document onvisibilitychange={despertar} />

{#snippet enlaces()}
  {#each SECCIONES as [id, nombre, icono] (id)}<a href={`#/${id}`} aria-current={vista === id ? 'page' : undefined}><Icono n={icono} />{nombre}</a>{/each}
{/snippet}

{#if estado.listo}
  {#if vista === 'bienvenida'}<Bienvenida />
  {:else if vista === 'sesion'}<Sesion />
  {:else if vista === 'completada'}<Completada />
  {:else}
    <a class="fa-btn2 saltar" href="#contenido" onclick={(e) => { e.preventDefault(); document.querySelector('h1')?.focus(); }}>Ir al contenido</a>
    <div class="marco">
      <aside class="lateral fa-card">
        <div class="fila"><Logo /><span class="fa-tit" style="font-size: 1.625rem">Far-Ada</span></div>
        <nav class="fa-lat col" style="gap: 8px" aria-label="Secciones">{@render enlaces()}</nav>
        <div class="fa-lat col" style="margin-top: auto; gap: 8px">
          <a href="#/colores" aria-current={vista === 'colores' ? 'page' : undefined}><Icono n="paleta" />Apariencia</a>
        </div>
        <a class="fa-btn2" href="#/progreso"><Icono n="exportar" chico />Exportar copia</a>
      </aside>
      {#key ruta.join('/')}<main class="contenido entra">
        {#if reto}<Reto {reto} />
        {:else if vista === 'taller' && ruta[1] === 'kit'}<Kit />
        {:else if vista === 'taller'}<Taller />
        {:else if vista === 'ruta'}<Ruta />
        {:else if vista === 'progreso'}<Progreso />
        {:else if vista === 'colores'}<Colores />
        {:else}<Hoy />{/if}
      </main>{/key}
      <nav class="fa-nav" aria-label="Secciones">{@render enlaces()}</nav>
    </div>
  {/if}
{/if}

<div class={['avisos', { completa }]} role="status">
  {#if estado.error}<div class="aviso error"><Icono n="alerta" /><span>{estado.error}</span></div>{/if}
  {#if estado.aviso}<div class="aviso"><span>{estado.aviso.texto}</span>
    {#if estado.aviso.accion}{const a = $derived(estado.aviso.accion)}<button type="button" class="fa-btn2" onclick={() => { a.hacer(); estado.aviso = null; }}>{a.texto}</button>{/if}</div>{/if}
  {#if hayVersion && !completa}<div class="aviso"><span>Hay una versión nueva de Far-Ada.</span><button type="button" class="fa-btn2" onclick={() => actualizar(true)}>Actualizar</button></div>{/if}
</div>

<style>
  .avisos { position: fixed; left: 12px; right: 12px; bottom: calc(92px + env(safe-area-inset-bottom)); z-index: 20; display: flex; flex-direction: column; align-items: center; gap: 8px; pointer-events: none; }
  .avisos.completa { bottom: auto; top: calc(72px + env(safe-area-inset-top)); }
  .aviso { display: flex; align-items: center; gap: 14px; max-width: 520px; padding: 12px 18px; border-radius: 20px; background: var(--tarjeta); box-shadow: 0 14px 30px -10px var(--s60), 0 0 0 1.5px var(--linea); font-weight: 700; pointer-events: auto; }
  .error { background: var(--casi-suave); color: var(--casi); }
  @media (min-width: 900px) { .avisos { bottom: 24px; } }
</style>

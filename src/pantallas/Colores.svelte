<script lang="ts">
  import { estado } from '../lib/estado.svelte.ts';
  import { iguales, notaColores, ORIGINAL, TEMAS } from '../lib/colores.ts';
  import type { Eleccion } from '../lib/tipos.ts';
  import { pideMenos } from '../lib/movimiento.ts';
  import Chispas from '../componentes/Chispas.svelte';
  import Bateria from '../componentes/Bateria.svelte';
  import Icono from '../componentes/Icono.svelte';

  const CAMPOS = [['principal', 'Botones y enlaces'], ['acento', 'Días cargados de la racha'], ['bateria', 'Cuerpo de la batería'], ['fondo', 'Fondo']] as const;
  let atras = $state.raw<Eleccion[]>([]), ultima: string | null = null;
  const e = $derived(estado.eleccion);
  const muestra = { ...estado.semana, dias: [{ clave: '1', letra: 'L' }, { clave: '2', letra: 'M' }] };

  /** Mover un mismo selector cuenta como un solo paso de Deshacer. */
  function cambiar(nueva: Eleccion, clave: string | null = null) {
    if (iguales(nueva, e)) return;
    if (!clave || clave !== ultima) atras = [...atras, e].slice(-20);
    ultima = clave;
    estado.ponerColores(nueva);
  }
  function deshacer() {
    const previa = atras.at(-1);
    if (!previa) return;
    atras = atras.slice(0, -1); ultima = null;
    estado.ponerColores(previa);
  }
  const NIVELES = [['completo', 'Completas'], ['suave', 'Suaves'], ['no', 'Ninguna']] as const;
  const EXPLICA = { completo: 'Corriente en movimiento, chispas al acertar y cambios de ritmo.', suave: 'Solo transiciones entre pantallas y pasos.', no: 'Nada se mueve.' };
  const nivel = $derived(estado.movimiento?.valor ?? 'completo'), sistema = pideMenos();
  let prueba = $state(0);

  const soloColores = ({ principal, acento, bateria, fondo }: Eleccion): Eleccion => ({ principal, acento, bateria, fondo });
</script>

<div class="cabeza"><a class="fa-ico solo-movil" href="#/hoy" aria-label="Volver a Hoy"><Icono n="volver" /></a><h1 tabindex="-1">Apariencia</h1></div>

<div class="rejilla dos">
  <section class="fa-card col" aria-label="Vista previa">
    <div class="entre"><h2 style="font-size: 1.25rem">Así se ve</h2><span class="fa-tag" style="background: var(--acento); color: var(--sobre-acento)">Racha: 2 días</span></div>
    <div aria-hidden="true"><Bateria semana={muestra} /></div>
    <button type="button" class="fa-btn">Púlsame para probar</button>
    <p role="status" class="fila nota-color"><Icono n="bien" color="#0F766E" /><span>{notaColores(e)}</span></p>
  </section>

  <section class="fa-card col" style="gap: 12px">
    <h2 style="font-size: 1.25rem">Elige un tema</h2>
    <div role="group" aria-label="Temas" class="temas">
      {#each TEMAS as t (t.nombre)}
        {const activo = $derived(iguales(t, e))}
        <button type="button" class="fa-tema" aria-pressed={activo} onclick={() => cambiar(soloColores(t))}>
          <span class="muestra" aria-hidden="true" style:background={t.fondo}><span style:background={t.principal}></span><span style:background={t.acento}></span></span>
          <span class="fila" style="gap: 4px; white-space: nowrap">{#if activo}<Icono n="listo" chico />{/if}{t.nombre}</span>
        </button>
      {/each}
    </div>
  </section>

  <section class="fa-card col" style="gap: 6px">
    <h2 style="font-size: 1.25rem">O ponle tus colores</h2>
    {#each CAMPOS as [k, nombre] (k)}
      <label class="color"><span><b>{nombre}</b><br /><span class="fa-2 fa-num">{e[k] ?? 'Igual que los botones'}</span></span>
        <input type="color" class="fa-color" value={(e[k] ?? e.principal).toLowerCase()} oninput={(ev) => cambiar({ ...e, [k]: ev.currentTarget.value.toUpperCase() }, k)} onchange={() => (ultima = null)} /></label>
    {/each}
  </section>

  <section class="fa-card col" style="gap: 12px">
    <h2 style="font-size: 1.25rem">Animaciones</h2>
    <div class="fa-seg niveles" role="group" aria-label="Animaciones" style="position: relative">
      {#each NIVELES as [v, nombre] (v)}<button type="button" aria-pressed={nivel === v} onclick={() => { estado.ponerMovimiento(v); prueba++; }}>{nombre}</button>{/each}
      {#if prueba}{#key prueba}<Chispas />{/key}{/if}
    </div>
    <p role="status">{EXPLICA[nivel]}</p>
    {#if sistema}<p class="fa-2">Tu equipo pide menos movimiento, así que no verás animaciones aunque elijas otra opción.</p>{/if}
  </section>

  <div class="col">
    <div class="acciones"><button type="button" class="fa-btn2" aria-disabled={!atras.length} onclick={deshacer}>Deshacer</button><button type="button" class="fa-btn2" onclick={() => cambiar(ORIGINAL)}>Volver al original</button></div>
    <p class="fa-2">Se guarda automáticamente en este equipo y viaja en tu copia de progreso.</p>
    <p class="fa-2">Los colores de acierto, "casi" y peligro no cambian, para que siempre signifiquen lo mismo.</p>
  </div>
</div>

<style>
  .niveles { grid-template-columns: repeat(auto-fit, minmax(min(100%, 5.6em), 1fr)); }
  .temas { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, max(30%, 5.5rem)), 1fr)); gap: 8px; }
  .muestra { display: flex; align-items: center; justify-content: center; gap: 4px; width: 100%; height: 48px; border-radius: 14px; box-shadow: inset 0 0 0 1.5px rgba(0, 0, 0, .12); }
  .muestra span { width: 26px; height: 26px; border-radius: 50%; box-shadow: inset 0 -3px 5px rgba(0, 0, 0, .18), inset 0 2px 3px rgba(255, 255, 255, .4); }
  .color { display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 60px; line-height: 1.3; cursor: pointer; }
  .nota-color { align-items: flex-start; min-height: 4.5em; }
  .acciones { display: flex; flex-wrap: wrap; gap: 12px; }
  .acciones .fa-btn2 { flex: 1 1 auto; }
  .acciones [aria-disabled='true'] { opacity: .55; }
</style>

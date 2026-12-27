<script lang="ts">
  import { estado } from '../lib/estado.svelte.ts';
  import type { PiezaActual } from '../lib/kit.ts';
  import Icono from '../componentes/Icono.svelte';

  let busca = $state(''), filtro = $state<'todo' | 'tengo'>('todo');
  let nombre = $state(''), cantidad = $state(1), categoria = $state('Componentes básicos'), errorNombre = $state(''), agregada = $state('');
  let campoNombre: HTMLInputElement;

  const simple = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const categorias = $derived([...new Set(estado.piezas.map((p) => p.categoria))]);
  const visibles = $derived(estado.piezas.filter((p) => simple(p.nombre).includes(simple(busca.trim())) && (filtro === 'todo' || !!p.cantidad)));

  function sumar(p: PiezaActual, n: number) {
    const nueva = Math.min(999, Math.max(0, (p.cantidad ?? 0) + n));
    if (nueva !== p.cantidad) estado.cambiarPieza(p.id, { cantidad: nueva });
  }
  function agregar(ev: SubmitEvent) {
    ev.preventDefault();
    const n = nombre.trim();
    agregada = '';
    errorNombre = !n ? 'Escribe el nombre de la pieza.' : estado.piezas.some((p) => simple(p.nombre) === simple(n)) ? 'Ya está en tu lista. Búscala y cambia la cantidad.' : '';
    if (errorNombre) { campoNombre.focus(); return; }
    estado.agregarPieza(n, Math.min(999, Math.max(0, Math.round(Number(cantidad) || 0))), categoria);
    agregada = `Agregué «${n}» a tu kit.`;
    nombre = ''; cantidad = 1;
  }
  function borrar(p: PiezaActual) {
    estado.cambiarPieza(p.id, { borrada: true });
    estado.avisar(`Quité «${p.nombre}».`, { texto: 'Deshacer', hacer: () => estado.cambiarPieza(p.id, { borrada: false }) });
  }
</script>

<div class="cabeza"><a class="fa-ico" href="#/taller" aria-label="Volver a Taller"><Icono n="volver" /></a><h1 tabindex="-1">Mi kit</h1></div>
<p class="lectura">Marca los componentes que tienes y ajusta la cantidad cuando compres o gastes algo. Se guarda solo. Lo que dejes sin marcar te lo preguntará cada reto.</p>

<section class="fa-card col">
  <label for="buscar" style="font-weight: 800">Buscar una pieza</label>
  <input id="buscar" class="fa-campo corto" type="search" bind:value={busca} autocomplete="off" />
  <div class="fa-seg" role="group" aria-label="Qué mostrar">
    <button type="button" aria-pressed={filtro === 'todo'} onclick={() => (filtro = 'todo')}>Todo</button>
    <button type="button" aria-pressed={filtro === 'tengo'} onclick={() => (filtro = 'tengo')}>Lo que tengo</button>
  </div>
</section>

{#each categorias as c (c)}
  {const suyas = $derived(visibles.filter((p) => p.categoria === c))}
  {#if suyas.length}
    <section class="fa-card col" style="gap: 4px">
      <h2 style="font-size: 1.25rem">{c}</h2>
      <ul>
        {#each suyas as p (p.id)}
          <li>
            <div class="datos"><b>{p.nombre}</b>
              {#if p.etapa && !p.cantidad}<span class="fa-2">Hará falta en la etapa {p.etapa}</span>
              {:else if p.cantidad === 0}<span class="fa-2">No tienes</span>{/if}
              {#if p.nota}<span class="fa-2">{p.nota}</span>{/if}</div>
            <div class="cantidad" role="group" aria-label={`Cantidad de ${p.nombre}`}>
              {#if p.propia}<button type="button" class="fa-ico" aria-label={`Quitar ${p.nombre} de la lista`} onclick={() => borrar(p)}><Icono n="borrar" chico /></button>{/if}
              <button type="button" class="fa-ico" aria-label={p.cantidad === null ? `No tengo ${p.nombre}` : `Restar uno: ${p.nombre}`} aria-disabled={p.cantidad === 0} onclick={() => sumar(p, -1)}><Icono n="menos" chico /></button>
              <output class="fa-num">{p.cantidad ?? '–'}</output>
              <button type="button" class="fa-ico" aria-label={`Sumar uno: ${p.nombre}`} onclick={() => sumar(p, 1)}><Icono n="mas" chico /></button>
            </div>
          </li>
        {/each}
      </ul>
    </section>
  {/if}
{/each}
{#if !visibles.length}<p role="status">{busca ? `No encuentro «${busca}». Puedes agregarla aquí abajo.` : 'Todavía no has marcado componentes.'}</p>{/if}

<form class="fa-card col" onsubmit={agregar} novalidate>
  <h2 style="font-size: 1.25rem">Agregar una pieza</h2>
  <div class="campo"><label for="pieza">Nombre</label><input id="pieza" class="fa-campo corto" bind:this={campoNombre} bind:value={nombre} maxlength="80" autocomplete="off" aria-invalid={!!errorNombre} aria-describedby="error-pieza" />
    <p id="error-pieza" role="alert" class="error">{errorNombre}</p></div>
  <div class="par">
    <div class="campo"><label for="cuantas">Cantidad</label><input id="cuantas" class="fa-campo corto" type="number" inputmode="numeric" min="0" max="999" bind:value={cantidad} /></div>
    <div class="campo"><label for="tipo">Tipo</label><select id="tipo" class="fa-campo corto" bind:value={categoria}>{#each categorias as c (c)}<option>{c}</option>{/each}</select></div>
  </div>
  <button class="fa-btn2">Agregar a mi kit</button>
  <p role="status" class="agregada">{agregada}</p>
</form>

<style>
  ul { padding: 0; list-style: none; }
  li { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; padding: 12px 0; border-top: 1.5px solid var(--linea); }
  li:first-child { border-top: 0; }
  .datos { flex: 1 1 9rem; display: flex; flex-direction: column; min-width: 0; line-height: 1.35; gap: 2px; }
  .cantidad { display: flex; align-items: center; gap: 8px; flex: none; margin-left: auto; }
  .cantidad [aria-disabled='true'] { opacity: .4; }
  output { min-width: 2ch; text-align: center; font-weight: 800; font-size: 1.125rem; }
  .corto { min-height: 52px; }
  .campo { display: flex; flex-direction: column; gap: 6px; font-weight: 800; min-width: 0; }
  .campo .fa-campo { font-weight: 600; }
  .error { color: var(--casi); min-height: 1.5em; }
  .agregada { color: var(--ok); font-weight: 700; }
  .agregada:empty { display: none; }
  .par { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 2fr); gap: 12px; }
</style>

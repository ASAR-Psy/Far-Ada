<script lang="ts">
  import { copiarTexto } from '../lib/archivos.ts';
  import { estado } from '../lib/estado.svelte.ts';
  import { leccionPorId } from '../lib/contenido.ts';
  import { materialesDe } from '../lib/kit.ts';
  import { conclusionLuz, leerLed, leerLuz, umbrales } from '../lib/medicion.ts';
  import { escribir } from '../lib/numeros.ts';
  import { formato } from '../lib/texto.ts';
  import type { Reto } from '../lib/tipos.ts';
  import Chispas from '../componentes/Chispas.svelte';
  import Diagrama from '../componentes/Diagrama.svelte';
  import Duda from '../componentes/Duda.svelte';
  import Fuentes from '../componentes/Fuentes.svelte';
  import Icono from '../componentes/Icono.svelte';
  let { reto }: { reto: Reto } = $props();

  const materiales = $derived(materialesDe(reto, estado.piezas));
  const dudosos = $derived(materiales.filter((m) => m.estado === 'confirmar'));
  const hecho = $derived(estado.retosHechos.has(reto.id));
  const previa = $derived(leccionPorId(reto.leccionPrevia));
  // svelte-ignore state_referenced_locally
  // svelte-ignore state_referenced_locally
  const m = reto.medicion;
  // svelte-ignore state_referenced_locally
  let filas = $state(m?.tipo === 'led' ? m.resistencias.map((r) => ({ ohmios: escribir(r), voltios: '' })) : (m?.tipo === 'luz' ? m.condiciones : []).map(() => ({ ohmios: '', voltios: '' })));
  // svelte-ignore state_referenced_locally
  let fija = $state(m?.tipo === 'luz' ? escribir(m.fija) : '');
  const lecturas = $derived(filas.map((f) => (m?.tipo === 'luz' ? leerLuz(m, fija, f.voltios) : m?.tipo === 'led' ? leerLed(m, f.ohmios, f.voltios) : {})));

  let tapado = $state(''), conLuz = $state('');
  const u = $derived(umbrales(tapado, conLuz));
  let copiado = $state(-1);
  async function copiar(texto: string, i: number) {
    if (await copiarTexto(texto)) copiado = i; else estado.avisar('No pude copiarlo. Mantén presionado el código para seleccionarlo.');
  }

  let celebra = $state(0);
  function terminar() {
    celebra++;
    estado.terminarReto(reto.id, lecturas.flatMap((l) => (l.ohmios !== undefined && l.voltios !== undefined ? [{ ohmios: l.ohmios, voltios: l.voltios }] : [])));
    estado.avisar('Reto completado. También cuenta como día practicado.');
  }
</script>

<div class="cabeza" style="align-items: flex-start"><a class="fa-ico" href="#/taller" aria-label="Volver a Taller"><Icono n="volver" /></a><h1 tabindex="-1">{reto.titulo}</h1></div>
<div class="fila" style="flex-wrap: wrap; gap: 8px"><span class="fa-tag">{reto.minutos}&nbsp;min</span><span class="fa-tag">{reto.placa}</span>{#if hecho}<span class="fa-tag hecho"><Icono n="listo" chico />Hecho</span>{/if}</div>
<p class="lectura">{reto.objetivo}</p>
{#if previa && !estado.hechas.has(previa.id)}<p class="fila" style="align-items: flex-start"><Icono n="idea" color="var(--enlace)" /><span>Te será más fácil después de la lección «{previa.titulo}».</span></p>{/if}

<section class="fa-card col" aria-labelledby="riesgo">
  <h2 id="riesgo" class="fila"><Icono n="escudo" />{reto.riesgo.nivel}</h2>
  <p>{@html formato(reto.riesgo.motivo)} Aun así:</p>
  <ul class="puntos">{#each reto.riesgo.acciones as a (a)}<li>{@html formato(a)}</li>{/each}</ul>
</section>

<section class="fa-card col">
  <h2>Materiales</h2>
  <ul class="materiales">
    {#each materiales as m (m.kit)}
      <li>
        <Icono n={m.estado === 'tengo' ? 'bien' : m.estado === 'falta' ? 'falta' : 'duda'} color={m.estado === 'tengo' ? '#0F766E' : m.estado === 'falta' ? 'var(--casi)' : 'var(--enlace)'} />
        <span class="nombre"><b>{@html formato(m.nombre)}: {m.cantidad}</b>{#if m.nota}<br /><span class="fa-2">{m.nota}</span>{/if}<br />
          <span class="fa-2">{m.estado === 'tengo' ? 'En tu kit' : m.estado === 'falta' ? (m.tienes ? `Tienes ${m.tienes}` : 'Te falta') : '¿La tienes?'}</span></span>
        {#if m.estado === 'confirmar'}
          <span class="fila" style="gap: 8px"><button type="button" class="fa-btn2 corto" aria-label={`Sí tengo ${m.nombre}`} onclick={() => estado.cambiarPieza(m.kit, { cantidad: m.cantidad })}>Sí</button>
            <button type="button" class="fa-btn2 corto" aria-label={`No tengo ${m.nombre}`} onclick={() => estado.cambiarPieza(m.kit, { cantidad: 0 })}>No</button></span>
        {/if}
      </li>
    {/each}
  </ul>
  {#if dudosos.length > 1}<button type="button" class="fa-btn2" onclick={() => { for (const m of dudosos) estado.cambiarPieza(m.kit, { cantidad: m.cantidad }); }}>{dudosos.length === materiales.length ? 'Tengo todo' : 'Tengo todo lo que falta por marcar'}</button>{/if}
  {#if reto.alternativa && materiales.some((m) => m.estado !== 'tengo')}<p>{@html formato(reto.alternativa)}</p>{/if}
  <p><a class="enlace" href="#/taller/kit">Abrir mi kit</a></p>
</section>

<section class="fa-card col">
  <h2>Montaje</h2>
  <ol class="pasos">
    {#each reto.pasos as p, i (i)}
      <li><span class="numero fa-num" aria-hidden="true">{i + 1}</span><div class="col" style="gap: 6px"><h3>{p.titulo}</h3><p class="lectura">{@html formato(p.texto)}</p>
        {#if p.diagrama}<div class="fa-panel" style="padding: 12px"><Diagrama d={p.diagrama} vivo /></div>{/if}
        {#if p.codigo}<pre class="codigo">{p.codigo}</pre><button type="button" class="fa-btn2" onclick={() => copiar(p.codigo!, i)}><Icono n={copiado === i ? 'bien' : 'copiar'} chico />{copiado === i ? 'Programa copiado' : 'Copiar programa'}</button>{/if}</div></li>
    {/each}
  </ol>
</section>

{#if reto.medicion}
  <section class="fa-card col">
    <h2>Tus mediciones</h2>
    <p class="lectura">{@html formato(reto.medicion.instruccion)}</p>
    {#if m?.tipo === 'umbral'}
      <div class="par">
        <label>Lectura tapado<input class="fa-campo fa-num corto" type="text" inputmode="numeric" autocomplete="off" bind:value={tapado} /></label>
        <label>Lectura con luz<input class="fa-campo fa-num corto" type="text" inputmode="numeric" autocomplete="off" bind:value={conLuz} /></label>
      </div>
      <p role="status">{#if u.bajo !== undefined}<code>ENCENDER = {u.bajo}</code> y <code>APAGAR = {u.alto}</code>. {/if}{u.nota}</p>
    {/if}
    {#if m?.tipo === 'luz'}<label class="fija">Resistencia fija, en ohmios (Ω)<input class="fa-campo fa-num corto" type="text" inputmode="decimal" autocomplete="off" bind:value={fija} /></label>{/if}
    {#each filas as f, i (i)}
      {const l = $derived(lecturas[i])}
      <fieldset>
        <legend>{m?.tipo === 'luz' ? m.condiciones[i] : `Resistencia ${i + 1}`}</legend>
        <div class="par">
          {#if m?.tipo === 'led'}<label>Ohmios (Ω)<input class="fa-campo fa-num corto" type="text" inputmode="decimal" autocomplete="off" bind:value={f.ohmios} /></label>{/if}
          <label>Voltaje medido (V)<input class="fa-campo fa-num corto" type="text" inputmode="decimal" autocomplete="off" bind:value={f.voltios} /></label>
        </div>
        <p class="fa-num" aria-live="polite">{#if l.calculado}Calculado: <b>{l.calculado}</b>.{/if}
          {#if l.medido}{m?.tipo === 'luz' ? 'Tu LDR' : 'Medido'}: <b>{l.medido}</b>.{/if} {l.nota ?? ''}</p>
      </fieldset>
    {/each}
    {#if m?.tipo === 'luz'}<p role="status" class="lectura"><b>{conclusionLuz(lecturas)}</b></p>{/if}
  </section>
{/if}

<section class="fa-card col">
  <h2>Si algo no sale</h2>
  <dl>{#each reto.ayuda as a (a.sintoma)}<dt>{a.sintoma}</dt><dd>{@html formato(a.causa)}</dd>{/each}</dl>
  <Duda consulta={() => ({ leccion: `Reto físico: ${reto.titulo}`, pagina: reto.placa, datos: {}, respuesta: null })} />
</section>

<Fuentes fuentes={reto.fuentes} />
<div style="position: relative">{#if celebra}{#key celebra}<Chispas n={18} radio={104} />{/key}{/if}
  <button type="button" class="fa-btn" style="width: 100%" onclick={terminar}>{hecho ? 'Marcar como repetido hoy' : 'Marcar como hecho'}</button></div>

<style>
  .hecho { background: var(--ok-suave); color: var(--ok); }
  .puntos { padding-left: 1.2em; display: flex; flex-direction: column; gap: 6px; }
  .materiales, .pasos { padding: 0; list-style: none; }
  .materiales li { display: flex; align-items: center; gap: 12px; padding: 10px 0; border-top: 1.5px solid var(--linea); line-height: 1.35; }
  .materiales li:first-child { border-top: 0; }
  .nombre { flex: 1; min-width: 0; }
  .fa-btn2.corto { min-height: 44px; min-width: 52px; padding: 8px 12px; }
  .pasos { display: flex; flex-direction: column; gap: 18px; }
  .pasos li { display: grid; grid-template-columns: 32px minmax(0, 1fr); gap: 12px; }
  .pasos .codigo { font-size: .8rem; }
  @media (max-width: 600px) { .pasos li > .col > :is(.codigo, .fa-btn2) { margin-left: -44px; } }
  .numero { display: grid; place-items: center; width: 32px; height: 32px; border-radius: 50%; background: var(--suave); color: var(--enlace); font-weight: 800; }
  fieldset { margin: 0; padding: 14px 0 0; border: 0; border-top: 1.5px solid var(--linea); display: flex; flex-direction: column; gap: 8px; min-width: 0; }
  legend { float: left; width: 100%; font-weight: 800; }
  .par { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; align-items: end; clear: both; }
  .fija { font-weight: 700; display: flex; flex-direction: column; gap: 6px; max-width: 280px; }
  .par label { font-weight: 700; display: flex; flex-direction: column; gap: 6px; }
  input.corto { min-height: 52px; font-weight: 800; }
  dl { margin: 0; display: flex; flex-direction: column; gap: 4px; }
  dt { font-weight: 800; }
  dd { margin: 0 0 10px; }
</style>

<script lang="ts">
  import { estado } from '../lib/estado.svelte.ts';
  import { retos } from '../lib/contenido.ts';
  import { materialesDe } from '../lib/kit.ts';
  import Icono from '../componentes/Icono.svelte';
  const tengo = $derived(estado.piezas.filter((p) => (p.cantidad ?? 0) > 0).length);
</script>

<h1 tabindex="-1">Taller</h1>
<p class="lectura">Lo que se aprende con las manos. Va a tu ritmo y también carga tu día.</p>

<div class="rejilla dos">
  {#each retos as r (r.id)}
    {const m = $derived(materialesDe(r, estado.piezas))}
    {const faltan = $derived(m.filter((x) => x.estado === 'falta').length)}
    {const confirmar = $derived(m.filter((x) => x.estado === 'confirmar').length)}
    <section class="fa-card col">
      <p class="nota">Reto de la etapa {r.etapa} · {r.minutos}&nbsp;min</p>
      <h2>{r.titulo}</h2>
      <p>{r.objetivo}</p>
      <p class="fila" style="align-items: flex-start"><Icono n={faltan ? 'falta' : confirmar ? 'duda' : 'bien'} color={faltan ? 'var(--casi)' : confirmar ? 'var(--enlace)' : '#0F766E'} />
        <span>{faltan ? `Te ${faltan === 1 ? 'falta 1 pieza' : `faltan ${faltan} piezas`}.` : confirmar === m.length ? `Usa ${m.length} componentes. Ábrelo y marca los que tienes.` : confirmar ? `Te ${confirmar === 1 ? 'queda 1 pieza' : `quedan ${confirmar} piezas`} por confirmar.` : 'Tienes todo lo necesario.'}</span></p>
      <a class="fa-btn" style="margin-top: auto" href={`#/taller/reto/${r.id}`}>{estado.retosHechos.has(r.id) ? 'Volver a verlo' : 'Ver el reto'}</a>
    </section>
  {/each}
  <section class="fa-card col">
    <p class="nota">Tus componentes</p>
    <h2>Mi kit</h2>
    <p>{tengo ? `Tienes ${tengo} ${tengo === 1 ? 'componente registrado' : 'componentes registrados'}. Cuando compres algo, súmalo aquí y los retos lo tendrán en cuenta.` : 'Marca los componentes que tienes y cada reto te dirá si te falta algo.'}</p>
    <a class="fa-btn2" style="margin-top: auto" href="#/taller/kit"><Icono n="caja" chico />Abrir mi kit</a>
  </section>
</div>

<script lang="ts">
  import { estado } from '../lib/estado.svelte.ts';
  import { etapas, lecciones, retos } from '../lib/contenido.ts';
  import Icono from '../componentes/Icono.svelte';
  const actual = $derived((estado.siguiente ?? lecciones.at(-1)!).etapa);
  function abrir(id: string) { estado.empezar(id); if (estado.sesion) location.hash = '#/sesion'; }
</script>

<h1 tabindex="-1">Ruta</h1>
<p class="lectura">Seis etapas, de tu primer circuito a medir una señal de tu cuerpo. El software va intercalado.</p>

<ol class="etapas">
  {#each etapas as e (e.numero)}
    {const suyas = $derived(lecciones.filter((l) => l.etapa === e.numero))}
    <li>
      <span class={['fa-nodo', { on: e.numero === actual }]} aria-hidden="true"></span>
      <section class="fa-card col">
        <div><p class="nota">Etapa {e.numero}{suyas.length ? '' : ' · Próximamente'}</p><h2>{e.titulo}</h2></div>
        <p>{e.resumen}</p>
        <p><b>Software:</b> {e.software}</p>
        {#each suyas as l (l.id)}
          {const hecha = $derived(estado.hechas.has(l.id))}
          <button type="button" class="leccion" onclick={() => abrir(l.id)}>
            <Icono n={hecha ? 'bien' : 'adelante'} color={hecha ? '#0F766E' : 'var(--enlace)'} />
            <span><b>{l.orden}. {l.titulo}</b><br /><span class="fa-2">{hecha ? 'Completada. Toca para repetirla' : estado.sesion?.leccion === l.id ? 'En curso' : `${l.minutos.leccion + l.minutos.ejercicios} min`}</span></span>
          </button>
        {/each}
        {#each retos.filter((r) => r.etapa === e.numero) as r (r.id)}
          {const hecho = $derived(estado.retosHechos.has(r.id))}
          <a class="leccion" href={`#/taller/reto/${r.id}`}><Icono n={hecho ? 'bien' : 'taller'} color={hecho ? '#0F766E' : 'var(--enlace)'} /><span><b>Reto: {r.titulo}</b><br /><span class="fa-2">{hecho ? 'Hecho' : `${r.minutos} min con tu kit`}</span></span></a>
        {/each}
      </section>
    </li>
  {/each}
</ol>

<style>
  .etapas { position: relative; display: flex; flex-direction: column; gap: 16px; padding: 0; list-style: none; max-width: 760px; }
  .etapas::before { content: ''; position: absolute; left: 8px; top: 30px; bottom: 60px; width: 4px; background: var(--pista); }
  .etapas li { display: grid; grid-template-columns: 20px minmax(0, 1fr); gap: 14px; }
  .etapas .fa-nodo { margin-top: 24px; }
  .leccion { display: flex; align-items: center; gap: 12px; min-height: 64px; padding: 10px 14px; border: 2px solid var(--linea); border-radius: 18px; background: var(--tarjeta); color: var(--texto); text-align: left; text-decoration: none; line-height: 1.35; transition: transform .12s ease-out, background-color .2s; }
  .leccion:hover { background: var(--realce); }
  .leccion:active { transform: translateY(2px); }
</style>

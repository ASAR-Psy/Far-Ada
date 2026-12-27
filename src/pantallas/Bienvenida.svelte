<script lang="ts">
  import { estado } from '../lib/estado.svelte.ts';
  import { esIOS, instalada } from '../lib/archivos.ts';
  import Icono from '../componentes/Icono.svelte';
  import Logo from '../componentes/Logo.svelte';
  const falta = esIOS() && !instalada();
  function empezar() { estado.terminarBienvenida(); location.hash = '#/hoy'; }
</script>

<main>
  <div class="centro"><Logo lado={104} /><h1 tabindex="-1">Far-Ada</h1>
    <p class="origen">Lleva los nombres de Michael Faraday, que descubrió cómo generar electricidad con un imán, y de Ada Lovelace, autora del que suele considerarse el primer programa de computador.</p></div>
  <section class="fa-card col">
    <p class="punto"><Icono n="hoy" color="var(--enlace)" /><span><b>De 15 a 20 minutos al día:</b> repaso, una idea nueva y ejercicios.</span></p>
    <p class="punto"><Icono n="bateria" color="var(--enlace)" /><span><b>Cinco días por semana</b> mantienen tu racha. Los otros dos puedes descansar.</span></p>
    <p class="punto"><Icono n="taller" color="var(--enlace)" /><span><b>Un reto por semana</b> con las piezas que ya tienes.</span></p>
    <p class="punto"><Icono n="escudo" color="var(--enlace)" /><span><b>Tu progreso se queda en tu equipo.</b> Sin cuentas y sin conexión.</span></p>
  </section>
  {#if falta}
    <section class="fa-card col"><h2>Primero, instálala en tu iPhone</h2>
      <p>En Safari, toca Compartir y luego «Agregar a inicio». Empieza desde ese ícono: la app instalada no comparte el progreso con Safari.</p></section>
  {/if}
  <button type="button" class="fa-btn" onclick={empezar}>{estado.bienvenida ? 'Volver a Hoy' : falta ? 'Empezar aquí de todos modos' : 'Empezar'}</button>
</main>

<style>
  main { max-width: 520px; min-height: 100dvh; margin: 0 auto; display: flex; flex-direction: column; justify-content: center; gap: 20px; padding: calc(28px + env(safe-area-inset-top)) 20px max(28px, env(safe-area-inset-bottom)); }
  .centro { display: flex; flex-direction: column; align-items: center; gap: 12px; text-align: center; }
  h1 { font-size: 2.5rem; }
  .origen { font-size: 1.125rem; text-wrap: pretty; }
  .punto { display: flex; gap: 12px; }
</style>

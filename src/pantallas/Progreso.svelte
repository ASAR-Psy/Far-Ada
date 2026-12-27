<script lang="ts">
  import { estado } from '../lib/estado.svelte.ts';
  import { lecciones } from '../lib/contenido.ts';
  import { entregar, instalada } from '../lib/archivos.ts';
  import { claveDia, META, mensajeSemana, plural } from '../lib/racha.ts';
  import { proximo } from '../lib/repaso.ts';
  import { crearRecordatorio } from '../lib/recordatorio.ts';
  import Bateria from '../componentes/Bateria.svelte';
  import Icono from '../componentes/Icono.svelte';

  let archivo: HTMLInputElement, hora = $state('19:00'), resultado = $state(''), fallo = $state(''), protegido = $state<boolean | null>(null);
  navigator.storage?.persisted?.().then((x) => (protegido = x), () => {});

  const respuestas = $derived(estado.eventos.filter((e) => e.tipo === 'respuesta'));
  const primero = $derived(respuestas.length ? Math.round((respuestas.filter((e) => e.bien).length / respuestas.length) * 100) : null);
  const sigue = $derived(proximo(estado.cartas, estado.ahora));
  const fecha = (n: number) => new Intl.DateTimeFormat('es', { day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' }).format(n);

  async function exportar() {
    resultado = fallo = '';
    if (await entregar(`far-ada-copia-${claveDia(new Date())}.json`, estado.textoCopia(), 'application/json')) { estado.copiaHecha(); resultado = 'Copia creada. Pásala a tu otro equipo por AirDrop, iCloud, Drive o USB, e impórtala allí.'; }
  }
  async function importar() {
    const f = archivo.files?.[0];
    if (!f) return;
    resultado = fallo = '';
    try {
      if (f.size > 20_000_000) throw new Error('Ese archivo es demasiado grande para ser una copia de Far-Ada.');
      resultado = await estado.importar(await f.text());
    } catch (e) { fallo = e instanceof Error ? e.message : 'No pude leer ese archivo.'; }
    archivo.value = '';
  }
  async function recordar() {
    if (await entregar('far-ada-recordatorio.ics', crearRecordatorio(hora || '19:00'), 'text/calendar')) estado.avisar('Abre el archivo para agregarlo a tu calendario.');
  }
</script>

<h1 tabindex="-1">Progreso</h1>

<div class="rejilla dos">
  <section class="fa-card col">
    <div class="entre"><h2>Racha: {plural(estado.semana.racha, 'día', 'días')}</h2><b>{estado.semana.dias.length} de {estado.semana.meta}</b></div>
    <Bateria semana={estado.semana} />
    <p>{mensajeSemana(estado.semana)}</p>
    <p class="fa-2">La racha suma tus días mientras cumplas {META} por semana. Los otros dos son para descansar.</p>
  </section>

  <section class="fa-card col">
    <h2>Lo que llevas</h2>
    <dl class="fa-num">
      <div><dt>Días practicados</dt><dd>{estado.semana.total}</dd></div>
      <div><dt>Lecciones completadas</dt><dd>{estado.hechas.size} de {lecciones.length}</dd></div>
      <div><dt>Retos físicos</dt><dd>{estado.retosHechos.size}</dd></div>
      <div><dt>Aciertos al primer intento</dt><dd>{primero === null ? 'Aún sin datos' : `${primero}\u00a0%`}</dd></div>
      <div><dt>Próximo repaso</dt><dd>{estado.porRepasar.length ? `Hoy, ${plural(estado.porRepasar.length, 'ejercicio', 'ejercicios')}` : sigue ? (sigue.dias === 1 ? 'Mañana' : `En ${sigue.dias} días`) : 'Tras tu primera lección'}</dd></div>
    </dl>
  </section>

  <section class="fa-card col" id="copias">
    <h2>Copias de tu progreso</h2>
    <p>Tu avance vive solo en este equipo. Para llevarlo a otro, exporta aquí e importa allá: se combinan los dos, sin borrar nada.</p>
    <p class="fa-2">{estado.ultimaCopia ? `Última copia: ${fecha(estado.ultimaCopia)}.` : 'Todavía no has hecho ninguna copia.'}</p>
    <button type="button" class="fa-btn" onclick={exportar}><Icono n="exportar" />Exportar copia</button>
    <button type="button" class="fa-btn2" onclick={() => archivo.click()}><Icono n="importar" chico />Importar copia</button>
    <input bind:this={archivo} type="file" accept=".json,application/json" hidden onchange={importar} />
    <p role="status" class="ok">{resultado}</p>
    <p role="alert" class="fallo">{fallo}</p>
  </section>

  <section class="fa-card col">
    <h2>Recordatorio diario</h2>
    <p>Crea un evento que se repite cada día en tu calendario. Puedes borrarlo ahí cuando quieras.</p>
    <label for="hora" style="font-weight: 800">Hora</label>
    <input id="hora" class="fa-campo" style="min-height: 52px" type="time" bind:value={hora} />
    <button type="button" class="fa-btn2" onclick={recordar}><Icono n="calendario" chico />Crear recordatorio</button>
  </section>
</div>

<section class="col" style="gap: 6px">
  <p class="fa-2">{instalada() ? 'La app está instalada en este equipo.' : 'Estás usando la app en el navegador. Instálala para abrirla con su ícono.'}
    {protegido === null ? '' : protegido ? 'El navegador protege tus datos de la limpieza automática.' : 'El navegador podría limpiar los datos si dejas de usarla: haz una copia de vez en cuando.'}</p>
  <p><a class="enlace" href="#/bienvenida">Por qué se llama Far-Ada</a></p>
</section>

<style>
  dl { margin: 0; }
  dl div { display: flex; justify-content: space-between; gap: 12px; padding: 10px 0; border-top: 1.5px solid var(--linea); }
  dl div:first-child { border-top: 0; }
  dd { margin: 0; font-weight: 800; text-align: right; }
  .ok:empty, .fallo:empty { display: none; }
  .ok { color: var(--ok); font-weight: 700; }
  .fallo { color: var(--casi); font-weight: 700; }
</style>

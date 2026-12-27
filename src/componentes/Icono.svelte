<script lang="ts" module>
  const TRAZOS = {
    hoy: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    ruta: '<circle cx="6" cy="19" r="3"/><circle cx="18" cy="5" r="3"/><path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15"/>',
    taller: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.8-3.8a6 6 0 0 1-7.9 7.9l-6.9 6.9a2.1 2.1 0 0 1-3-3l6.9-6.9a6 6 0 0 1 7.9-7.9z"/>',
    progreso: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    paleta: '<path d="M12 2a10 10 0 1 0 0 20c.9 0 1.6-.7 1.6-1.7 0-.4-.2-.8-.4-1.1-.3-.3-.4-.7-.4-1.1a1.6 1.6 0 0 1 1.6-1.7h2a5.6 5.6 0 0 0 5.6-5.5C22 6 17.5 2 12 2z"/><path d="M13.5 6.5h.01M17.5 10.5h.01M8.5 7.5h.01M6.5 12.5h.01" stroke-width="3"/>',
    bateria: '<rect x="2" y="7" width="16" height="10" rx="2.5"/><path d="M22 11v2M6 11v2M10 11v2"/>',
    cerrar: '<path d="M18 6 6 18M6 6l12 12"/>',
    volver: '<path d="M19 12H5M12 19l-7-7 7-7"/>',
    subir: '<path d="M12 19V5M5 12l7-7 7 7"/>',
    bajar: '<path d="M12 5v14M19 12l-7 7-7-7"/>',
    mover: '<path d="M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01" stroke-width="3"/>',
    listo: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    bien: '<circle cx="12" cy="12" r="10"/><path d="m8 12 3 3 5-6"/>',
    reintentar: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
    reloj: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/>',
    idea: '<path d="M9 18h6M10 22h4M15.1 14c.2-1 .7-1.7 1.4-2.5A6 6 0 1 0 6 8c0 1.3.5 2.6 1.5 3.5.7.8 1.2 1.5 1.4 2.5"/>',
    diana: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.5"/><path d="M12 12h.01"/>',
    escudo: '<path d="M12 3 4 6v6c0 4.5 3.4 7.7 8 9 4.6-1.3 8-4.5 8-9V6z"/><path d="m9 12 2 2 4-4"/>',
    alerta: '<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17h.01"/>',
    falta: '<circle cx="12" cy="12" r="10"/><path d="M8 12h8"/>',
    duda: '<circle cx="12" cy="12" r="10"/><path d="M9.2 9a3 3 0 0 1 5.8 1c0 2-3 2.6-3 4M12 17h.01"/>',
    mas: '<path d="M12 5v14M5 12h14"/>',
    menos: '<path d="M5 12h14"/>',
    borrar: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v5M14 11v5"/>',
    adelante: '<path d="m9 18 6-6-6-6"/>',
    copiar: '<rect x="9" y="9" width="12" height="12" rx="3"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/>',
    caja: '<path d="M21 8 12 3 3 8v8l9 5 9-5zM3 8l9 5 9-5M12 13v8"/>',
    exportar: '<path d="M12 15V3M7 8l5-5 5 5M4 15v5h16v-5"/>',
    importar: '<path d="M12 3v12M7 10l5 5 5-5M4 15v5h16v-5"/>',
    calendario: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>'
  };
  export type NombreIcono = keyof typeof TRAZOS;
</script>

<script lang="ts">
  let { n, chico = false, color }: { n: NombreIcono; chico?: boolean; color?: string } = $props();
</script>

<svg class={['i', { s: chico }]} viewBox="0 0 24 24" aria-hidden="true" style:color>{@html TRAZOS[n]}</svg>

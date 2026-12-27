<script lang="ts">
  let { alt, vivo, vueltas }: { alt: string; vivo: boolean; vueltas: string } = $props();
</script>

<svg viewBox="0 0 318 176" width="100%" role="img" aria-label={alt}>
  <g fill="none" stroke="var(--texto)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
    <rect x="2" y="22" width="84" height="54" rx="14" fill="var(--tarjeta)" /><rect x="232" y="22" width="84" height="54" rx="14" fill="var(--tarjeta)" />
    <rect x="112" y="14" width="94" height="70" rx="16" fill="var(--pista)" />
    <rect x="50" y="116" width="100" height="54" rx="14" fill="var(--tarjeta)" /><rect x="168" y="116" width="100" height="54" rx="14" fill="var(--tarjeta)" />
    <path d="M86 49h24m-7-6 7 6-7 6M206 49h24m-7-6 7 6-7 6M136 86l-18 28M182 86l18 28" />
  </g>
  {#if vivo}<path class="flujo" d="M86 49H112M206 49H232" stroke="var(--acento)" stroke-width="7" style:--paso=".4s" style:--vueltas={vueltas} />{/if}
  <g font-weight="800" font-size="15" fill="var(--texto)" text-anchor="middle">
    <text x="44" y="46">Entrada</text><text x="274" y="46">Salida</text><text x="159" y="54">Procesador</text><text x="100" y="140">Flash</text><text x="218" y="140">RAM</text>
    <g font-size="13" font-weight="700" fill="var(--texto-2)"><text x="44" y="64">un botón</text><text x="274" y="64">un LED</text><text x="100" y="158">el programa</text><text x="218" y="158">las variables</text></g>
  </g>
</svg>

const tactil = () => matchMedia('(pointer: coarse)').matches;
export const esIOS = () => /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
export const instalada = () => matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true;

/** Entrega un archivo: hoja de compartir en el móvil, descarga en el computador. false = canceló. */
export async function entregar(nombre: string, texto: string, tipo: string): Promise<boolean> {
  const archivo = new File([texto], nombre, { type: tipo });
  if (tactil() && navigator.canShare?.({ files: [archivo] })) {
    try { await navigator.share({ files: [archivo] }); return true; }
    catch (e) { if ((e as DOMException).name === 'AbortError') return false; }
  }
  const url = URL.createObjectURL(archivo);
  const a = Object.assign(document.createElement('a'), { href: url, download: nombre });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
  return true;
}

export async function copiarTexto(texto: string): Promise<boolean> {
  try { await navigator.clipboard.writeText(texto); return true; } catch { return false; }
}

/**
 * Reduce y comprime la foto en el navegador antes de subirla (más rápido para
 * el dueño, más liviano para el visitante y menos espacio usado).
 * Si el navegador no puede leer el formato (ej. HEIC en Chrome), sube el original.
 */
export async function compressImage(file: File, maxSide: number): Promise<{ blob: Blob; width?: number; height?: number }> {
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
    const w = Math.round(bitmap.width * scale);
    const h = Math.round(bitmap.height * scale);
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    canvas.getContext('2d')!.drawImage(bitmap, 0, 0, w, h);
    bitmap.close?.();
    const keepPng = file.type === 'image/png' && maxSide <= 600; // logos con transparencia
    const type = keepPng ? 'image/png' : 'image/webp';
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, type, 0.84));
    if (!blob) return { blob: file };
    return { blob, width: w, height: h };
  } catch {
    return { blob: file };
  }
}

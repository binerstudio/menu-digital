/**
 * Fotos de las páginas web: se comprimen (WebP, tamaño máximo) antes de subir y se guardan
 * en la carpeta del negocio, subcarpeta "site/", del mismo bucket y con las mismas reglas
 * que las fotos de los menús (solo el dueño puede subir o borrar en su carpeta).
 * Al publicar se borran de verdad las fotos de la página que ya no se usan
 * (las del menú están en otra subcarpeta y nunca se tocan).
 */
import { config } from '@/config/env';
import { PUBLIC_CONFIG } from '@/config/public';
import { compressImage } from '@/lib/compressImage';
import { newId } from '@/lib/id';
import { services } from '@/services';
import { getAccessToken, publicObjectUrl, storageRemove, storageUpload } from '@/services/supabase/client';
import { MAX_UPLOAD_BYTES } from '@/services/storage/ImageStorage';
import type { SiteContent, SiteImage } from '../types';

export const IMAGE_ERRORS = { notImage: 'El archivo no es una imagen.', tooBig: 'La imagen supera los 8 MB.', failed: 'No se pudo subir la imagen.' };

export async function uploadSiteImage(file: File, businessId: string, maxSide = 2000): Promise<SiteImage> {
  if (file.type && !file.type.startsWith('image/')) throw new Error(IMAGE_ERRORS.notImage);
  if (file.size > MAX_UPLOAD_BYTES) throw new Error(IMAGE_ERRORS.tooBig);
  const alt = file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').trim();
  if (config.storageProvider !== 'supabase') {
    const a = await services.images.upload(file, { businessId, kind: 'product' });
    return { src: a.url, alt };
  }
  const { blob } = await compressImage(file, maxSide);
  const ext = blob.type === 'image/webp' ? 'webp' : blob.type === 'image/png' ? 'png' : 'jpg';
  const path = `${businessId}/site/${newId('img')}.${ext}`;
  await storageUpload(PUBLIC_CONFIG.imagesBucket, path, blob);
  return { src: publicObjectUrl(PUBLIC_CONFIG.imagesBucket, path), alt, storageKey: path };
}

/** Borra de Storage las fotos de la página que no usa ninguna versión guardada. Devuelve cuántas borró. */
export async function cleanupSiteImages(businessId: string, keep: (SiteContent | null)[]): Promise<number> {
  if (config.storageProvider !== 'supabase') return 0;
  const token = await getAccessToken();
  if (!token) return 0;
  const prefix = `${businessId}/site/`;
  const res = await fetch(`${PUBLIC_CONFIG.supabaseUrl}/storage/v1/object/list/${PUBLIC_CONFIG.imagesBucket}`, {
    method: 'POST',
    headers: { apikey: PUBLIC_CONFIG.supabaseKey, authorization: `Bearer ${token}`, 'content-type': 'application/json' },
    body: JSON.stringify({ prefix, limit: 1000, offset: 0 }),
  });
  if (!res.ok) return 0;
  const files = (await res.json()) as { name: string; id: string | null }[];
  const used = keep.filter(Boolean).map((c) => JSON.stringify(c)).join('\n');
  const orphans = files.filter((f) => f.id && !used.includes(`${prefix}${f.name}`)).map((f) => `${prefix}${f.name}`);
  if (orphans.length) await storageRemove(PUBLIC_CONFIG.imagesBucket, orphans);
  return orphans.length;
}

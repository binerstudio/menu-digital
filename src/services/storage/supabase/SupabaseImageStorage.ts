import type { ImageAsset } from '@/domain/types';
import type { ImageKind, ImageStorage } from '../ImageStorage';
import { PUBLIC_CONFIG } from '@/config/public';
import { publicObjectUrl, storageUpload } from '@/services/supabase/client';
import { newId } from '@/lib/id';
import { compressImage } from '@/lib/compressImage';

/**
 * Fotos y logos en Supabase Storage (bucket público "menu-images").
 * Ruta: <businessId>/<kind>/<id>.<ext>. Solo el dueño del negocio puede subir
 * a su carpeta (políticas en supabase/schema.sql).
 */
export class SupabaseImageStorage implements ImageStorage {
  readonly persistent = true;

  async upload(file: File, opts: { businessId: string; kind: ImageKind }): Promise<ImageAsset> {
    const { blob, width, height } = await compressImage(file, opts.kind === 'logo' ? 600 : opts.kind === 'cover' ? 2000 : 1600);
    const ext = blob.type === 'image/webp' ? 'webp' : blob.type === 'image/png' ? 'png' : 'jpg';
    const id = newId('img');
    const path = `${opts.businessId}/${opts.kind}/${id}.${ext}`;
    await storageUpload(PUBLIC_CONFIG.imagesBucket, path, blob);
    return { id, url: publicObjectUrl(PUBLIC_CONFIG.imagesBucket, path), storageKey: path, width, height };
  }

  /**
   * No se borra al instante: la versión publicada puede seguir usando la imagen
   * hasta que se publique. La limpieza de imágenes huérfanas queda para una tarea programada.
   */
  async remove() {}
}

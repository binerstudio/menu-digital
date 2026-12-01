import type { ImageAsset } from '@/domain/types';

export type ImageKind = 'product' | 'logo' | 'cover';

/**
 * Contrato del almacenamiento de imágenes (Cloudflare R2, Supabase Storage,
 * Firebase Storage, Cloudinary…). Se reemplaza en src/services/index.ts.
 */
export interface ImageStorage {
  /** true si las imágenes sobreviven a una recarga de la página. */
  readonly persistent: boolean;
  upload(file: File, opts: { businessId: string; kind: ImageKind }): Promise<ImageAsset>;
  remove(asset: ImageAsset): Promise<void>;
}

export const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;
export const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif', 'image/avif'];

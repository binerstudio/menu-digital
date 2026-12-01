import type { ImageAsset } from '@/domain/types';
import type { ImageStorage, ImageKind } from '../ImageStorage';
import { newId } from '@/lib/id';

/**
 * Almacenamiento temporal: la imagen solo vive en esta pestaña del navegador
 * (URL "blob:"). Sirve para probar el editor; NO es persistente.
 */
export class MemoryImageStorage implements ImageStorage {
  readonly persistent = false;

  async upload(file: File, opts: { businessId: string; kind: ImageKind }): Promise<ImageAsset> {
    const url = URL.createObjectURL(file);
    const { width, height } = await readSize(url);
    return { id: newId('img'), url, storageKey: `${opts.businessId}/${opts.kind}/${file.name}`, width, height };
  }

  async remove(asset: ImageAsset) {
    if (asset.url.startsWith('blob:')) URL.revokeObjectURL(asset.url);
  }
}

function readSize(url: string): Promise<{ width?: number; height?: number }> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight });
    img.onerror = () => resolve({});
    img.src = url;
  });
}

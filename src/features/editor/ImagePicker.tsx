import { useRef, useState } from 'react';
import { useT } from '@/features/editor/i18n';
import type { ImageAsset } from '@/domain/types';
import { services } from '@/services';
import { ACCEPTED_IMAGE_TYPES, MAX_UPLOAD_BYTES, type ImageKind } from '@/services/storage/ImageStorage';

/** Botón que abre la galería del celular / el selector de archivos y sube la imagen. */
export function useImageUpload(businessId: string, kind: ImageKind) {
  const t = useT();
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const resolver = useRef<((a: ImageAsset | null) => void) | null>(null);

  const pick = () =>
    new Promise<ImageAsset | null>((resolve) => {
      resolver.current = resolve;
      setError('');
      inputRef.current?.click();
    });

  const input = (
    <input
      ref={inputRef}
      type="file"
      accept="image/*"
      hidden
      onChange={async (e) => {
        const file = e.target.files?.[0];
        e.target.value = '';
        if (!file) return resolver.current?.(null);
        if (file.type && !ACCEPTED_IMAGE_TYPES.includes(file.type) && !file.type.startsWith('image/')) {
          setError(t('El archivo no es una imagen.'));
          return resolver.current?.(null);
        }
        if (file.size > MAX_UPLOAD_BYTES) {
          setError(t('La imagen supera los 8 MB.'));
          return resolver.current?.(null);
        }
        setBusy(true);
        try {
          resolver.current?.(await services.images.upload(file, { businessId, kind }));
        } catch {
          setError(t('No se pudo subir la imagen.'));
          resolver.current?.(null);
        } finally {
          setBusy(false);
        }
      }}
    />
  );

  return { pick, input, busy, error };
}

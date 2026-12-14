import { useEffect, useState } from 'react';
import type { MenuLayout } from '@/domain/types';
import { assetUrl, ensureStylesheet } from '@/lib/assets';

/** Descarga la hoja de estilos de la estructura (tienda / delivery) antes de mostrarla. */
export function useLayoutCss(layout: MenuLayout | undefined): boolean {
  const name = layout && layout !== 'classic' ? layout : null;
  const [ready, setReady] = useState(() => !name || !assetUrl(name) || !!document.getElementById(`css-${name}`));
  useEffect(() => {
    if (!name) return setReady(true);
    let alive = true;
    ensureStylesheet(name).then(() => alive && setReady(true));
    return () => {
      alive = false;
    };
  }, [name]);
  return ready;
}

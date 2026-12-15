import { useEffect, useState } from 'react';
import type { MenuLayout } from '@/domain/types';
import { assetUrl, ensureStylesheet } from '@/lib/assets';

/** Descarga la hoja de estilos de la estructura (tienda / delivery) antes de mostrarla. */
/** El pedido por WhatsApp (estilos de "express") lo usan también la pizzería y la panadería. */
const EXTRA: Partial<Record<MenuLayout, string[]>> = { pizza: ['express'], bakery: ['express'] };

export function useLayoutCss(layout: MenuLayout | undefined): boolean {
  const name = layout && layout !== 'classic' ? layout : null;
  const names = name ? [...(EXTRA[name] ?? []), name].map((n) => `menu-${n}`) : [];
  const [ready, setReady] = useState(() => names.every((n) => !assetUrl(n) || !!document.getElementById(`css-${n}`)));
  useEffect(() => {
    if (!name) return setReady(true);
    let alive = true;
    Promise.all(names.map((n) => ensureStylesheet(n))).then(() => alive && setReady(true));
    return () => {
      alive = false;
    };
  }, [name]);
  return ready;
}

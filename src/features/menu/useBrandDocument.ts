import { useEffect } from 'react';
import type { Branding } from '@/domain/types';
import { themeVars } from '@/theme/theme';

/** Sincroniza título, color de la barra del navegador y fondo del documento con la marca. */
export function useBrandDocument(branding: Branding | undefined, title?: string) {
  useEffect(() => {
    if (!branding) return;
    const vars = themeVars(branding) as Record<string, string>;
    document.title = title ? `${title} · ${branding.name}` : branding.name;
    document.body.style.background = vars['--bg'];
    document.documentElement.style.colorScheme = branding.mode;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', vars['--bg']);
  }, [branding, title]);
}

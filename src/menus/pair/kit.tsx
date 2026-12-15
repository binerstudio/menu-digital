/**
 * Piezas comunes de los menús combinados con una página (Aurea, Pulso, Barro, SOLE, Velvet,
 * Chispa y la panadería): tipografías de la página, enlace de vuelta, revelado al bajar.
 */
import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import type { Branding, Business, Locale } from '@/domain/types';
import { FONT_PAIRS } from '@/sites/registry';
import type { SiteTemplateId } from '@/sites/types';
import { siteBase } from '@/sites/hostBase';
import { themeVars } from '@/theme/theme';

function ensureLink(href: string, id: string) {
  const el = document.getElementById(id) as HTMLLinkElement | null;
  if (el?.getAttribute('href') === href) return;
  el?.remove();
  const l = document.createElement('link');
  l.rel = 'stylesheet';
  l.href = href;
  l.id = id;
  document.head.appendChild(l);
}

/** Tipografía de la página (con la variante cirílica para ruso). */
export function pairFonts(b: Branding, locale: Locale) {
  const list = b.pair ? FONT_PAIRS[b.pair.template as SiteTemplateId] : undefined;
  if (!list) return null;
  const f = list.find((x) => x.id === b.pair?.font) ?? list[0];
  const ru = locale === 'ru' && f.ru;
  return { url: f.url, ruUrl: ru ? f.ru!.url : undefined, display: (ru && f.ru!.display) || f.display, body: (ru && f.ru!.body) || f.body };
}

/** Estilo del contenedor: colores de la página + sus letras (--pd títulos, --pb texto). */
export function usePairStyle(b: Branding, locale: Locale): CSSProperties {
  const fonts = pairFonts(b, locale);
  useEffect(() => {
    if (!fonts) return;
    ensureLink(fonts.url, 'pair-fonts');
    if (fonts.ruUrl) ensureLink(fonts.ruUrl, 'pair-fonts-ru');
  }, [fonts?.url, fonts?.ruUrl]); // eslint-disable-line react-hooks/exhaustive-deps
  return useMemo(
    () => ({ ...themeVars(b), ...(fonts ? { '--pd': fonts.display, '--pb': fonts.body } : {}) }) as CSSProperties,
    [b, fonts?.display, fonts?.body], // eslint-disable-line react-hooks/exhaustive-deps
  );
}

/** Dirección de la página del negocio (en su dominio propio es "/"). */
export const siteHref = (business: Business) => siteBase(business.slug) || '/';

/** Agrega la clase "in" a los elementos [data-r] cuando entran en pantalla. */
export function useRevealIn(rootSel: string, deps: unknown[] = []) {
  useEffect(() => {
    const root = document.querySelector(rootSel);
    if (!root) return;
    const els = [...root.querySelectorAll<HTMLElement>('[data-r]:not(.in)')];
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
      els.forEach((e) => e.classList.add('in'));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          io.unobserve(e.target);
        }
      }),
      { rootMargin: '0px 0px -6% 0px', threshold: 0 },
    );
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, deps); // eslint-disable-line react-hooks/exhaustive-deps
}

/** Sección visible al bajar (para marcar la categoría activa). */
export function useActiveId(ids: string[], offset = 140) {
  const key = ids.join('|');
  return useActive(key, offset);
}
function useActive(key: string, offset: number) {
  const [active, setActive] = useState(key.split('|')[0] ?? '');
  useEffect(() => {
    const ids = key.split('|').filter(Boolean);
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    if (!els.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (vis[0]) setActive(vis[0].target.id);
      },
      { rootMargin: `-${offset}px 0px -55% 0px` },
    );
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [key, offset]);
  return [active, setActive] as const;
}

/** Desplaza hasta una sección teniendo en cuenta la barra fija. */
export function scrollToSection(id: string, offset = 120) {
  const el = document.getElementById(id);
  if (!el) return;
  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - offset, behavior: reduce ? 'auto' : 'smooth' });
}

/** Números romanos para los capítulos (I, II, III…). */
export function roman(n: number) {
  const m: [number, string][] = [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
  let out = '';
  for (const [v, s] of m) while (n >= v) { out += s; n -= v; }
  return out;
}

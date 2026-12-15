/**
 * Página y menú combinados: al cambiar los colores en un panel, se pueden llevar al otro.
 * Se cambian el borrador del otro y, si el otro no tenía cambios sin publicar, también
 * se publica (así se ve enseguida). Si tenía cambios pendientes, queda en su borrador.
 */
import type { Branding, MenuContent } from '@/domain/types';
import { services } from '@/services';
import { siteRepository } from '@/sites/repository';
import type { SiteContent, SiteRecord } from '@/sites/types';

export interface PairColors {
  primary: string;
  secondary: string;
  background: string;
  text: string;
  font?: string;
}

const norm = (v?: string) => (v ?? '').trim().toLowerCase();
export const sameColors = (a: PairColors | null, b: PairColors | null) =>
  !!a && !!b && norm(a.primary) === norm(b.primary) && norm(a.secondary) === norm(b.secondary) &&
  norm(a.background) === norm(b.background) && norm(a.text) === norm(b.text) && (a.font ?? '') === (b.font ?? '');

export function siteColors(c: SiteContent): PairColors {
  const col = c.brand.colors;
  return { primary: col.primary, secondary: col.secondary, background: col.background ?? '#ffffff', text: col.text ?? '#111111', font: c.design?.font };
}

export function menuColors(b: Branding): PairColors | null {
  if (!b.pair) return null;
  return { primary: b.primaryColor, secondary: b.secondaryColor, background: b.pair.bg, text: b.pair.ink, font: b.pair.font };
}

/** Aplica colores a la marca de un menú combinado (devuelve una copia). */
export function withMenuColors(m: MenuContent, c: PairColors): MenuContent {
  const pair = m.branding.pair!;
  return { ...m, branding: { ...m.branding, primaryColor: c.primary, secondaryColor: c.secondary, pair: { ...pair, bg: c.background, ink: c.text, font: c.font ?? pair.font } } };
}

/** Aplica colores a una página (devuelve una copia). */
export function withSiteColors(s: SiteContent, c: PairColors): SiteContent {
  return {
    ...s,
    brand: { ...s.brand, colors: { ...s.brand.colors, primary: c.primary, secondary: c.secondary, background: c.background, text: c.text } },
    design: c.font ? { ...(s.design ?? {}), font: c.font } : s.design,
  };
}

const json = (x: unknown) => JSON.stringify(x);

/** Menú combinado del negocio (borrador o publicado), o null si no tiene. */
export async function loadPairedMenu(businessId: string) {
  const st = await services.menus.getMenuState(businessId);
  const base = st.draft ?? st.published;
  if (!base?.branding.pair) return null;
  return { state: st, base };
}

/** Lleva los colores al menú del negocio. Devuelve 'published' o 'draft' según cómo quedó. */
export async function pushColorsToMenu(businessId: string, c: PairColors): Promise<'published' | 'draft' | 'none'> {
  const found = await loadPairedMenu(businessId);
  if (!found) return 'none';
  const pending = !!found.state.draft && !!found.state.published && json(found.state.draft) !== json(found.state.published);
  await services.menus.saveDraft(businessId, withMenuColors(found.base, c));
  if (pending || !found.state.published) return 'draft';
  await services.menus.publishDraft(businessId);
  return 'published';
}

/** Página del negocio combinada con este menú (por la dirección corta). */
export async function loadPairedSite(businessId: string, slug: string) {
  const pub = await siteRepository.getPublic(slug).catch(() => null);
  if (!pub || pub.businessId !== businessId) return null;
  const record: SiteRecord = pub;
  const st = await siteRepository.getState(record);
  return { state: st, base: st.draft ?? st.published ?? pub.content };
}

/** Lleva los colores a la página del negocio. */
export async function pushColorsToSite(businessId: string, slug: string, c: PairColors): Promise<'published' | 'draft' | 'none'> {
  const found = await loadPairedSite(businessId, slug);
  if (!found) return 'none';
  const pending = !!found.state.draft && !!found.state.published && json(found.state.draft) !== json(found.state.published);
  await siteRepository.saveDraft(businessId, withSiteColors(found.base, c));
  if (pending || !found.state.inDatabase && siteRepository.persistent) return 'draft';
  await siteRepository.publish(businessId);
  return 'published';
}

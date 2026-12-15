/**
 * Estilos listos de cada plantilla: colores + tipografía + formas en un toque.
 * El primero es el original de la plantilla. Respetan el carácter de cada una
 * (Aurea y Pulso oscuras, Barro clara) para que nada quede ilegible.
 * El dueño puede cambiar cualquier color después en "Colores".
 */
import type { SiteContent, SiteDesign, SiteTemplateId } from './types';

export interface SitePreset {
  id: string;
  name: string;
  colors: { primary: string; secondary: string; background: string; text: string };
  design: Pick<SiteDesign, 'font' | 'buttons' | 'radius'>;
}

export const SITE_PRESETS: Record<SiteTemplateId, SitePreset[]> = {
  cinematic: [
    { id: 'oro', name: 'Oro de noche', colors: { primary: '#C9A979', secondary: '#7A5C3E', background: '#0E0C0A', text: '#F2ECE3' }, design: { font: 'cormorant', buttons: 'pill', radius: 'square' } },
    { id: 'vino', name: 'Vino', colors: { primary: '#D08A8A', secondary: '#6E2333', background: '#140B0D', text: '#F4E9E6' }, design: { font: 'playfair', buttons: 'rounded', radius: 'soft' } },
    { id: 'oliva', name: 'Oliva', colors: { primary: '#B9BE8A', secondary: '#4E5634', background: '#0D0F0B', text: '#EEF0E4' }, design: { font: 'bodoni', buttons: 'square', radius: 'square' } },
    { id: 'marino', name: 'Azul marino', colors: { primary: '#9FC1D6', secondary: '#24415C', background: '#0A0F14', text: '#E8EFF4' }, design: { font: 'cormorant', buttons: 'pill', radius: 'soft' } },
  ],
  futurist: [
    { id: 'lima', name: 'Lima', colors: { primary: '#C8FF3E', secondary: '#7C5CFF', background: '#0A0B0D', text: '#ECEFF3' }, design: { font: 'unbounded', buttons: 'pill', radius: 'round' } },
    { id: 'cian', name: 'Cian', colors: { primary: '#3EF0FF', secondary: '#FF3E9A', background: '#07090D', text: '#E9F3F7' }, design: { font: 'syne', buttons: 'rounded', radius: 'round' } },
    { id: 'naranja', name: 'Naranja', colors: { primary: '#FF7A1A', secondary: '#3E6BFF', background: '#0C0A09', text: '#F3EEEA' }, design: { font: 'michroma', buttons: 'square', radius: 'soft' } },
    { id: 'rosa', name: 'Rosa', colors: { primary: '#FF5FA2', secondary: '#38E1B0', background: '#0B080C', text: '#F5ECF2' }, design: { font: 'unbounded', buttons: 'pill', radius: 'round' } },
  ],
  editorial: [
    { id: 'barro', name: 'Barro', colors: { primary: '#B4532A', secondary: '#2F3B30', background: '#F1EBE1', text: '#1D1A16' }, design: { font: 'fraunces', buttons: 'pill', radius: 'square' } },
    { id: 'salvia', name: 'Salvia', colors: { primary: '#4F6B52', secondary: '#7A4E2D', background: '#ECEEE6', text: '#1A1D18' }, design: { font: 'dmserif', buttons: 'rounded', radius: 'soft' } },
    { id: 'tinta', name: 'Tinta azul', colors: { primary: '#2D4BA0', secondary: '#A8823A', background: '#F3F1EC', text: '#14161C' }, design: { font: 'instrument', buttons: 'square', radius: 'square' } },
    { id: 'rosa', name: 'Rosa viejo', colors: { primary: '#B0566B', secondary: '#3C3A5C', background: '#F5ECE9', text: '#221A1C' }, design: { font: 'fraunces', buttons: 'pill', radius: 'soft' } },
  ],
  showcase: [
    { id: 'azul', name: 'Azul eléctrico', colors: { primary: '#2E5BFF', secondary: '#111318', background: '#F6F7FB', text: '#111318' }, design: { font: 'jakarta', buttons: 'pill', radius: 'round' } },
    { id: 'menta', name: 'Menta', colors: { primary: '#0E9F6E', secondary: '#0B3B2E', background: '#F3F8F5', text: '#10231C' }, design: { font: 'outfit', buttons: 'rounded', radius: 'soft' } },
    { id: 'coral', name: 'Coral', colors: { primary: '#F2542D', secondary: '#1E1B18', background: '#FBF6F1', text: '#1E1B18' }, design: { font: 'sora', buttons: 'pill', radius: 'round' } },
    { id: 'lila', name: 'Lila', colors: { primary: '#7A4DFF', secondary: '#1B1530', background: '#F7F5FD', text: '#1B1530' }, design: { font: 'jakarta', buttons: 'rounded', radius: 'round' } },
  ],
  service: [
    { id: 'rosa', name: 'Rosa noche', colors: { primary: '#E7A6B5', secondary: '#6E3B4A', background: '#120E10', text: '#F5EEF0' }, design: { font: 'oswald', buttons: 'square', radius: 'square' } },
    { id: 'oro', name: 'Oro y negro', colors: { primary: '#C9A15A', secondary: '#8B6B3A', background: '#0F0F0F', text: '#F2EEE8' }, design: { font: 'bebas', buttons: 'square', radius: 'square' } },
    { id: 'rojo', name: 'Barbería roja', colors: { primary: '#E0403A', secondary: '#F2EEE8', background: '#121212', text: '#F4F1EC' }, design: { font: 'oswald', buttons: 'square', radius: 'square' } },
    { id: 'hielo', name: 'Azul hielo', colors: { primary: '#7FC8F8', secondary: '#2B4A66', background: '#0C1117', text: '#EAF2F8' }, design: { font: 'anton', buttons: 'rounded', radius: 'soft' } },
  ],
  pizza: [
    { id: 'chispa', name: 'Tomate y queso', colors: { primary: '#E63A1F', secondary: '#FFC83D', background: '#FFF6E9', text: '#1C1410' }, design: { font: 'bricolage', buttons: 'pill', radius: 'round' } },
    { id: 'verde', name: 'Albahaca', colors: { primary: '#1F8A4C', secondary: '#FFD23F', background: '#FBF7EC', text: '#13201A' }, design: { font: 'titan', buttons: 'pill', radius: 'round' } },
    { id: 'noche', name: 'Burger nocturna', colors: { primary: '#FF5A1F', secondary: '#FFD23F', background: '#FFF1DE', text: '#16110E' }, design: { font: 'bowlby', buttons: 'rounded', radius: 'soft' } },
    { id: 'azul', name: 'Diner azul', colors: { primary: '#2F5BEA', secondary: '#FF8FB1', background: '#F4F6FF', text: '#121633' }, design: { font: 'bricolage', buttons: 'pill', radius: 'round' } },
  ],
  bakery: [
    { id: 'frambuesa', name: 'Frambuesa y cacao', colors: { primary: '#D9738B', secondary: '#6B3F2A', background: '#FFF7F1', text: '#3A2418' }, design: { font: 'yeseva', buttons: 'pill', radius: 'round' } },
    { id: 'pistacho', name: 'Pistacho', colors: { primary: '#7FA65A', secondary: '#4E3B2C', background: '#F8F6EC', text: '#2C2418' }, design: { font: 'playfair', buttons: 'pill', radius: 'round' } },
    { id: 'lavanda', name: 'Lavanda', colors: { primary: '#9C7BD4', secondary: '#3F3356', background: '#FAF6FF', text: '#2A2238' }, design: { font: 'caprasimo', buttons: 'pill', radius: 'round' } },
    { id: 'caramelo', name: 'Caramelo', colors: { primary: '#D98C3D', secondary: '#5A3A22', background: '#FFF8EE', text: '#33220F' }, design: { font: 'playfair', buttons: 'rounded', radius: 'soft' } },
  ],
};

export function presetsFor(c: SiteContent): SitePreset[] {
  return SITE_PRESETS[c.template] ?? [];
}

const same = (a?: string, b?: string) => (a ?? '').toLowerCase() === (b ?? '').toLowerCase();

/** El estilo que coincide con los colores actuales (si el dueño no los tocó). */
export function activePreset(c: SiteContent): string | undefined {
  const col = c.brand.colors;
  return presetsFor(c).find((p) => same(p.colors.primary, col.primary) && same(p.colors.secondary, col.secondary) && same(p.colors.background, col.background) && same(p.colors.text, col.text))?.id;
}

export function applyPreset(d: SiteContent, p: SitePreset) {
  d.brand.colors = { ...d.brand.colors, ...p.colors, button: undefined };
  d.design = { ...(d.design ?? {}), ...p.design };
}

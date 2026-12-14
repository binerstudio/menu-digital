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

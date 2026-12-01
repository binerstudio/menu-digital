import type { CSSProperties } from 'react';
import type { Branding } from '@/domain/types';

/**
 * Convierte la configuración visual del negocio en variables CSS.
 * Toda la interfaz usa estas variables: cambiar colores o modo no requiere tocar código.
 */
export function themeVars(b: Pick<Branding, 'primaryColor' | 'secondaryColor' | 'mode'>): CSSProperties {
  const dark = b.mode === 'dark';
  const primary = safeHex(b.primaryColor, '#9A5B2E');
  const secondary = safeHex(b.secondaryColor, '#2F4A3A');
  const vars: Record<string, string> = {
    '--brand': primary,
    '--brand-2': secondary,
    '--on-brand': readableOn(primary),
    '--on-brand-2': readableOn(secondary),
    '--bg': dark ? mix('#0E0D0C', primary, 0.04) : mix('#FBF9F6', primary, 0.035),
    '--surface': dark ? mix('#191715', primary, 0.06) : '#FFFFFF',
    '--surface-2': dark ? mix('#23201D', primary, 0.08) : mix('#F3EFEA', primary, 0.05),
    '--text': dark ? '#F4F1EC' : '#1A1714',
    '--muted': dark ? 'rgba(244,241,236,.62)' : 'rgba(26,23,20,.58)',
    '--line': dark ? 'rgba(255,255,255,.09)' : 'rgba(26,23,20,.09)',
    '--accent-text': dark ? lighten(primary, 0.18) : darkenIfLight(primary),
    '--shadow': dark ? '0 10px 30px rgba(0,0,0,.45)' : '0 12px 32px rgba(40,28,16,.10)',
  };
  return vars as CSSProperties;
}

export function safeHex(v: string, fallback: string) {
  return /^#[0-9a-f]{6}$/i.test(v) ? v : fallback;
}

function rgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function toHex([r, g, b]: number[]) {
  return '#' + [r, g, b].map((x) => Math.round(Math.max(0, Math.min(255, x))).toString(16).padStart(2, '0')).join('');
}
function mix(a: string, b: string, w: number) {
  const A = rgb(a), B = rgb(b);
  return toHex(A.map((x, i) => x * (1 - w) + B[i] * w));
}
function lighten(hex: string, w: number) {
  return mix(hex, '#FFFFFF', w);
}
function luminance(hex: string) {
  const [r, g, b] = rgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
/** Texto blanco o casi negro según el contraste con el color de fondo. */
export function readableOn(hex: string) {
  const L = luminance(hex);
  return (L + 0.05) / 0.05 > 1.05 / (L + 0.05) ? '#16120E' : '#FFFFFF';
}
/** Para texto sobre fondo claro: oscurece colores demasiado claros (ej. amarillo). */
function darkenIfLight(hex: string) {
  return luminance(hex) > 0.35 ? mix(hex, '#000000', 0.45) : hex;
}

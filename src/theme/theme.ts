import type { CSSProperties } from 'react';
import type { Branding } from '@/domain/types';
import { getPalette } from './palettes';

/**
 * Convierte la identidad visual del negocio en variables CSS.
 * Toda la interfaz pública usa estas variables: cambiar paleta, colores,
 * modo o estilo tipográfico no requiere tocar código.
 */
export function themeVars(b: Pick<Branding, 'primaryColor' | 'secondaryColor' | 'mode' | 'paletteId'>): CSSProperties {
  const dark = b.mode === 'dark';
  const pal = getPalette(b.paletteId);
  const t = dark ? pal.dark : pal.light;
  const primary = safeHex(b.primaryColor, pal.accent);
  const secondary = safeHex(b.secondaryColor, pal.accent2);
  const ink = t.ink;
  const vars: Record<string, string> = {
    '--brand': primary,
    '--brand-2': secondary,
    '--on-brand': readableOn(primary),
    '--on-brand-2': readableOn(secondary),
    '--bg': t.bg,
    '--surface': t.surface,
    '--surface-2': t.surface2,
    '--text': ink,
    '--muted': alpha(ink, dark ? 0.62 : 0.6),
    '--faint': alpha(ink, dark ? 0.4 : 0.38),
    '--line': alpha(ink, dark ? 0.12 : 0.11),
    '--line-strong': alpha(ink, dark ? 0.22 : 0.2),
    '--accent-text': readableAccent(primary, t.bg),
    '--accent-2-text': readableAccent(secondary, t.bg),
    '--tint': mix(t.bg, primary, dark ? 0.12 : 0.08),
    '--tint-2': mix(t.bg, secondary, dark ? 0.14 : 0.1),
    '--shadow': dark ? '0 18px 40px -12px rgba(0,0,0,.6)' : '0 18px 40px -16px rgba(40,26,14,.28)',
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
function toHex(c: number[]) {
  return '#' + c.map((x) => Math.round(Math.max(0, Math.min(255, x))).toString(16).padStart(2, '0')).join('');
}
export function mix(a: string, b: string, w: number) {
  const A = rgb(a), B = rgb(b);
  return toHex(A.map((x, i) => x * (1 - w) + B[i] * w));
}
function alpha(hex: string, a: number) {
  const [r, g, b] = rgb(hex);
  return `rgba(${r},${g},${b},${a})`;
}
function luminance(hex: string) {
  const [r, g, b] = rgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(a: string, b: string) {
  const [x, y] = [luminance(a), luminance(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
}
/** Texto claro u oscuro según el fondo. */
export function readableOn(hex: string) {
  return contrast(hex, '#FFFFFF') >= contrast(hex, '#16120E') ? '#FFFFFF' : '#16120E';
}
/** Ajusta el acento hasta que se lea bien como texto sobre el fondo. */
function readableAccent(accent: string, bg: string) {
  let c = accent;
  const darkBg = luminance(bg) < 0.2;
  for (let i = 0; i < 10 && contrast(c, bg) < 3.6; i++) c = mix(c, darkBg ? '#FFFFFF' : '#000000', 0.12);
  return c;
}

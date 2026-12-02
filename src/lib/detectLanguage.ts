import type { Locale } from '@/domain/types';

/**
 * Detecta en qué idioma está escrito un texto del dueño.
 * - Hebreo y ruso se reconocen por el alfabeto (seguro).
 * - Entre español e inglés se decide por acentos y palabras frecuentes.
 * Devuelve null si no se puede saber (ej. "Classic Smash" o "V60"): en ese caso
 * el texto se considera válido tal cual para español e inglés.
 */
export function detectLanguage(text: string): Locale | null {
  const t = text.trim();
  if (!t) return null;
  const he = (t.match(/[֐-׿]/g) ?? []).length;
  const ru = (t.match(/[Ѐ-ӿ]/g) ?? []).length;
  const latin = (t.match(/[A-Za-zÀ-ÿ]/g) ?? []).length;
  if (he && he >= ru && he >= latin * 0.3) return 'he';
  if (ru && ru >= latin * 0.3) return 'ru';
  if (!latin) return null;

  const lower = ` ${t.toLowerCase().replace(/[.,;:!?()"'«»]/g, ' ')} `;
  let es = /[ñáéíóú¿¡]/.test(lower) ? 3 : 0;
  let en = 0;
  for (const w of ESP) if (lower.includes(` ${w} `)) es++;
  for (const w of ENG) if (lower.includes(` ${w} `)) en++;
  if (es > en) return 'es';
  if (en > es) return 'en';
  return null;
}

const ESP = ['de', 'del', 'la', 'las', 'el', 'los', 'con', 'y', 'en', 'para', 'por', 'sin', 'una', 'un', 'al', 'casa', 'queso', 'pollo', 'carne', 'salsa', 'papas', 'helado', 'leche', 'pan', 'grande', 'chico', 'mediano', 'nuevo', 'cada', 'más', 'muy', 'hecho', 'fresco', 'fresca'];
const ENG = ['the', 'and', 'with', 'of', 'for', 'in', 'on', 'our', 'house', 'cheese', 'chicken', 'beef', 'sauce', 'fries', 'ice', 'cream', 'milk', 'bread', 'large', 'small', 'medium', 'new', 'every', 'fresh', 'made', 'served', 'two', 'pieces'];

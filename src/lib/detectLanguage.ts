import type { Locale } from '@/domain/types';

/**
 * Detecta en qué idioma está escrito un texto del dueño.
 * - Hebreo, árabe y ruso se reconocen por el alfabeto (seguro).
 * - Entre español, francés e inglés se decide por acentos y palabras frecuentes.
 * Devuelve null si no se puede saber (ej. "Classic Smash" o "V60"): en ese caso
 * se usa el idioma principal del negocio y el texto se considera válido tal cual
 * para español e inglés.
 */
export function detectLanguage(text: string): Locale | null {
  const t = text.trim();
  if (!t) return null;
  const he = (t.match(/[֐-׿]/g) ?? []).length;
  const ar = (t.match(/[؀-ۿݐ-ݿ]/g) ?? []).length;
  const ru = (t.match(/[Ѐ-ӿ]/g) ?? []).length;
  const latin = (t.match(/[A-Za-zÀ-ÿŒœ]/g) ?? []).length;
  if (ar && ar >= he && ar >= ru && ar >= latin * 0.3) return 'ar';
  if (he && he >= ru && he >= latin * 0.3) return 'he';
  if (ru && ru >= latin * 0.3) return 'ru';
  if (!latin) return null;

  const lower = ` ${t.toLowerCase().replace(/[.,;:!?()"'«»’-]/g, ' ')} `;
  let es = /[ñáíóú¿¡]/.test(lower) ? 3 : 0;
  let fr = /[àâçèêëîïôûùœ]/.test(lower) ? 3 : 0;
  let en = 0;
  for (const w of ESP) if (lower.includes(` ${w} `)) es++;
  for (const w of FRA) if (lower.includes(` ${w} `)) fr++;
  for (const w of ENG) if (lower.includes(` ${w} `)) en++;
  const best = Math.max(es, fr, en);
  if (best === 0) return null;
  const winners = (['es', 'fr', 'en'] as const).filter((l) => ({ es, fr, en })[l] === best);
  return winners.length === 1 ? winners[0] : null;
}

const ESP = ['de', 'del', 'la', 'las', 'el', 'los', 'con', 'y', 'para', 'por', 'sin', 'una', 'al', 'casa', 'queso', 'pollo', 'carne', 'salsa', 'papas', 'helado', 'leche', 'pan', 'grande', 'chico', 'mediano', 'nuevo', 'cada', 'hecho', 'fresco', 'fresca'];
const FRA = ['le', 'les', 'des', 'du', 'au', 'aux', 'avec', 'et', 'pour', 'sans', 'une', 'fait', 'maison', 'fromage', 'poulet', 'boeuf', 'frites', 'glace', 'lait', 'chaque', 'frais', 'fraîche', 'petit', 'grand', 'servi', 'jambon'];
const ENG = ['the', 'and', 'with', 'of', 'for', 'in', 'on', 'our', 'house', 'cheese', 'chicken', 'beef', 'sauce', 'fries', 'ice', 'cream', 'milk', 'bread', 'large', 'small', 'medium', 'new', 'every', 'fresh', 'made', 'served', 'two', 'pieces'];

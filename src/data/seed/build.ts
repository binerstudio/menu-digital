import type { ActionDef, ActionsConfig, ActionType, Category, ImageAsset, Product, ProductOption, TranslationCache } from '@/domain/types';
import { ACTION_TYPES } from '@/domain/types';
import { newAction } from '@/features/actions/templates';
import { unsplash } from './images';

/** Texto en los 4 idiomas: el del idioma original del negocio se usa como texto base. */
/** Traducciones escritas a mano para los datos de prueba (4 idiomas originales; fr/ar los completa el traductor automático al publicar). */
type SeedLocale = 'he' | 'en' | 'ru' | 'es';
export type L4 = Record<SeedLocale, string>;
type L4pair = Record<SeedLocale, [string, string]>;

function cache(src: SeedLocale, fields: Record<string, L4>): TranslationCache {
  const out: TranslationCache = {};
  for (const [key, t] of Object.entries(fields)) {
    for (const l of Object.keys(t) as SeedLocale[]) {
      if (l === src) continue;
      (out[l] ??= {})[key] = t[l];
    }
  }
  return out;
}

/** Fotos de Unsplash por su código (las mismas verificadas de las páginas de demostración). */
export function photos(prefix: string, ...ids: string[]): ImageAsset[] {
  return ids.map((id, k) => ({ id: `${prefix}_${id.slice(0, 13)}_${k}`, url: `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1000&q=72` }));
}
export const photoUrl = (id: string, w = 1800) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=72`;

export function imgs(prefix: string, ...n: number[]): ImageAsset[] {
  return n.map((i, k) => ({ id: `${prefix}_${i}_${k}`, url: unsplash(i) }));
}

export function category(src: SeedLocale, id: string, names: L4, sortOrder: number): Category {
  return { id, name: names[src], sortOrder, translations: cache(src, { name: names }) };
}

export function product(
  src: SeedLocale,
  id: string,
  categoryId: string | null,
  price: number,
  photos: ImageAsset[],
  t: L4pair,
  extra: Partial<Product> & { opts?: { id: string; price: number; label: L4 }[] } = {},
): Product {
  const { opts, ...rest } = extra;
  const name = {} as L4, desc = {} as L4;
  (Object.keys(t) as SeedLocale[]).forEach((l) => ((name[l] = t[l][0]), (desc[l] = t[l][1])));
  const optFields: Record<string, L4> = {};
  const options: ProductOption[] | undefined = opts?.map((o) => {
    optFields[`opt_${o.id}`] = o.label;
    return { id: o.id, label: o.label[src], priceAgorot: o.price * 100 };
  });
  return {
    id,
    categoryId,
    name: name[src],
    description: desc[src],
    priceAgorot: price * 100,
    images: photos,
    soldOut: false,
    sortOrder: 0,
    options,
    translations: cache(src, { name, description: desc, ...optFields }),
    ...rest,
  };
}

export function infoTranslations(src: SeedLocale, tagline: L4, announcement?: L4): TranslationCache {
  return cache(src, announcement ? { tagline, announcement } : { tagline });
}

export const withOrder = <T extends { sortOrder: number }>(items: T[]) => items.map((x, i) => ({ ...x, sortOrder: i }));

/** Acciones de demostración: las indicadas quedan activas con su configuración; el resto, desactivadas. */
export function demoActions(on: Partial<Record<ActionType, Partial<ActionDef>>>): ActionsConfig {
  return { enabled: true, actions: ACTION_TYPES.map((t) => ({ ...newAction(t, !!on[t]), ...(on[t] ?? {}) })) };
}

/**
 * Demos nuevos: solo el texto original (sin traducciones escritas a mano).
 * Los demás idiomas los completa el traductor automático real.
 */
export function cat1(id: string, name: string, sortOrder: number): Category {
  return { id, name, sortOrder };
}

export function prod1(
  id: string,
  categoryId: string | null,
  price: number,
  photos: ImageAsset[],
  [name, description]: [string, string],
  extra: Partial<Product> & { opts?: { id: string; price: number; label: string }[] } = {},
): Product {
  const { opts, ...rest } = extra;
  return {
    id, categoryId, name, description, priceAgorot: price * 100, images: photos, soldOut: false, sortOrder: 0,
    options: opts?.map((o) => ({ id: o.id, label: o.label, priceAgorot: o.price * 100 })),
    ...rest,
  };
}

import type { Category, ImageAsset, Locale, Product, ProductOption, TranslationCache } from '@/domain/types';
import { unsplash } from './images';

/** Texto en los 4 idiomas: el del idioma original del negocio se usa como texto base. */
export type L4 = Record<Locale, string>;
type L4pair = Record<Locale, [string, string]>;

function cache(src: Locale, fields: Record<string, L4>): TranslationCache {
  const out: TranslationCache = {};
  for (const [key, t] of Object.entries(fields)) {
    for (const l of Object.keys(t) as Locale[]) {
      if (l === src) continue;
      (out[l] ??= {})[key] = t[l];
    }
  }
  return out;
}

export function imgs(prefix: string, ...n: number[]): ImageAsset[] {
  return n.map((i, k) => ({ id: `${prefix}_${i}_${k}`, url: unsplash(i) }));
}

export function category(src: Locale, id: string, names: L4, sortOrder: number): Category {
  return { id, name: names[src], sortOrder, translations: cache(src, { name: names }) };
}

export function product(
  src: Locale,
  id: string,
  categoryId: string | null,
  price: number,
  photos: ImageAsset[],
  t: L4pair,
  extra: Partial<Product> & { opts?: { id: string; price: number; label: L4 }[] } = {},
): Product {
  const { opts, ...rest } = extra;
  const name = {} as L4, desc = {} as L4;
  (Object.keys(t) as Locale[]).forEach((l) => ((name[l] = t[l][0]), (desc[l] = t[l][1])));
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

export function infoTranslations(src: Locale, tagline: L4, announcement?: L4): TranslationCache {
  return cache(src, announcement ? { tagline, announcement } : { tagline });
}

export const withOrder = <T extends { sortOrder: number }>(items: T[]) => items.map((x, i) => ({ ...x, sortOrder: i }));

import { useEffect, useMemo, useState } from 'react';
import type { Business, Category, Locale, MenuContent, Product } from '@/domain/types';
import { displayDefault, menuLanguages } from '@/domain/types';
import { services } from '@/services';
import { fetchRuntimeTranslations, needsRuntimeTranslations, withRuntimeTranslations } from './runtimeTranslations';

/** Caché en memoria del menú publicado, para navegar sin recargas. */
const cache = new Map<string, MenuContent | null>();
const listeners = new Set<() => void>();

/** Lo llama el editor después de publicar, para que el menú público se actualice. */
export function invalidatePublicMenu(businessId: string) {
  cache.delete(businessId);
  listeners.forEach((l) => l());
}

export interface MenuSection {
  category: Category | null;
  products: Product[];
}

/** Si el idioma actual no está entre los que ofrece el negocio, pasa al predeterminado. */
export function useEnsureEnabledLocale(enabled: Locale[] | undefined, locale: Locale, setLocale: (l: Locale) => void) {
  useEffect(() => {
    if (enabled && enabled.length && !enabled.includes(locale)) setLocale(displayDefault(enabled));
  }, [enabled, locale, setLocale]);
}

export function usePublicMenu(business: Business, locale: Locale) {
  const [content, setContent] = useState<MenuContent | null | undefined>(cache.get(business.id));
  const [version, setVersion] = useState(0);
  const [i18nTick, setI18nTick] = useState(0);

  useEffect(() => {
    const l = () => setVersion((v) => v + 1);
    listeners.add(l);
    return () => void listeners.delete(l);
  }, []);

  useEffect(() => {
    let alive = true;
    if (cache.has(business.id)) {
      setContent(cache.get(business.id));
      return;
    }
    services.menus.getPublishedMenu(business.id).then((m) => {
      cache.set(business.id, m);
      if (alive) setContent(m);
    });
    return () => {
      alive = false;
    };
  }, [business.id, version]);

  // Si falta alguna traducción para el idioma elegido, se pide al traductor de respaldo.
  useEffect(() => {
    if (!content || !needsRuntimeTranslations(content, business, locale)) return;
    let alive = true;
    fetchRuntimeTranslations(business.id, locale, () => alive && setI18nTick((t) => t + 1)).then(() => alive && setI18nTick((t) => t + 1));
    return () => {
      alive = false;
    };
  }, [content, business, locale]);

  return useMemo(() => {
    if (content === undefined) return { status: 'loading' as const };
    if (content === null) return { status: 'empty' as const };
    const languages = menuLanguages(content, business);
    const withFallback = withRuntimeTranslations(content, business.id, locale);
    const localized = services.translation.localize(withFallback, languages.primary, locale);
    return { status: 'ready' as const, menu: localized, sections: buildSections(localized), languages };
    // i18nTick: se recalcula cuando llegan traducciones de respaldo
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [content, locale, business, i18nTick]);
}

/** Agrupa por categoría. Sin categorías → una sola sección con todos los productos. */
export function buildSections(menu: MenuContent): MenuSection[] {
  const products = [...menu.products].sort((a, b) => a.sortOrder - b.sortOrder);
  const categories = [...menu.categories].sort((a, b) => a.sortOrder - b.sortOrder);
  if (!categories.length) return products.length ? [{ category: null, products }] : [];
  const valid = new Set(categories.map((c) => c.id));
  const sections: MenuSection[] = categories
    .map((c) => ({ category: c, products: products.filter((p) => p.categoryId === c.id) }))
    .filter((s) => s.products.length);
  const loose = products.filter((p) => !p.categoryId || !valid.has(p.categoryId));
  if (loose.length) sections.push({ category: null, products: loose });
  return sections;
}

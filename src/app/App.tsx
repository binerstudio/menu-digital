import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import type { Business, Locale } from '@/domain/types';
import { displayDefault } from '@/domain/types';
import { resolveTenant, type TenantResolution } from '@/tenancy/resolveTenant';
import { BaseContext, useLocation } from './router';
import {
  LocaleContext, applyDocumentLocale, isLocale, readLocalePref, translate, writeLocalePref,
} from '@/i18n';
import { MenuPage } from '@/features/menu/MenuPage';
import { ProductPage } from '@/features/product/ProductPage';
import { EditorApp } from '@/features/editor/EditorApp';
import { NotFoundPage } from './NotFoundPage';

// Páginas web institucionales (/w/<slug>): código aparte, se descarga solo al abrir una.
const SiteRoot = lazy(() => import('@/sites/SiteRoot'));

export function App() {
  const { pathname } = useLocation();
  if (pathname.startsWith('/w/')) {
    return (
      <Suspense fallback={<div className="boot" aria-busy="true" style={{ background: '#0b0b0b' }} />}>
        <SiteRoot pathname={pathname} />
      </Suspense>
    );
  }
  return <MenuApp />;
}

/** Menús digitales (sin cambios). */
function MenuApp() {
  const { pathname } = useLocation();
  // En modo /m/<slug> solo hay que resolver de nuevo si cambia el slug.
  const tenantKey = pathname.match(/^\/m\/[^/]+/)?.[0] ?? '';
  const [res, setRes] = useState<TenantResolution | null>(null);

  useEffect(() => {
    let alive = true;
    resolveTenant(location.hostname, location.pathname).then((r) => alive && setRes(r));
    return () => {
      alive = false;
    };
  }, [tenantKey]);

  if (!res) return <div className="boot" aria-busy="true" />;
  if (res.status === 'not_found') return <NotFoundPage reason={res.reason} host={res.host} />;
  return (
    <BaseContext.Provider value={res.basePath}>
      <TenantApp key={res.business.id} business={res.business} basePath={res.basePath} pathname={pathname} />
    </BaseContext.Provider>
  );
}

function TenantApp({ business, basePath, pathname }: { business: Business; basePath: string; pathname: string }) {
  const rel = pathname.slice(basePath.length) || '/';
  const isAdmin = rel === '/admin' || rel.startsWith('/admin/');

  const [locale, setLocaleState] = useState<Locale>(() => {
    const q = new URLSearchParams(location.search).get('lang');
    const pref = readLocalePref();
    const pick = isLocale(q) ? q : pref;
    // Visitante nuevo: hebreo. Si ya eligió un idioma antes, se respeta su elección.
    return pick && business.enabledLocales.includes(pick) ? pick : displayDefault(business.enabledLocales);
  });

  // El editor está en español (LTR); el menú usa el idioma elegido por el visitante.
  useEffect(() => {
    if (!isAdmin) applyDocumentLocale(locale);
  }, [locale, isAdmin]);

  const ctx = useMemo(
    () => ({
      locale,
      setLocale: (l: Locale) => {
        writeLocalePref(l);
        setLocaleState(l);
      },
      t: (k: Parameters<typeof translate>[1]) => translate(locale, k),
    }),
    [locale],
  );

  let page;
  if (isAdmin) page = <EditorApp business={business} subpath={rel.slice('/admin'.length) || '/'} />;
  else if (rel.startsWith('/p/')) page = <ProductPage business={business} productId={decodeURIComponent(rel.slice(3))} />;
  else page = <MenuPage business={business} />;

  return <LocaleContext.Provider value={ctx}>{page}</LocaleContext.Provider>;
}

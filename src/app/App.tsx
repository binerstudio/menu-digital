import { lazy, Suspense, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Business, Locale } from '@/domain/types';
import { displayDefault } from '@/domain/types';
import { config } from '@/config/env';
import { resolveTenant, isPlatformHost, type TenantResolution } from '@/tenancy/resolveTenant';
import { BaseContext, useLocation } from './router';
import {
  LocaleContext, applyDocumentLocale, isLocale, readLocalePref, translate, writeLocalePref,
} from '@/i18n';
import { MenuPage } from '@/features/menu/MenuPage';
import { ProductPage } from '@/features/product/ProductPage';
import { EditorApp } from '@/features/editor/EditorApp';
import { services } from '@/services';
import { rest } from '@/services/supabase/client';
import { setHostSite } from '@/sites/hostBase';
import { publicStatus, isOffline } from '@/platform/status';
import { Maintenance } from '@/platform/Maintenance';
import { NotFoundPage } from './NotFoundPage';

// Páginas web institucionales (/w/<slug>): código aparte, se descarga solo al abrir una.
const SiteRoot = lazy(() => import('@/sites/SiteRoot'));
// Panel de RosenStudio, invitaciones y Business Dashboard: también aparte.
const PanelApp = lazy(() => import('@/platform/panel/PanelApp'));
const InvitePage = lazy(() => import('@/platform/invite/InvitePage'));
const DashApp = lazy(() => import('@/dashboard/DashApp'));

function Lazy({ children, dark }: { children: ReactNode; dark?: boolean }) {
  return <Suspense fallback={<div className="boot" aria-busy="true" style={dark ? { background: '#0b0b0b' } : undefined} />}>{children}</Suspense>;
}

const isCustomHost = () => {
  const host = location.hostname.toLowerCase();
  const root = config.platformRootDomain;
  return !isPlatformHost(host) && !(root && host.endsWith('.' + root));
};

export function App() {
  const { pathname } = useLocation();
  if (pathname === '/panel' || pathname.startsWith('/panel/')) return <Lazy><PanelApp pathname={pathname} /></Lazy>;
  if (pathname.startsWith('/i/')) return <Lazy><InvitePage token={pathname.slice(3).split('/')[0]} /></Lazy>;
  if (pathname === '/dashboard' || pathname.startsWith('/dashboard/')) return <Lazy><DashApp /></Lazy>;
  if (pathname.startsWith('/w/')) return <Lazy dark><SiteRoot pathname={pathname} /></Lazy>;
  if (isCustomHost()) return <CustomHostApp pathname={pathname} />;
  return <MenuApp />;
}

/**
 * Dominio propio de un cliente: si tiene página web, la página va en la raíz y el menú en /menu;
 * si solo tiene menú, el menú va en la raíz (como antes).
 */
function CustomHostApp({ pathname }: { pathname: string }) {
  const [res, setRes] = useState<{ slug: string | null; hasSite: boolean } | null>(null);
  useEffect(() => {
    let alive = true;
    (async () => {
      const b = await services.menus.findBusinessByDomain(location.hostname).catch(() => null);
      let hasSite = false;
      if (b && config.dataProvider === 'supabase') {
        const rows = (await rest(`/site_versions?business_id=eq.${encodeURIComponent(b.id)}&status=eq.published&select=business_id`, { auth: false }).catch(() => [])) as unknown[];
        hasSite = rows.length > 0;
      }
      if (alive) setRes({ slug: b?.slug ?? null, hasSite });
    })();
    return () => {
      alive = false;
    };
  }, []);
  if (!res) return <div className="boot" aria-busy="true" />;
  const inMenu = pathname === '/menu' || pathname.startsWith('/menu/');
  if (res.slug && res.hasSite && !inMenu) {
    setHostSite(res.slug);
    return <Lazy dark><SiteRoot pathname={`/w/${res.slug}${pathname === '/' ? '' : pathname}`} /></Lazy>;
  }
  if (res.slug && res.hasSite) setHostSite(res.slug);
  return <MenuApp basePath={res.slug && res.hasSite ? '/menu' : undefined} />;
}

/** Menús digitales (sin cambios). */
function MenuApp({ basePath }: { basePath?: string } = {}) {
  const { pathname } = useLocation();
  // En modo /m/<slug> solo hay que resolver de nuevo si cambia el slug.
  const tenantKey = pathname.match(/^\/m\/[^/]+/)?.[0] ?? '';
  const [res, setRes] = useState<TenantResolution | null>(null);

  useEffect(() => {
    let alive = true;
    resolveTenant(location.hostname, location.pathname).then((r) => alive && setRes(r.status === 'found' && basePath ? { ...r, basePath } : r));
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

  // Cliente suspendido o dado de baja (RosenStudio): el público ve "en mantenimiento".
  const [offline, setOffline] = useState(false);
  useEffect(() => {
    let alive = true;
    publicStatus(business.id).then((st) => alive && setOffline(isOffline(st)));
    return () => {
      alive = false;
    };
  }, [business.id]);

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
  if (offline && !isAdmin) return <Maintenance />;
  if (isAdmin) page = <EditorApp business={business} subpath={rel.slice('/admin'.length) || '/'} />;
  else if (rel.startsWith('/p/')) page = <ProductPage business={business} productId={decodeURIComponent(rel.slice(3))} />;
  else page = <MenuPage business={business} />;

  return <LocaleContext.Provider value={ctx}>{page}</LocaleContext.Provider>;
}

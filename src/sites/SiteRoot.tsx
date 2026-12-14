/**
 * Punto de entrada de las páginas web (/w/<slug>). Se descarga aparte del menú.
 *  - /w/<slug>          → página pública (idioma del visitante, traducciones, plantilla).
 *  - /w/<slug>/admin…   → panel privado del dueño (otro archivo que se descarga aparte).
 *  - /w/<slug>?preview=1 dentro del panel → vista previa del borrador en vivo.
 */
import { lazy, Suspense, useEffect, useMemo, useState, type CSSProperties } from 'react';
import type { Locale } from '@/domain/types';
import { LOCALE_META, isLocale } from '@/i18n';
import { config } from '@/config/env';
import { navigate } from '@/app/router';
import { siteRepository, DEMO_SITES } from './repository';
import { TEMPLATE_COMPONENTS, fontPair } from './registry';
import { SITE_TEMPLATES, siteDefaultLocale, siteLanguages, type SiteContent, type SiteRecord } from './types';
import { normalizeSite } from './normalize';
import { localizeSite } from './i18n/fields';
import { fetchRuntime, missingFor, withRuntime } from './i18n/runtime';
import { siteT } from './i18n/strings';
import { publicView, scrollToId } from './shared/helpers';
import { SiteUiContext, TranslatingNote } from './SiteUi';

import { siteBase } from './hostBase';
import { publicStatus, isOffline } from '@/platform/status';
import { Maintenance } from '@/platform/Maintenance';

const SiteAdmin = lazy(() => import('./admin/SiteAdmin'));

type State = { status: 'loading' } | { status: 'ready'; site: SiteRecord } | { status: 'missing'; slug: string } | { status: 'offline'; name: string };

/** Mapa de hojas de estilo por plantilla que escribe el build en index.html. */
function cssFor(template: string): string | null {
  try {
    const map = JSON.parse(document.getElementById('site-assets')?.textContent || '{}') as Record<string, string>;
    return map[template] ?? null;
  } catch {
    return null;
  }
}

function ensureLink(href: string, id: string): Promise<void> {
  const existing = document.getElementById(id) as HTMLLinkElement | null;
  if (existing && existing.getAttribute('href') === href) return Promise.resolve();
  existing?.remove();
  return new Promise((resolve) => {
    const l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = href;
    l.id = id;
    l.onload = () => resolve();
    l.onerror = () => resolve();
    document.head.appendChild(l);
    window.setTimeout(resolve, 4000);
  });
}

export async function loadSiteAssets(c: SiteContent) {
  ensureLink(fontPair(c).url, 'site-fonts');
  const css = cssFor(c.template);
  if (css) await ensureLink(css, 'site-css');
}

const SCALE = { s: 0.92, m: 1, l: 1.1 };
const SPACE = { compact: 0.75, normal: 1, airy: 1.25 };
const RADIUS = { square: '0px', soft: '10px', round: '22px' };
const BTN = { pill: '999px', rounded: '12px', square: '0px' };

/** Variables CSS de la marca y del diseño elegido en el panel (con límites cerrados). */
export function brandVars(c: SiteContent): CSSProperties {
  const f = fontPair(c);
  const d = c.design ?? {};
  return {
    ['--c1' as string]: c.brand.colors.primary,
    ['--c2' as string]: c.brand.colors.secondary,
    ['--bg' as string]: c.brand.colors.background ?? '#ffffff',
    ['--ink' as string]: c.brand.colors.text ?? '#111111',
    ['--btn' as string]: c.brand.colors.button || undefined,
    // Tipografías latinas; hebreo y árabe las reemplazan desde el CSS de cada plantilla.
    ['--fdl' as string]: f.display,
    ['--fbl' as string]: f.body,
    ['--fm' as string]: f.mono ?? 'ui-monospace, monospace',
    // Ruso: tipografías con cirílico solo si la pareja elegida no las tiene.
    ['--fdr' as string]: f.ru?.display ? `${f.ru.display.split(',')[0]}, ${f.display}` : undefined,
    ['--fbr' as string]: f.ru?.body ? `${f.ru.body.split(',')[0]}, ${f.body}` : undefined,
    ['--ts' as string]: SCALE[d.scale ?? 'm'],
    ['--space' as string]: SPACE[d.spacing ?? 'normal'],
    ['--rad' as string]: d.radius ? RADIUS[d.radius] : undefined,
    ['--btn-rad' as string]: d.buttons ? BTN[d.buttons] : undefined,
  };
}

export default function SiteRoot({ pathname }: { pathname: string }) {
  const parts = pathname.split('/');
  const slug = decodeURIComponent(parts[2] ?? '');
  const sub = '/' + parts.slice(3).join('/');
  const isAdmin = sub === '/admin' || sub.startsWith('/admin/');
  const [state, setState] = useState<State>({ status: 'loading' });

  useEffect(() => {
    let alive = true;
    siteRepository.getPublic(slug).then(async (site) => {
      if (!alive) return;
      if (!site) return setState({ status: 'missing', slug });
      // Cliente suspendido o dado de baja en RosenStudio: el público ve "en mantenimiento".
      if (!isAdmin && !new URLSearchParams(location.search).has('preview') && isOffline(await publicStatus(site.businessId))) {
        if (alive) setState({ status: 'offline', name: site.content.brand.name });
        return;
      }
      if (!isAdmin) await loadSiteAssets(site.content);
      if (alive) setState({ status: 'ready', site });
    });
    return () => {
      alive = false;
    };
  }, [slug, isAdmin]);

  if (state.status === 'loading') return <div className="boot" aria-busy="true" style={{ background: '#0b0b0b' }} />;
  if (state.status === 'missing') return <SiteMissing slug={state.slug} />;
  if (state.status === 'offline') return <Maintenance name={state.name} />;
  if (isAdmin)
    return (
      <Suspense fallback={<div className="boot" aria-busy="true" />}>
        <SiteAdmin record={state.site} subpath={sub.slice('/admin'.length) || '/'} />
      </Suspense>
    );
  return <PublicSite record={state.site} />;
}

/** Idioma elegido por el visitante durante esta visita (no se comparte con los menús). */
const visitKey = (slug: string) => `site.locale.${slug}`;
function readVisitLocale(slug: string): Locale | null {
  try {
    const v = sessionStorage.getItem(visitKey(slug));
    return isLocale(v) ? v : null;
  } catch {
    return null;
  }
}
function writeVisitLocale(slug: string, l: Locale) {
  try {
    sessionStorage.setItem(visitKey(slug), l);
  } catch {
    /* sin almacenamiento: vale hasta recargar */
  }
}

/** Página pública con idioma, traducciones y vista previa del panel. */
function PublicSite({ record }: { record: SiteRecord }) {
  const preview = useMemo(() => new URLSearchParams(location.search).get('preview') === '1' && window.parent !== window, []);
  const [content, setContent] = useState<SiteContent>(record.content);
  const langs = siteLanguages(content);
  const [locale, setLocaleState] = useState<Locale>(() => {
    // Al entrar, siempre hebreo (o el primer idioma activo). Otro idioma solo si el visitante
    // lo elige en el selector (vale mientras dure su visita) o si el enlace trae ?lang=.
    const q = new URLSearchParams(location.search).get('lang') as Locale | null;
    const pick = q ?? readVisitLocale(record.slug);
    return pick && langs.enabled.includes(pick) ? pick : siteDefaultLocale(langs.enabled);
  });
  const [runtimeTick, setRuntimeTick] = useState(0);
  const [translating, setTranslating] = useState(false);

  // Vista previa: el panel manda el borrador cada vez que cambia.
  useEffect(() => {
    if (!preview) return;
    const on = (e: MessageEvent) => {
      if (e.origin !== location.origin) return;
      if (e.data?.type === 'ws-scroll') return scrollToId(String(e.data.id), 0, true);
      if (e.data?.type !== 'ws-preview') return;
      const next = normalizeSite(e.data.content as SiteContent);
      loadSiteAssets(next).then(() => setContent(next));
      if (e.data.locale) setLocaleState(e.data.locale);
    };
    window.addEventListener('message', on);
    window.parent.postMessage({ type: 'ws-preview-ready' }, location.origin);
    return () => window.removeEventListener('message', on);
  }, [preview]);

  // Si el idioma elegido ya no está activo, volver al predeterminado.
  useEffect(() => {
    if (!langs.enabled.includes(locale)) setLocaleState(siteDefaultLocale(langs.enabled));
  }, [langs.enabled, locale]);

  // Ruso: se descargan las tipografías con cirílico solo cuando hacen falta.
  const ruFonts = fontPair(content).ru?.url;
  useEffect(() => {
    if (locale === 'ru' && ruFonts) ensureLink(ruFonts, 'site-fonts-ru');
  }, [locale, ruFonts]);

  const setLocale = (l: Locale) => {
    setLocaleState(l);
    if (!preview) writeVisitLocale(record.slug, l);
  };

  // Traducciones guardadas + las de respaldo de este navegador → contenido en el idioma elegido.
  const merged = useMemo(() => withRuntime(content, record.businessId, locale), [content, record.businessId, locale, runtimeTick]);
  const localized = useMemo(() => publicView(localizeSite(merged, locale)), [merged, locale]);

  // Si faltan traducciones (contenido nuevo todavía sin traducir), se piden sin recargar.
  useEffect(() => {
    if (preview || config.dataProvider !== 'supabase') return;
    if (!missingFor(merged, locale)) return;
    let alive = true;
    setTranslating(true);
    fetchRuntime(record.businessId, locale, () => alive && setRuntimeTick((x) => x + 1)).then((got) => {
      if (!alive) return;
      setTranslating(false);
      if (got) setRuntimeTick((x) => x + 1);
    });
    return () => {
      alive = false;
    };
  }, [merged, locale, preview, record.businessId]);

  // Documento: idioma, dirección, título, color de la barra, animaciones.
  useEffect(() => {
    const html = document.documentElement;
    html.lang = locale;
    html.dir = LOCALE_META[locale].dir;
    html.classList.add('ws-html');
    html.dataset.wsMotion = content.design?.motion === 'off' ? 'off' : '';
    document.title = localized.seo?.title && locale === langs.primary ? localized.seo.title : `${localized.brand.name} · ${localized.brand.tagline}`;
    document.body.style.background = content.brand.colors.background ?? '';
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', content.brand.colors.background ?? '#000');
    let desc = document.querySelector('meta[name="description"]');
    if (!desc) {
      desc = document.createElement('meta');
      desc.setAttribute('name', 'description');
      document.head.appendChild(desc);
    }
    desc.setAttribute('content', localized.brand.description);
  }, [locale, localized, content, langs.primary]);
  useEffect(
    () => () => {
      const html = document.documentElement;
      html.classList.remove('ws-html');
      delete html.dataset.wsMotion;
      document.body.style.background = '';
    },
    [],
  );

  const ui = useMemo(
    () => ({
      locale,
      locales: content.header?.showLanguages === false ? [] : langs.enabled,
      setLocale,
      t: siteT(locale),
      dir: LOCALE_META[locale].dir,
      adminHref: `${siteBase(record.slug)}/admin`,
      translating,
      preview,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [locale, langs.enabled.join(), content.header?.showLanguages, record.slug, translating, preview],
  );

  const Template = TEMPLATE_COMPONENTS[content.template];
  return (
    <SiteUiContext.Provider value={ui}>
      <div className={`ws ws--${content.template}`} style={brandVars(content)} data-site={record.slug} lang={locale} dir={ui.dir} data-motion={content.design?.motion ?? 'full'}>
        <Suspense fallback={<div className="boot" style={{ background: content.brand.colors.background }} />}>
          {/* key: al cambiar de idioma se re-monta la plantilla para recalcular medidas y animaciones (RTL/LTR) */}
          <Template key={`${locale}-${content.template}`} site={localized} />
        </Suspense>
        <TranslatingNote />
      </div>
    </SiteUiContext.Provider>
  );
}

function SiteMissing({ slug }: { slug: string }) {
  return (
    <main style={{ minHeight: '100dvh', display: 'grid', placeItems: 'center', padding: 24, fontFamily: 'Manrope, system-ui, sans-serif', direction: 'ltr' }}>
      <div style={{ maxWidth: 420 }}>
        <h1 style={{ fontSize: 28, marginBottom: 8 }}>No encontramos “{slug}”</h1>
        <p style={{ color: '#666', marginBottom: 20 }}>Estas son las páginas de demostración disponibles:</p>
        <ul style={{ listStyle: 'none', padding: 0, display: 'grid', gap: 10 }}>
          {DEMO_SITES.map((s) => (
            <li key={s.slug}>
              <a href={`/w/${s.slug}`} onClick={(e) => { e.preventDefault(); navigate(`/w/${s.slug}`); }} style={{ fontWeight: 700 }}>
                {s.content.brand.name}
              </a>{' '}
              <span style={{ color: '#777' }}>— {SITE_TEMPLATES[s.content.template].name}</span>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}

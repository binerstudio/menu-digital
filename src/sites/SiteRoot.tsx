/**
 * Punto de entrada de las páginas web (/w/<slug>). Se descarga aparte del menú:
 * los menús no cargan nada de este código.
 *  1. Busca el sitio por slug en el repositorio.
 *  2. Carga la hoja de estilos y las tipografías de su plantilla.
 *  3. Aplica los colores de la marca y dibuja la plantilla.
 */
import { Suspense, useEffect, useState, type CSSProperties } from 'react';
import { navigate } from '@/app/router';
import { siteRepository, DEMO_SITES } from './repository';
import { TEMPLATE_COMPONENTS, TEMPLATE_FONTS } from './registry';
import { SITE_TEMPLATES, type SiteContent, type SiteRecord } from './types';

type State = { status: 'loading' } | { status: 'ready'; site: SiteRecord } | { status: 'missing'; slug: string };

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

async function loadAssets(c: SiteContent) {
  const fonts = TEMPLATE_FONTS[c.template];
  ensureLink(c.brand.fonts?.googleUrl || fonts.url, 'site-fonts'); // las fuentes no bloquean el dibujo
  const css = cssFor(c.template);
  if (css) await ensureLink(css, 'site-css');
}

function brandVars(c: SiteContent): CSSProperties {
  const f = TEMPLATE_FONTS[c.template];
  return {
    ['--c1' as string]: c.brand.colors.primary,
    ['--c2' as string]: c.brand.colors.secondary,
    ['--bg' as string]: c.brand.colors.background ?? '#ffffff',
    ['--ink' as string]: c.brand.colors.text ?? '#111111',
    ['--fd' as string]: c.brand.fonts?.display ? `'${c.brand.fonts.display}', ${f.display}` : f.display,
    ['--fb' as string]: c.brand.fonts?.body ? `'${c.brand.fonts.body}', ${f.body}` : f.body,
    ['--fm' as string]: f.mono ?? 'ui-monospace, monospace',
  };
}

export default function SiteRoot({ pathname }: { pathname: string }) {
  const slug = decodeURIComponent(pathname.split('/')[2] ?? '');
  const [state, setState] = useState<State>({ status: 'loading' });

  useEffect(() => {
    let alive = true;
    setState({ status: 'loading' });
    siteRepository.getBySlug(slug).then(async (site) => {
      if (!alive) return;
      if (!site) return setState({ status: 'missing', slug });
      await loadAssets(site.content);
      if (alive) setState({ status: 'ready', site });
    });
    return () => {
      alive = false;
    };
  }, [slug]);

  // Documento: idioma, título, color de la barra del navegador y fondo de la página.
  const content = state.status === 'ready' ? state.site.content : null;
  useEffect(() => {
    if (!content) return;
    const html = document.documentElement;
    const prev = { lang: html.lang, dir: html.dir, title: document.title, bg: document.body.style.background };
    const meta = document.querySelector('meta[name="theme-color"]');
    const prevTheme = meta?.getAttribute('content') ?? '';
    html.lang = 'es';
    html.dir = 'ltr';
    html.classList.add('ws-html');
    document.title = content.seo?.title || `${content.brand.name} · ${content.brand.tagline}`;
    document.body.style.background = content.brand.colors.background ?? '';
    meta?.setAttribute('content', content.brand.colors.background ?? '#000');
    let desc = document.querySelector('meta[name="description"]');
    if (!desc) {
      desc = document.createElement('meta');
      desc.setAttribute('name', 'description');
      document.head.appendChild(desc);
    }
    desc.setAttribute('content', content.seo?.description || content.brand.description);
    return () => {
      html.lang = prev.lang;
      html.dir = prev.dir;
      html.classList.remove('ws-html');
      document.title = prev.title;
      document.body.style.background = prev.bg;
      meta?.setAttribute('content', prevTheme);
    };
  }, [content]);

  if (state.status === 'loading') return <div className="boot" aria-busy="true" style={{ background: '#0b0b0b' }} />;
  if (state.status === 'missing') return <SiteMissing slug={state.slug} />;

  const c = state.site.content;
  const Template = TEMPLATE_COMPONENTS[c.template];
  return (
    <div className={`ws ws--${c.template}`} style={brandVars(c)} data-site={state.site.slug}>
      <Suspense fallback={<div className="boot" style={{ background: c.brand.colors.background }} />}>
        <Template site={c} />
      </Suspense>
    </div>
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

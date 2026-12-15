/**
 * Plantilla 7 · PASTELERÍA / PANADERÍA
 * Dulce y luminosa: ventana en arco con la foto del día y confites que flotan,
 * bordes festoneados, la vitrina como estantes con platos redondos y etiquetas de precio
 * que se balancean, y pedido de encargos por WhatsApp.
 */
import { useEffect, useRef, useState } from 'react';
import { navigate } from '@/app/router';
import type { TemplateProps } from '../../registry';
import type { SectionOf, SiteContent, SiteSection } from '../../types';
import { Intro, useIntro } from '../../shared/Intro';
import { Icon } from '../../shared/Icon';
import { playTransition, reducedMotion, useReveal, useScrollProgress, useScrollState } from '../../shared/motion';
import { catalogHref, img, navItems, navVisible, openLabel, scrollToId, srcSet, telHref, visibleSections, waHref, shekel } from '../../shared/helpers';
import { SiteBtn } from '../../shared/SiteBtn';
import { LangSwitch, useSiteUi } from '../../SiteUi';
import {
  About, CatalogBanner, Contact, Faq, Features, Footer, Gallery, Location, Pricing, Process, Reviews, Stats, Team, Testimonials, v,
  type Ctx, type Go, type ToCat,
} from '../food/blocks';

const P = 'bk';
const SPRINKLES = Array.from({ length: 16 }, (_, k) => k);

export default function Bakery({ site }: TemplateProps) {
  const root = useRef<HTMLDivElement>(null);
  const [intro, endIntro] = useIntro(site);
  const sections = visibleSections(site);
  const [menu, setMenu] = useState(false);
  const { t } = useSiteUi();
  useReveal(root);
  useScrollProgress(root);

  useEffect(() => {
    document.body.style.overflow = menu ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [menu]);

  const go: Go = (id) => {
    setMenu(false);
    playTransition('bakery', () => scrollToId(id, 80, true), 520);
  };
  const toCatalog: ToCat = (href) => (e) => {
    if (!href.startsWith('/')) return;
    e.preventDefault();
    playTransition('bakery', () => navigate(href), 520);
  };
  const c: Ctx = { site, go, toCatalog, p: P };

  return (
    <div ref={root} className="bk">
      <a className="skip" href="#main" onClick={(e) => { e.preventDefault(); scrollToId('main'); }}>{t('skip')}</a>
      {intro && <Intro kind="bakery" name={site.brand.name} onDone={endIntro} />}
      <Header {...c} open={menu} onMenu={setMenu} />
      <main id="main">
        {sections.map((s) => <SectionView key={s.id} s={s} c={c} />)}
      </main>
      <Footer {...c} />
    </div>
  );
}

function SectionView({ s, c }: { s: SiteSection; c: Ctx }) {
  switch (s.type) {
    case 'hero': return <Hero s={s} {...c} />;
    case 'about': return <About s={s} p={P} />;
    case 'stats': return <Stats s={s} p={P} />;
    case 'services': return <><Vitrine s={s} site={c.site} /><CatalogBanner {...c} /></>;
    case 'features': return <Features s={s} p={P} />;
    case 'gallery': return <Gallery s={s} p={P} />;
    case 'process': return <Process s={s} p={P} />;
    case 'team': return <Team s={s} p={P} />;
    case 'testimonials': return <Testimonials s={s} p={P} />;
    case 'reviews': return <Reviews s={s} site={c.site} p={P} />;
    case 'faq': return <Faq s={s} p={P} />;
    case 'pricing': return <Pricing s={s} site={c.site} p={P} />;
    case 'location': return <Location s={s} site={c.site} p={P} />;
    case 'contact': return <Contact s={s} site={c.site} p={P} />;
    default: return null;
  }
}

/* ───────── Cabecera con borde festoneado ───────── */
function Header({ site, open, onMenu, go, toCatalog }: Ctx & { open: boolean; onMenu: (v: boolean) => void }) {
  const { scrolled } = useScrollState(24);
  const { t } = useSiteUi();
  const items = navVisible(site) ? navItems(site) : [];
  const cat = catalogHref(site.catalog);
  return (
    <>
      <header className={`bk-head${scrolled ? ' is-solid' : ''}`}>
        <div className="bk-wrap bk-head__row">
          {items.length > 0 ? (
            <button type="button" className="bk-burger" aria-expanded={open} aria-label={open ? t('closeMenu') : t('openMenu')} onClick={() => onMenu(!open)}>
              <i /><i />
            </button>
          ) : <span />}
          <a href="#main" className="bk-logo" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: reducedMotion() ? 'auto' : 'smooth' }); }} aria-label={site.brand.name}>
            {site.brand.logo ? <img src={site.brand.logo} alt="" /> : <span>{site.brand.name}</span>}
            {site.brand.tagline && <small>{site.brand.tagline}</small>}
          </a>
          <div className="bk-head__end">
            <LangSwitch className="bk-lang" />
            {cat ? (
              <a href={cat} onClick={toCatalog(cat)} className="bk-btn bk-btn--sm bk-head__cta"><span>{site.catalog.label}</span></a>
            ) : (
              <SiteBtn site={site} b={site.header?.cta} go={go} toCatalog={toCatalog} className="bk-btn bk-btn--sm bk-head__cta">
                <span>{site.header?.cta?.label}</span>
              </SiteBtn>
            )}
          </div>
        </div>
        {items.length > 0 && (
          <nav className="bk-nav" aria-label={t('sections')}>
            {items.map((i) => <button key={i.id} type="button" onClick={() => go(i.id)}>{i.label}</button>)}
          </nav>
        )}
        <i className="bk-head__progress" aria-hidden="true" />
      </header>
      <div className={`bk-drawer${open ? ' is-open' : ''}`} aria-hidden={!open} inert={!open}>
        <nav aria-label={t('sections')}>
          {items.map((i, k) => (
            <button key={i.id} type="button" style={v({ '--i': k })} onClick={() => go(i.id)}>{i.label}</button>
          ))}
          {cat && <a href={cat} onClick={toCatalog(cat)} style={v({ '--i': items.length })}>{site.catalog.label}</a>}
        </nav>
        <div className="bk-drawer__foot">
          {site.contact.phone && <a href={telHref(site.contact.phone)}><Icon n="phone" size={18} />{site.contact.phone}</a>}
          {waHref(site) && <a href={waHref(site)} target="_blank" rel="noopener noreferrer"><Icon n="whatsapp" size={18} />WhatsApp</a>}
        </div>
      </div>
    </>
  );
}

/* ───────── Portada: ventana en arco y confites ───────── */
function Hero({ s, site, go, toCatalog }: Ctx & { s: SectionOf<'hero'> }) {
  const { t, locale } = useSiteUi();
  const status = openLabel(site.hours, t, locale);
  const pics = s.images;
  const [i, setI] = useState(0);
  const n = pics.length;
  useEffect(() => {
    if (n < 2 || reducedMotion()) return;
    const id = window.setInterval(() => setI((x) => (x + 1) % n), 4600);
    return () => window.clearInterval(id);
  }, [n]);
  const words = s.title.trim().split(/\s+/);
  const last = words.length > 1 ? words.pop() : undefined;
  return (
    <section id={s.id} className="bk-hero">
      <div className="bk-sprinkles" aria-hidden="true">
        {SPRINKLES.map((k) => <i key={k} style={v({ '--k': k, '--x': `${(k * 61) % 100}%`, '--d': `${9 + (k % 5) * 2}s`, '--r': `${(k * 47) % 180}deg` })} />)}
      </div>
      <div className="bk-wrap bk-hero__grid">
        <div className="bk-hero__copy">
          {s.eyebrow && <p className="bk-eyebrow" data-r="">{s.eyebrow}</p>}
          <h1 className="bk-hero__title" data-r="">
            {words.join(' ')}{last && <> <em>{last}<svg viewBox="0 0 200 16" preserveAspectRatio="none" aria-hidden="true"><path d="M2 10 Q 18 2 34 10 T 66 10 T 98 10 T 130 10 T 162 10 T 198 10" /></svg></em></>}
          </h1>
          {s.subtitle && <p className="bk-hero__sub" data-r="">{s.subtitle}</p>}
          <div className="bk-hero__ctas" data-r="">
            <SiteBtn site={site} b={s.primary} go={go} toCatalog={toCatalog} className="bk-btn bk-btn--lg">
              {s.primary?.action === 'whatsapp' && <Icon n="whatsapp" size={18} />}<span>{s.primary?.label}</span>
            </SiteBtn>
            <SiteBtn site={site} b={s.secondary} go={go} toCatalog={toCatalog} className="bk-btn bk-btn--lg bk-btn--ghost">
              <span>{s.secondary?.label}</span>
            </SiteBtn>
          </div>
          {status && <p className={`bk-status ${status.open ? 'is-open' : 'is-closed'}`} data-r=""><i className="bk-dot" />{status.text}</p>}
        </div>
        {n > 0 && (
          <div className="bk-window" data-r="">
            <div className="bk-window__arch">
              {pics.map((p, k) => (
                <img key={k} className={k === i ? 'is-on' : ''} src={img(p.src, 900, 1150)} srcSet={srcSet(p.src, [500, 900, 1300], 1.28)} sizes="(min-width: 900px) 40vw, 86vw" alt={k === i ? p.alt : ''} {...(k === 0 ? { fetchPriority: 'high' as const } : { loading: 'lazy' as const })} />
              ))}
            </div>
            {(s.badges ?? []).slice(0, 2).map((b, k) => <span key={b} className={`bk-stamp bk-stamp--${k}`}>{b}</span>)}
            {n > 1 && (
              <div className="bk-window__dots" role="tablist">
                {pics.map((_, k) => <button key={k} type="button" role="tab" aria-selected={k === i} aria-label={t('photo', { n: k + 1 })} className={k === i ? 'is-on' : ''} onClick={() => setI(k)} />)}
              </div>
            )}
          </div>
        )}
      </div>
      {(s.words?.length ?? 0) > 0 && site.design?.effects?.marquee !== false && (
        <div className="bk-ribbon" aria-hidden="true">
          <div>{[0, 1, 2, 3].map((r) => s.words!.map((w, k) => <span key={`${r}-${k}`}>{w}<Icon n="heart" size={14} /></span>))}</div>
        </div>
      )}
    </section>
  );
}

/* ───────── La vitrina: estantes con platos y etiquetas ───────── */
function Vitrine({ s, site }: { s: SectionOf<'services'>; site: SiteContent }) {
  const { t } = useSiteUi();
  const groups = new Map<string, typeof s.items>();
  for (const it of s.items) {
    const k = it.category || '';
    groups.set(k, [...(groups.get(k) ?? []), it]);
  }
  return (
    <section id={s.id} className="bk-sec bk-vit">
      <div className="bk-wrap">
        <header className="bk-sh bk-sh--center">
          {s.eyebrow && <p className="bk-eyebrow" data-r="">{s.eyebrow}</p>}
          {s.title && <h2 className="bk-title" data-r="">{s.title}</h2>}
          {s.intro && <p className="bk-lead" data-r="">{s.intro}</p>}
        </header>
        {[...groups].map(([cat, items], gi) => (
          <div key={cat || gi} className="bk-shelf">
            {cat && <h3 className="bk-shelf__name" data-r="">{cat}</h3>}
            <ul className="bk-shelf__row">
              {items.map((it, k) => {
                const wa = waHref(site, [['', t('interest', { x: it.name })]]);
                const Tag = wa ? 'a' : 'div';
                return (
                  <li key={it.id} data-r="" style={v({ '--i': Math.min(k, 6), '--sw': `${k % 2 ? 7 : -7}deg` })}>
                    <Tag className="bk-cake" {...(wa ? { href: wa, target: '_blank', rel: 'noopener noreferrer' } : {})}>
                      <span className="bk-cake__plate">
                        {it.image ? <img src={img(it.image.src, 520, 520)} alt={it.image.alt} loading="lazy" /> : <Icon n="heart" size={34} />}
                      </span>
                      {it.price && <span className="bk-cake__tag">{shekel(it.price)}</span>}
                      {it.tags?.[0] && <span className="bk-chip">{it.tags[0]}</span>}
                      <span className="bk-cake__name">{it.name}</span>
                      {it.description && <span className="bk-cake__desc">{it.description}</span>}
                      {it.detail && <span className="bk-cake__detail">{it.detail}</span>}
                      {wa && <span className="bk-cake__cta"><Icon n="whatsapp" size={14} />{s.cta || t('consult')}</span>}
                    </Tag>
                  </li>
                );
              })}
            </ul>
            <i className="bk-shelf__board" aria-hidden="true" />
          </div>
        ))}
      </div>
    </section>
  );
}

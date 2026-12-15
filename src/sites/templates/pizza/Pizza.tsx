/**
 * Plantilla 6 · PIZZERÍA / COMIDA RÁPIDA
 * Alegre y con mucha energía: bordes gruesos y sombras duras, una pizza que gira en la portada,
 * calcomanías que se balancean, cinta a cuadros, la carta como tarjetas con precio en sticker
 * y botón para pedir por WhatsApp, y un banner gigante hacia el pedido online.
 */
import { Fragment, useEffect, useRef, useState } from 'react';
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

const P = 'pz';

export default function Pizza({ site }: TemplateProps) {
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
    playTransition('pizza', () => scrollToId(id, 80, true), 460);
  };
  const toCatalog: ToCat = (href) => (e) => {
    if (!href.startsWith('/')) return;
    e.preventDefault();
    playTransition('pizza', () => navigate(href), 460);
  };
  const c: Ctx = { site, go, toCatalog, p: P };

  return (
    <div ref={root} className="pz">
      <a className="skip" href="#main" onClick={(e) => { e.preventDefault(); scrollToId('main'); }}>{t('skip')}</a>
      {intro && <Intro kind="pizza" name={site.brand.name} onDone={endIntro} />}
      <Header {...c} open={menu} onMenu={setMenu} />
      <main id="main">
        {sections.map((s) => <SectionView key={s.id} s={s} c={c} />)}
      </main>
      <Footer {...c} />
      <OrderDock site={site} toCatalog={toCatalog} />
    </div>
  );
}

function SectionView({ s, c }: { s: SiteSection; c: Ctx }) {
  switch (s.type) {
    case 'hero': return <Hero s={s} {...c} />;
    case 'about': return <About s={s} p={P} />;
    case 'stats': return <Stats s={s} p={P} />;
    case 'services': return <><MenuBoard s={s} site={c.site} /><CatalogBanner {...c} /></>;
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

/* ───────── Cabecera ───────── */
function Header({ site, open, onMenu, go, toCatalog }: Ctx & { open: boolean; onMenu: (v: boolean) => void }) {
  const { scrolled } = useScrollState(24);
  const { t } = useSiteUi();
  const items = navVisible(site) ? navItems(site) : [];
  const cat = catalogHref(site.catalog);
  return (
    <>
      <header className={`pz-head${scrolled ? ' is-solid' : ''}`}>
        <div className="pz-wrap pz-head__row">
          <a href="#main" className="pz-logo" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: reducedMotion() ? 'auto' : 'smooth' }); }} aria-label={site.brand.name}>
            {site.brand.logo ? <img src={site.brand.logo} alt="" /> : <span>{site.brand.name}</span>}
          </a>
          {items.length > 0 && (
            <nav className="pz-nav" aria-label={t('sections')}>
              {items.map((i) => <button key={i.id} type="button" onClick={() => go(i.id)}>{i.label}</button>)}
            </nav>
          )}
          <div className="pz-head__end">
            <LangSwitch className="pz-lang" />
            {cat ? (
              <a href={cat} onClick={toCatalog(cat)} className="pz-btn pz-btn--sm pz-head__cta"><Icon n="cup" size={16} /><span>{site.catalog.label}</span></a>
            ) : (
              <SiteBtn site={site} b={site.header?.cta} go={go} toCatalog={toCatalog} className="pz-btn pz-btn--sm pz-head__cta">
                {site.header?.cta?.action === 'whatsapp' && <Icon n="whatsapp" size={16} />}<span>{site.header?.cta?.label}</span>
              </SiteBtn>
            )}
            {items.length > 0 && (
              <button type="button" className="pz-burger" aria-expanded={open} aria-label={open ? t('closeMenu') : t('openMenu')} onClick={() => onMenu(!open)}>
                <i /><i /><i />
              </button>
            )}
          </div>
        </div>
        <i className="pz-head__progress" aria-hidden="true" />
      </header>
      <div className={`pz-drawer${open ? ' is-open' : ''}`} aria-hidden={!open} inert={!open}>
        <nav aria-label={t('sections')}>
          {items.map((i, k) => (
            <button key={i.id} type="button" style={v({ '--i': k })} onClick={() => go(i.id)}>
              <span>{i.label}</span><Icon n="arrow" size={22} />
            </button>
          ))}
          {cat && <a href={cat} onClick={toCatalog(cat)} style={v({ '--i': items.length })}><span>{site.catalog.label}</span><Icon n="arrow" size={22} /></a>}
        </nav>
        <div className="pz-drawer__foot">
          {site.contact.phone && <a href={telHref(site.contact.phone)}><Icon n="phone" size={18} />{site.contact.phone}</a>}
          {waHref(site) && <a href={waHref(site)} target="_blank" rel="noopener noreferrer"><Icon n="whatsapp" size={18} />WhatsApp</a>}
        </div>
      </div>
    </>
  );
}

/* ───────── Portada: pizza que gira y calcomanías ───────── */
function Hero({ s, site, go, toCatalog }: Ctx & { s: SectionOf<'hero'> }) {
  const { t, locale } = useSiteUi();
  const status = openLabel(site.hours, t, locale);
  const [main, ...rest] = s.images;
  const words = s.title.trim().split(/\s+/);
  const hl = words.length > 1 ? words.length - 1 : -1;
  const ticker = site.design?.effects?.marquee === false ? [] : s.words?.length ? s.words : s.badges ?? [];
  return (
    <section id={s.id} className="pz-hero">
      <div className="pz-wrap pz-hero__grid">
        <div className="pz-hero__copy">
          {s.eyebrow && <p className="pz-tag" data-r="">{s.eyebrow}</p>}
          <h1 className="pz-hero__title" data-r="" dir="auto">
            {words.map((w, k) => (
              <Fragment key={k}>{k > 0 && ' '}<span className={k === hl ? 'pz-hl' : undefined} style={v({ '--i': k })}>{w}</span></Fragment>
            ))}
          </h1>
          {s.subtitle && <p className="pz-hero__sub" data-r="">{s.subtitle}</p>}
          <div className="pz-hero__ctas" data-r="">
            <SiteBtn site={site} b={s.primary} go={go} toCatalog={toCatalog} className="pz-btn pz-btn--lg">
              {s.primary?.action === 'whatsapp' && <Icon n="whatsapp" size={18} />}<span>{s.primary?.label}</span>
            </SiteBtn>
            <SiteBtn site={site} b={s.secondary} go={go} toCatalog={toCatalog} className="pz-btn pz-btn--lg pz-btn--ghost">
              <span>{s.secondary?.label}</span><Icon n="arrow" size={18} />
            </SiteBtn>
          </div>
          {status && <p className={`pz-status ${status.open ? 'is-open' : 'is-closed'}`} data-r=""><i className="pz-dot" />{status.text}</p>}
        </div>
        <div className="pz-hero__art" data-r="">
          {main && (
            <div className="pz-plate">
              <img src={img(main.src, 900, 900)} srcSet={srcSet(main.src, [500, 900, 1300], 1)} sizes="(min-width: 900px) 40vw, 80vw" alt={main.alt} fetchPriority="high" />
            </div>
          )}
          {rest.slice(0, 2).map((im, k) => (
            <span key={k} className={`pz-bubble pz-bubble--${k}`}><img src={img(im.src, 300, 300)} alt={im.alt} loading="lazy" /></span>
          ))}
          {(s.badges ?? []).slice(0, 3).map((b, k) => (
            <span key={b} className={`pz-sticker pz-sticker--${k}`} style={v({ '--i': k })}>{b}</span>
          ))}
        </div>
      </div>
      {ticker.length > 0 && (
        <div className="pz-ticker" aria-hidden="true">
          <div>{[0, 1, 2, 3].map((r) => ticker.map((w, k) => <span key={`${r}-${k}`}>{w}<Icon n="flame" size={18} /></span>))}</div>
        </div>
      )}
    </section>
  );
}

/* ───────── La carta (servicios = platos) ───────── */
function MenuBoard({ s, site }: { s: SectionOf<'services'>; site: SiteContent }) {
  const { t } = useSiteUi();
  const cats = [...new Set(s.items.map((i) => i.category).filter(Boolean) as string[])];
  const [cat, setCat] = useState('');
  const list = s.items.filter((i) => !cat || i.category === cat);
  return (
    <section id={s.id} className="pz-sec pz-menu">
      <div className="pz-wrap">
        <header className="pz-sh pz-sh--center">
          {s.eyebrow && <p className="pz-eyebrow" data-r="">{s.eyebrow}</p>}
          {s.title && <h2 className="pz-title" data-r="">{s.title}</h2>}
          {s.intro && <p className="pz-lead" data-r="">{s.intro}</p>}
        </header>
        {cats.length > 1 && (
          <div className="pz-tabs" role="toolbar" aria-label={t('filter')} data-r="">
            <button type="button" aria-pressed={!cat} className={!cat ? 'is-on' : ''} onClick={() => setCat('')}>{t('all')}</button>
            {cats.map((c) => <button key={c} type="button" aria-pressed={cat === c} className={cat === c ? 'is-on' : ''} onClick={() => setCat(c)}>{c}</button>)}
          </div>
        )}
        <ul className="pz-menu__grid" key={cat}>
          {list.map((it, k) => {
            const wa = waHref(site, [['', t('interest', { x: it.name })]]);
            return (
              <li key={it.id} className="pz-dish" style={v({ '--i': Math.min(k, 8) })}>
                <div className="pz-dish__img">
                  {it.image ? <img src={img(it.image.src, 700, 560)} srcSet={srcSet(it.image.src, [400, 700, 1000], 0.8)} sizes="(min-width: 900px) 30vw, 90vw" alt={it.image.alt} loading="lazy" /> : <span className="pz-dish__ph"><Icon n="flame" size={30} /></span>}
                  {it.price && <span className="pz-price">{shekel(it.price)}</span>}
                  {it.tags?.[0] && <span className="pz-chip">{it.tags[0]}</span>}
                </div>
                <div className="pz-dish__body">
                  {it.category && <p className="pz-dish__cat">{it.category}</p>}
                  <h3>{it.name}</h3>
                  {it.description && <p className="pz-dish__desc">{it.description}</p>}
                  <div className="pz-dish__foot">
                    {it.detail && <span className="pz-dish__detail">{it.detail}</span>}
                    {wa && <a className="pz-btn pz-btn--sm" href={wa} target="_blank" rel="noopener noreferrer"><Icon n="whatsapp" size={15} /><span>{s.cta || t('consult')}</span></a>}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/* ───────── Botón fijo para pedir (al menú online) ───────── */
function OrderDock({ site, toCatalog }: { site: SiteContent; toCatalog: ToCat }) {
  const { scrolled } = useScrollState(500);
  const cat = catalogHref(site.catalog);
  if (!cat) return null;
  return (
    <a href={cat} onClick={toCatalog(cat)} className={`pz-dock${scrolled ? ' is-on' : ''}`} aria-hidden={!scrolled} tabIndex={scrolled ? 0 : -1}>
      <span className="pz-dock__slice" aria-hidden="true" />
      <span>{site.catalog.label}</span>
    </a>
  );
}

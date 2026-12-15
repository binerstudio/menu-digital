/**
 * Plantilla 4 · VIDRIERA (comercio local)
 * Una vidriera moderna y luminosa: portada con una pila de fotos que se recorre como
 * productos en un estante, sellos de confianza (reseñas, abierto ahora), servicios como
 * vitrina deslizable con filtros y botón de consulta, banner al catálogo/menú online,
 * reseñas que corren en dos cintas y un formulario de consulta con opciones en chips.
 */
import { Intro, useIntro } from '../../shared/Intro';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { navigate } from '@/app/router';
import type { TemplateProps } from '../../registry';
import type { SectionOf, SiteContent, SiteSection } from '../../types';
import { Icon, Stars } from '../../shared/Icon';
import { playTransition, reducedMotion, useCountUp, useInView, useReveal, useScrollProgress, useScrollState } from '../../shared/motion';
import {
  catalogHref, img, instagramHref, mapEmbed, mapLink, mapQuery, navItems, navVisible, openLabel, pad2, scrollToId, srcSet, telHref,
  visibleSections, waHref, weekRows, shekel } from '../../shared/helpers';
import { SiteBtn } from '../../shared/SiteBtn';
import { AdminLink, LangSwitch, useSiteUi } from '../../SiteUi';
import { numberLocale } from '../../i18n/strings';

const v = (o: Record<string, string | number>) => o as CSSProperties;
type Go = (id: string) => void;
type ToCat = (h: string) => (e: React.MouseEvent) => void;
type Ctx = { site: SiteContent; go: Go; toCatalog: ToCat };

export default function Showcase({ site }: TemplateProps) {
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
    playTransition('show', () => scrollToId(id, 76, true), 460);
  };
  const toCatalog: ToCat = (href) => (e) => {
    if (!href.startsWith('/')) return;
    e.preventDefault();
    playTransition('show', () => navigate(href), 460);
  };

  return (
    <div ref={root} className="sc">
      <a className="skip" href="#main" onClick={(e) => { e.preventDefault(); scrollToId('main'); }}>{t('skip')}</a>
      {intro && <Intro kind="showcase" name={site.brand.name} onDone={endIntro} />}
      <Header site={site} open={menu} onMenu={setMenu} go={go} toCatalog={toCatalog} />
      <main id="main">
        {sections.map((s) => <SectionView key={s.id} s={s} site={site} go={go} toCatalog={toCatalog} />)}
      </main>
      <Footer site={site} go={go} toCatalog={toCatalog} />
    </div>
  );
}

function SectionView({ s, ...c }: Ctx & { s: SiteSection }) {
  switch (s.type) {
    case 'hero': return <Hero s={s} {...c} />;
    case 'about': return <About s={s} />;
    case 'stats': return <Stats s={s} />;
    case 'services': return <><Showroom s={s} site={c.site} /><CatalogBanner {...c} /></>;
    case 'features': return <Features s={s} />;
    case 'gallery': return <Gallery s={s} />;
    case 'process': return <Process s={s} />;
    case 'team': return <Team s={s} />;
    case 'testimonials': return <Testimonials s={s} />;
    case 'reviews': return <Reviews s={s} site={c.site} />;
    case 'faq': return <Faq s={s} />;
    case 'pricing': return <Pricing s={s} site={c.site} />;
    case 'location': return <Location s={s} site={c.site} />;
    case 'contact': return <Contact s={s} site={c.site} />;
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
      <header className={`sc-head${scrolled ? ' is-solid' : ''}`}>
        <div className="sc-wrap sc-head__row">
          <a href="#main" className="sc-logo" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: reducedMotion() ? 'auto' : 'smooth' }); }} aria-label={site.brand.name}>
            {site.brand.logo ? <img src={site.brand.logo} alt="" /> : <span>{site.brand.name}</span>}
          </a>
          {items.length > 0 && (
            <nav className="sc-nav" aria-label={t('sections')}>
              {items.map((i) => <button key={i.id} type="button" onClick={() => go(i.id)}>{i.label}</button>)}
              {cat && <a href={cat} onClick={toCatalog(cat)} className="sc-nav__cat">{site.catalog.label}</a>}
            </nav>
          )}
          <div className="sc-head__end">
            <LangSwitch className="sc-lang" />
            <SiteBtn site={site} b={site.header?.cta} go={go} toCatalog={toCatalog} className="sc-btn sc-btn--sm sc-head__cta">
              {site.header?.cta?.action === 'whatsapp' && <Icon n="whatsapp" size={16} />}<span>{site.header?.cta?.label}</span>
            </SiteBtn>
            {items.length > 0 && (
              <button type="button" className="sc-burger" aria-expanded={open} aria-label={open ? t('closeMenu') : t('openMenu')} onClick={() => onMenu(!open)}>
                <i /><i />
              </button>
            )}
          </div>
        </div>
        <i className="sc-head__progress" aria-hidden="true" />
      </header>
      <div className={`sc-drawer${open ? ' is-open' : ''}`} aria-hidden={!open} inert={!open}>
        <nav aria-label={t('sections')}>
          {items.map((i, k) => (
            <button key={i.id} type="button" style={v({ '--i': k })} onClick={() => go(i.id)}>
              <span>{i.label}</span><Icon n="arrow" size={20} />
            </button>
          ))}
          {cat && <a href={cat} onClick={toCatalog(cat)} style={v({ '--i': items.length })}><span>{site.catalog.label}</span><Icon n="arrow" size={20} /></a>}
        </nav>
        <div className="sc-drawer__foot">
          {site.contact.phone && <a href={telHref(site.contact.phone)}><Icon n="phone" size={18} />{site.contact.phone}</a>}
          {waHref(site) && <a href={waHref(site)} target="_blank" rel="noopener noreferrer"><Icon n="whatsapp" size={18} />WhatsApp</a>}
        </div>
      </div>
    </>
  );
}

/* ───────── Piezas comunes ───────── */
function Head({ s, center }: { s: { eyebrow?: string; title?: string; intro?: string }; center?: boolean }) {
  if (!s.eyebrow && !s.title && !s.intro) return null;
  return (
    <header className={`sc-sh${center ? ' sc-sh--center' : ''}`}>
      {s.eyebrow && <p className="sc-eyebrow" data-r="">{s.eyebrow}</p>}
      {s.title && <h2 className="sc-title" data-r="">{s.title}</h2>}
      {s.intro && <p className="sc-lead" data-r="">{s.intro}</p>}
    </header>
  );
}

function Lightbox({ items, index, onIndex, onClose }: { items: { src: string; alt: string; caption?: string }[]; index: number; onIndex: (k: number) => void; onClose: () => void }) {
  const n = items.length;
  const { t } = useSiteUi();
  const touch = useRef(0);
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onIndex((index + 1) % n);
      if (e.key === 'ArrowLeft') onIndex((index - 1 + n) % n);
    };
    window.addEventListener('keydown', key);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', key);
    };
  }, [index, n, onClose, onIndex]);
  const it = items[index];
  return (
    <div className="sc-lb" role="dialog" aria-modal="true" aria-label={t('viewer')}
      onTouchStart={(e) => { touch.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => { const d = e.changedTouches[0].clientX - touch.current; if (Math.abs(d) > 50) onIndex((index + (d < 0 ? 1 : -1) + n) % n); }}>
      <button type="button" className="sc-lb__scrim" onClick={onClose} aria-label={t('close')} tabIndex={-1} />
      <figure key={index}>
        <img src={img(it.src, 1600)} alt={it.alt} />
        <figcaption>{index + 1} / {n}{it.caption ? ` · ${it.caption}` : ''}</figcaption>
      </figure>
      <button type="button" className="sc-round sc-lb__close" onClick={onClose} aria-label={t('close')} autoFocus><Icon n="close" size={20} /></button>
      {n > 1 && <>
        <button type="button" className="sc-round sc-lb__prev" onClick={() => onIndex((index - 1 + n) % n)} aria-label={t('prev')}><Icon n="arrow" size={20} className="sc-flip" /></button>
        <button type="button" className="sc-round sc-lb__next" onClick={() => onIndex((index + 1) % n)} aria-label={t('next')}><Icon n="arrow" size={20} /></button>
      </>}
    </div>
  );
}

/* ───────── Portada: estante de fotos ───────── */
function Hero({ s, site, go, toCatalog }: Ctx & { s: SectionOf<'hero'> }) {
  const { t, locale } = useSiteUi();
  const pics = s.images;
  const n = pics.length;
  const [i, setI] = useState(0);
  const [pause, setPause] = useState(false);
  const touch = useRef(0);
  const status = openLabel(site.hours, t, locale);
  useEffect(() => {
    if (n < 2 || pause || reducedMotion()) return;
    const id = window.setInterval(() => setI((x) => (x + 1) % n), 4200);
    return () => window.clearInterval(id);
  }, [n, pause]);
  const words = s.title.split(' ');
  const last = words.pop();
  const ticker = site.design?.effects?.marquee === false ? [] : s.words?.length ? s.words : s.badges ?? [];
  return (
    <section id={s.id} className="sc-hero">
      <div className="sc-wrap sc-hero__grid">
        <div className="sc-hero__copy">
          {s.eyebrow && <p className="sc-pill" data-r=""><i />{s.eyebrow}</p>}
          <h1 className="sc-hero__title" data-r="">{words.join(' ')} <span className="sc-hl">{last}</span></h1>
          {s.subtitle && <p className="sc-hero__sub" data-r="">{s.subtitle}</p>}
          <div className="sc-hero__ctas" data-r="">
            <SiteBtn site={site} b={s.primary} go={go} toCatalog={toCatalog} className="sc-btn sc-btn--lg">
              {s.primary?.action === 'whatsapp' && <Icon n="whatsapp" size={18} />}<span>{s.primary?.label}</span>
            </SiteBtn>
            <SiteBtn site={site} b={s.secondary} go={go} toCatalog={toCatalog} className="sc-btn sc-btn--lg sc-btn--ghost">
              <span>{s.secondary?.label}</span><Icon n="arrow" size={18} />
            </SiteBtn>
          </div>
          <ul className="sc-trust" data-r="">
            {site.contact.rating ? (
              <li><Stars value={Math.round(site.contact.rating)} size={14} className="sc-stars" /><b>{site.contact.rating.toFixed(1)}</b>{site.contact.reviewCount ? <span>{t('reviewsCount', { n: site.contact.reviewCount.toLocaleString(numberLocale(locale)) })}</span> : null}</li>
            ) : null}
            {status && <li className={status.open ? 'is-open' : 'is-closed'}><i className="sc-dot" />{status.text}</li>}
            {site.contact.city && <li><Icon n="pin" size={15} />{site.contact.city}</li>}
          </ul>
        </div>
        {n > 0 && (
          <div className="sc-stage" data-r="" onPointerEnter={() => setPause(true)} onPointerLeave={() => setPause(false)}
            onTouchStart={(e) => { touch.current = e.touches[0].clientX; setPause(true); }}
            onTouchEnd={(e) => { const d = e.changedTouches[0].clientX - touch.current; if (Math.abs(d) > 40) setI((x) => (x + (d < 0 ? 1 : -1) + n) % n); }}>
            <div className="sc-stage__cards" aria-roledescription="carousel" aria-label={t('heroPhotos')}>
              {pics.map((p, k) => {
                const pos = (k - i + n) % n;
                return (
                  <figure key={k} className={`sc-card${pos === 0 ? ' is-front' : ''}${pos >= 3 ? ' is-hidden' : ''}`} style={v({ '--pos': Math.min(pos, 3) })} aria-hidden={pos !== 0}>
                    <img src={img(p.src, 900, 1100)} srcSet={srcSet(p.src, [500, 900, 1300], 1.22)} sizes="(min-width: 900px) 40vw, 80vw" alt={p.alt} {...(k === 0 ? { fetchPriority: 'high' as const } : { loading: 'lazy' as const })} />
                    {p.alt && <figcaption>{p.alt}</figcaption>}
                  </figure>
                );
              })}
            </div>
            <i className="sc-stage__shelf" aria-hidden="true" />
            {n > 1 && (
              <div className="sc-dots" role="tablist">
                {pics.map((_, k) => <button key={k} type="button" role="tab" aria-selected={k === i} aria-label={t('photo', { n: k + 1 })} className={k === i ? 'is-on' : ''} onClick={() => setI(k)} />)}
              </div>
            )}
          </div>
        )}
      </div>
      {ticker.length > 0 && (
        <div className="sc-ticker" aria-hidden="true">
          <div>{[0, 1, 2, 3].map((r) => ticker.map((w, k) => <span key={`${r}-${k}`}>{w}<Icon n="sparkle" size={14} /></span>))}</div>
        </div>
      )}
    </section>
  );
}

/* ───────── Nosotros ───────── */
function About({ s }: { s: SectionOf<'about'> }) {
  const [a, b] = s.images;
  return (
    <section id={s.id} className="sc-sec sc-about">
      <div className="sc-wrap sc-about__grid">
        <div className="sc-about__pics" data-p="">
          {a && <div className="sc-about__a" data-r=""><img src={img(a.src, 800, 1000)} srcSet={srcSet(a.src, [400, 800, 1200], 1.25)} sizes="(min-width: 900px) 34vw, 80vw" alt={a.alt} loading="lazy" /></div>}
          {b && <div className="sc-about__b" data-r=""><img src={img(b.src, 600, 600)} alt={b.alt} loading="lazy" /></div>}
        </div>
        <div className="sc-about__text">
          <Head s={s} />
          {s.paragraphs.map((p, k) => <p key={k} className="sc-p" data-r="">{p}</p>)}
          {s.highlights && s.highlights.length > 0 && (
            <ul className="sc-checks" data-r="">{s.highlights.map((h) => <li key={h}><Icon n="check" size={16} />{h}</li>)}</ul>
          )}
          {s.quote && (
            <blockquote className="sc-quote" data-r="">
              <p>“{s.quote}”</p>
              {s.signature && <cite>— {s.signature}</cite>}
            </blockquote>
          )}
        </div>
      </div>
    </section>
  );
}

/* ───────── Números ───────── */
function Num({ it, run }: { it: SectionOf<'stats'>['items'][number]; run: boolean }) {
  const { locale } = useSiteUi();
  const val = useCountUp(it.value, run, it.decimals ?? 0, 1600, numberLocale(locale));
  return <li><strong>{it.prefix}{val}<span>{it.suffix}</span></strong><p>{it.label}</p></li>;
}
function Stats({ s }: { s: SectionOf<'stats'> }) {
  const [ref, inView] = useInView<HTMLUListElement>();
  const { t } = useSiteUi();
  return (
    <section id={s.id} className="sc-stats" aria-label={s.title ?? t('stats')}>
      <ul ref={ref} className={`sc-wrap${inView ? ' in' : ''}`}>
        {s.items.map((it) => <Num key={it.id} it={it} run={inView} />)}
      </ul>
    </section>
  );
}

/* ───────── Vitrina (servicios / productos) ───────── */
function Showroom({ s, site }: { s: SectionOf<'services'>; site: SiteContent }) {
  const { t } = useSiteUi();
  const cats = [...new Set(s.items.map((i) => i.category).filter(Boolean) as string[])];
  const [cat, setCat] = useState('');
  const track = useRef<HTMLDivElement>(null);
  const list = s.items.filter((i) => !cat || i.category === cat);
  const scroll = (dir: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>('.sc-prod');
    const rtl = document.documentElement.dir === 'rtl' || getComputedStyle(el).direction === 'rtl';
    el.scrollBy({ left: (card?.offsetWidth ?? 300) * 1.05 * dir * (rtl ? -1 : 1), behavior: reducedMotion() ? 'auto' : 'smooth' });
  };
  useEffect(() => {
    track.current?.scrollTo({ left: 0 });
  }, [cat]);
  return (
    <section id={s.id} className="sc-sec sc-show">
      <div className="sc-wrap">
        <div className="sc-show__head">
          <Head s={s} />
          {s.items.length > 2 && (
            <div className="sc-arrows">
              <button type="button" className="sc-round" onClick={() => scroll(-1)} aria-label={t('prev')}><Icon n="arrow" size={18} className="sc-flip" /></button>
              <button type="button" className="sc-round" onClick={() => scroll(1)} aria-label={t('next')}><Icon n="arrow" size={18} /></button>
            </div>
          )}
        </div>
        {cats.length > 1 && (
          <div className="sc-tabs" role="toolbar" aria-label={t('filter')} data-r="">
            <button type="button" aria-pressed={!cat} className={!cat ? 'is-on' : ''} onClick={() => setCat('')}>{t('all')}</button>
            {cats.map((c) => <button key={c} type="button" aria-pressed={cat === c} className={cat === c ? 'is-on' : ''} onClick={() => setCat(c)}>{c}</button>)}
          </div>
        )}
      </div>
      <div className="sc-track" ref={track} key={cat}>
        {list.map((it, k) => {
          const wa = waHref(site, [['', t('interest', { x: it.name })]]);
          return (
            <article key={it.id} className="sc-prod" style={v({ '--i': Math.min(k, 8) })}>
              <div className="sc-prod__img">
                {it.image ? <img src={img(it.image.src, 700, 860)} srcSet={srcSet(it.image.src, [400, 700, 1000], 1.23)} sizes="(min-width: 900px) 24vw, 70vw" alt={it.image.alt} loading="lazy" /> : <span className="sc-prod__ph"><Icon n="image" size={28} /></span>}
                {it.tags?.[0] && <span className="sc-chip">{it.tags[0]}</span>}
              </div>
              <div className="sc-prod__body">
                {it.category && <p className="sc-prod__cat">{it.category}</p>}
                <h3>{it.name}</h3>
                {it.description && <p className="sc-prod__desc">{it.description}</p>}
                <div className="sc-prod__foot">
                  <div>
                    {it.price && <strong>{shekel(it.price)}</strong>}
                    {it.detail && <span>{it.detail}</span>}
                  </div>
                  {wa && <a className="sc-btn sc-btn--sm" href={wa} target="_blank" rel="noopener noreferrer"><Icon n="whatsapp" size={15} /><span>{s.cta || t('consult')}</span></a>}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

function CatalogBanner({ site, toCatalog }: Ctx) {
  const { t } = useSiteUi();
  const href = catalogHref(site.catalog);
  if (!href) return null;
  return (
    <aside className="sc-wrap">
      <div className="sc-banner" data-r="">
        <div>
          <p className="sc-eyebrow">{t('catalogKicker')}</p>
          <h2>{t('catalogTitle')}</h2>
          <p>{t('catalogText')}</p>
        </div>
        <a className="sc-btn sc-btn--lg sc-btn--invert" href={href} onClick={toCatalog(href)}><span>{site.catalog.label}</span><Icon n="arrow" size={18} /></a>
        <i aria-hidden="true" /><i aria-hidden="true" />
      </div>
    </aside>
  );
}

/* ───────── Ventajas ───────── */
function Features({ s }: { s: SectionOf<'features'> }) {
  return (
    <section id={s.id} className="sc-sec sc-feat">
      <div className="sc-wrap">
        <Head s={s} center />
        <ul className="sc-feat__grid">
          {s.items.map((f, k) => (
            <li key={f.id} data-r="" style={v({ '--i': k })}>
              <span className="sc-feat__ico">{f.icon ? <Icon n={f.icon} size={24} /> : <Icon n="check" size={22} />}</span>
              <h3>{f.title}</h3>
              <p>{f.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ───────── Galería ───────── */
function Gallery({ s }: { s: SectionOf<'gallery'> }) {
  const [box, setBox] = useState<number | null>(null);
  const { t } = useSiteUi();
  return (
    <section id={s.id} className="sc-sec sc-gal">
      <div className="sc-wrap">
        <Head s={s} />
        <ul className="sc-gal__grid">
          {s.items.map((it, k) => (
            <li key={it.id} className={k % 5 === 0 ? 'is-big' : ''} data-r="" style={v({ '--i': k % 6 })}>
              <button type="button" onClick={() => setBox(k)} aria-label={t('enlarge', { x: it.caption ?? it.alt })}>
                <img src={img(it.src, k % 5 === 0 ? 1000 : 600, k % 5 === 0 ? 1000 : 600)} alt={it.alt} loading="lazy" />
                {it.caption && <span>{it.caption}</span>}
              </button>
            </li>
          ))}
        </ul>
      </div>
      {box != null && <Lightbox items={s.items} index={box} onIndex={setBox} onClose={() => setBox(null)} />}
    </section>
  );
}

/* ───────── Pasos ───────── */
function Process({ s }: { s: SectionOf<'process'> }) {
  return (
    <section id={s.id} className="sc-sec sc-proc">
      <div className="sc-wrap">
        <Head s={s} />
        <ol className="sc-steps" data-p="">
          {s.items.map((it, k) => (
            <li key={it.id} data-r="" style={v({ '--i': k })}>
              <span className="sc-steps__n">{pad2(k + 1)}</span>
              <h3>{it.title}</h3>
              <p>{it.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ───────── Equipo ───────── */
function Team({ s }: { s: SectionOf<'team'> }) {
  return (
    <section id={s.id} className="sc-sec sc-team">
      <div className="sc-wrap">
        <Head s={s} />
        <ul className="sc-team__grid">
          {s.items.map((m, k) => (
            <li key={m.id} data-r="" style={v({ '--i': k })}>
              <div className="sc-team__img"><img src={img(m.image.src, 500, 600)} alt={m.image.alt} loading="lazy" /></div>
              <h3>{m.name}</h3>
              <p className="sc-team__role">{m.role}</p>
              <p className="sc-team__bio">{m.bio}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ───────── Opiniones: dos cintas en movimiento ───────── */
function Testimonials({ s }: { s: SectionOf<'testimonials'> }) {
  const half = Math.ceil(s.items.length / 2);
  const rows = s.items.length > 3 ? [s.items.slice(0, half), s.items.slice(half)] : [s.items];
  const card = (q: SectionOf<'testimonials'>['items'][number], k: string) => (
    <figure key={k} className="sc-review">
      <Stars value={q.rating ?? 5} size={14} className="sc-stars" />
      <blockquote>{q.quote}</blockquote>
      <figcaption><b>{q.name}</b>{q.detail && <span>{q.detail}</span>}</figcaption>
    </figure>
  );
  return (
    <section id={s.id} className="sc-sec sc-testi">
      <div className="sc-wrap"><Head s={s} center /></div>
      <div className="sc-belts">
        {rows.map((r, ri) => (
          <div key={ri} className={`sc-belt${ri ? ' sc-belt--rev' : ''}`} style={v({ '--dur': `${Math.max(24, r.length * 9)}s` })}>
            <div>{r.map((q) => card(q, `a${q.id}`))}{r.map((q) => card(q, `b${q.id}`))}</div>
          </div>
        ))}
      </div>
    </section>
  );
}

function Reviews({ s, site }: { s: SectionOf<'reviews'>; site: SiteContent }) {
  const { t, locale } = useSiteUi();
  const url = site.contact.reviewsUrl?.trim();
  return (
    <section id={s.id} className="sc-wrap sc-rev">
      <div className="sc-rev__card" data-r="">
        <div className="sc-rev__score">
          <strong>{site.contact.rating ? site.contact.rating.toFixed(1) : '5.0'}</strong>
          <Stars value={5} size={18} className="sc-stars" />
          {site.contact.reviewCount ? <span>{t('reviewsOnGoogle', { n: site.contact.reviewCount.toLocaleString(numberLocale(locale)) })}</span> : <span>{t('reviewsStamp')}</span>}
        </div>
        <div>
          {s.title && <h2 className="sc-title sc-title--sm">{s.title}</h2>}
          <p className="sc-p">{s.text}</p>
        </div>
        {url?.startsWith('http') && <a className="sc-btn" href={url} target="_blank" rel="noopener noreferrer"><span>{s.button}</span><Icon n="external" size={16} /></a>}
      </div>
    </section>
  );
}

/* ───────── Preguntas ───────── */
function Faq({ s }: { s: SectionOf<'faq'> }) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section id={s.id} className="sc-sec sc-faq">
      <div className="sc-wrap sc-faq__grid">
        <Head s={s} />
        <ul>
          {s.items.map((f, k) => (
            <li key={f.id} className={open === k ? 'is-open' : ''} data-r="">
              <button type="button" aria-expanded={open === k} aria-controls={`${s.id}-${k}`} onClick={() => setOpen(open === k ? null : k)}>
                <span>{f.q}</span><Icon n="plus" size={18} />
              </button>
              <div className="acc__panel" id={`${s.id}-${k}`} role="region"><div><p>{f.a}</p></div></div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ───────── Planes ───────── */
function Pricing({ s, site }: { s: SectionOf<'pricing'>; site: SiteContent }) {
  const { t } = useSiteUi();
  return (
    <section id={s.id} className="sc-sec sc-price">
      <div className="sc-wrap">
        <Head s={s} center />
        <ul className="sc-price__grid">
          {s.plans.map((p, k) => {
            const wa = waHref(site, [['', t('interestPlan', { x: p.name })]]);
            return (
              <li key={p.id} className={p.highlight ? 'is-hl' : ''} data-r="" style={v({ '--i': k })}>
                {p.badge && <span className="sc-chip">{p.badge}</span>}
                <h3>{p.name}</h3>
                <p className="sc-price__amt"><strong>{shekel(p.price)}</strong> <span>{p.period}</span></p>
                {p.description && <p className="sc-price__desc">{p.description}</p>}
                <ul>{p.features.map((f) => <li key={f}><Icon n="check" size={15} />{f}</li>)}</ul>
                {wa && <a className={`sc-btn${p.highlight ? '' : ' sc-btn--ghost'}`} href={wa} target="_blank" rel="noopener noreferrer"><span>{t('choose', { x: p.name })}</span></a>}
              </li>
            );
          })}
        </ul>
        {s.note && <p className="sc-note">{s.note}</p>}
      </div>
    </section>
  );
}

/* ───────── Ubicación ───────── */
function Location({ s, site }: { s: SectionOf<'location'>; site: SiteContent }) {
  const { t, locale } = useSiteUi();
  const q = mapQuery(site);
  const status = openLabel(site.hours, t, locale);
  return (
    <section id={s.id} className="sc-sec sc-loc">
      <div className="sc-wrap">
        <Head s={s} />
        <div className="sc-loc__grid">
          <div className="sc-loc__map" data-r="">{q && <iframe src={mapEmbed(q, locale)} title={site.contact.address} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />}</div>
          <div className="sc-loc__card" data-r="">
            {status && <p className={`sc-status ${status.open ? 'is-open' : 'is-closed'}`}><i className="sc-dot" />{status.text}</p>}
            <p className="sc-loc__addr"><Icon n="pin" size={18} />{site.contact.address}</p>
            {s.text && <p className="sc-p">{s.text}</p>}
            <dl className="sc-hours">
              {weekRows(site.hours, locale).map((r) => (
                <div key={r.day} className={r.today ? 'is-today' : ''}><dt>{r.name}</dt><dd dir="ltr">{r.h ? `${r.h.open} – ${r.h.close}` : t('closed')}</dd></div>
              ))}
            </dl>
            <div className="sc-loc__btns">
              {q && <a className="sc-btn" href={mapLink(site)} target="_blank" rel="noopener noreferrer"><Icon n="pin" size={16} /><span>{t('directions')}</span></a>}
              {site.contact.phone && <a className="sc-btn sc-btn--ghost" href={telHref(site.contact.phone)}><Icon n="phone" size={16} /><span>{t('call')}</span></a>}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ───────── Consulta con opciones ───────── */
function Contact({ s, site }: { s: SectionOf<'contact'>; site: SiteContent }) {
  const { t } = useSiteUi();
  const qs = s.questions ?? [];
  const [ans, setAns] = useState<string[]>(() => qs.map(() => ''));
  const wa = waHref(site, qs.map((q, k) => [q.label, ans[k] ?? ''] as [string, string]));
  return (
    <section id={s.id} className="sc-sec sc-contact">
      <div className="sc-wrap">
        <div className="sc-contact__card" data-r="">
          <Head s={s} />
          <p className="sc-lead">{s.text}</p>
          {qs.map((q, k) => (
            <fieldset key={q.id} className="sc-q">
              <legend>{q.label.replace(/:$/, '')}</legend>
              <div>
                {q.options.map((o) => (
                  <button key={o} type="button" aria-pressed={ans[k] === o} className={ans[k] === o ? 'is-on' : ''} onClick={() => setAns((a) => a.map((x, j) => (j === k ? (x === o ? '' : o) : x)))}>
                    {ans[k] === o && <Icon n="check" size={14} />}{o}
                  </button>
                ))}
              </div>
            </fieldset>
          ))}
          {wa && <a className="sc-btn sc-btn--lg sc-btn--wa" href={wa} target="_blank" rel="noopener noreferrer"><Icon n="whatsapp" size={20} /><span>{s.button}</span></a>}
          <p className="sc-note">{t('waNote')}</p>
          <div className="sc-contact__alt">
            {site.contact.phone && <a href={telHref(site.contact.phone)}><Icon n="phone" size={16} />{site.contact.phone}</a>}
            {site.contact.email && <a href={`mailto:${site.contact.email}`}><Icon n="mail" size={16} />{site.contact.email}</a>}
            {site.contact.instagram && <a href={instagramHref(site.contact.instagram)} target="_blank" rel="noopener noreferrer"><Icon n="instagram" size={16} />@{site.contact.instagram}</a>}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ───────── Pie ───────── */
function Footer({ site, go, toCatalog }: Ctx) {
  const { t, locale } = useSiteUi();
  const items = navItems(site);
  const cat = catalogHref(site.catalog);
  const today = weekRows(site.hours, locale).find((r) => r.today);
  return (
    <footer className="sc-foot">
      <div className="sc-wrap sc-foot__grid">
        <div>
          <p className="sc-foot__brand">{site.brand.logo ? <img src={site.brand.logo} alt="" /> : null}{site.brand.name}</p>
          <p>{site.brand.description}</p>
          {site.footer?.text && <p className="sc-note">{site.footer.text}</p>}
          {site.footer?.showHours !== false && today && <p className="sc-note">{t('todayHours', { h: today.h ? `${today.h.open} – ${today.h.close}` : t('closed') })}</p>}
        </div>
        {items.length > 0 && (
          <div>
            <p className="sc-foot__h">{t('sections')}</p>
            <ul>{items.map((i) => <li key={i.id}><button type="button" onClick={() => go(i.id)}>{i.label}</button></li>)}</ul>
          </div>
        )}
        <div>
          <p className="sc-foot__h">{t('contact')}</p>
          <ul>
            {site.contact.address && <li>{site.contact.address}</li>}
            {site.contact.phone && <li><a href={telHref(site.contact.phone)}>{site.contact.phone}</a></li>}
            {site.contact.email && <li><a href={`mailto:${site.contact.email}`}>{site.contact.email}</a></li>}
            {cat && <li><a href={cat} onClick={toCatalog(cat)}>{site.catalog.label} →</a></li>}
            {site.footer?.links?.map((l) => <li key={l.id}><a href={l.url} target={/^https?:/.test(l.url) ? '_blank' : undefined} rel="noopener noreferrer">{l.label}</a></li>)}
          </ul>
          <div className="sc-social">
            {site.contact.instagram && <a href={instagramHref(site.contact.instagram)} target="_blank" rel="noopener noreferrer" aria-label="Instagram"><Icon n="instagram" size={18} /></a>}
            {site.contact.facebook && <a href={`https://facebook.com/${site.contact.facebook}`} target="_blank" rel="noopener noreferrer" aria-label="Facebook"><Icon n="facebook" size={18} /></a>}
            {site.contact.tiktok && <a href={`https://tiktok.com/@${site.contact.tiktok}`} target="_blank" rel="noopener noreferrer" aria-label="TikTok"><Icon n="tiktok" size={18} /></a>}
            {site.contact.others?.map((o) => <a key={o.id} href={o.url} target="_blank" rel="noopener noreferrer">{o.name}</a>)}
          </div>
        </div>
      </div>
      <div className="sc-wrap sc-foot__bar">
        <span>© {new Date().getFullYear()} {site.brand.name}</span>
        <span>{t('design')} · <a href="https://instagram.com/yair.rosenstein" target="_blank" rel="noopener noreferrer">RosenStudio</a></span>
        <AdminLink />
      </div>
    </footer>
  );
}

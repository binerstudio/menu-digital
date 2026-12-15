/**
 * Plantilla 3 · EDITORIAL / INTERACTIVA
 * Una revista digital: cabecera tipo periódico, índice como sumario, portada con collage
 * asimétrico, capítulos numerados, el color de la página cambia entre capítulos,
 * lista de servicios con imagen flotante, galería filtrable con reacomodo animado y
 * visor, mazo de cartas para testimonios y una frase para completar como contacto.
 */
import { Intro, useIntro } from '../../shared/Intro';
import { Fragment, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { navigate } from '@/app/router';
import type { TemplateProps } from '../../registry';
import type { SectionOf, SiteContent, SiteSection, SiteSectionType } from '../../types';
import { Icon, Stars } from '../../shared/Icon';
import { finePointer, playTransition, reducedMotion, useCountUp, useInView, useReveal, useScrollProgress, useScrollState } from '../../shared/motion';
import {
  catalogHref, img, instagramHref, mapEmbed, mapLink, mapQuery, navItems, navVisible, openLabel, pad2, scrollToId, srcSet, telHref,
  visibleSections, waHref, weekRows, shekel } from '../../shared/helpers';
import { SiteBtn } from '../../shared/SiteBtn';
import { AdminLink, LangSwitch, useSiteUi } from '../../SiteUi';
import { numberLocale } from '../../i18n/strings';

const v = (o: Record<string, string | number>) => o as CSSProperties;
type Go = (id: string) => void;

/** Color de cada capítulo: la página "cambia de papel" al pasar de uno a otro. */
const TONE: Partial<Record<SiteSectionType, 'paper' | 'ink' | 'clay'>> = {
  stats: 'clay', features: 'ink', process: 'ink', testimonials: 'clay', contact: 'ink',
};
const UNNUMBERED: SiteSectionType[] = ['hero', 'stats', 'reviews'];

export default function Editorial({ site }: TemplateProps) {
  const root = useRef<HTMLDivElement>(null);
  const [intro, endIntro] = useIntro(site);
  const sections = visibleSections(site);
  const [toc, setToc] = useState(false);
  const [tone, setTone] = useState('paper');
  const { t } = useSiteUi();
  const tones = site.design?.effects?.tones !== false;
  useReveal(root);
  useScrollProgress(root);

  // Cambia el tono de la página según el capítulo que ocupa el centro de la pantalla.
  useEffect(() => {
    if (!tones) return setTone('paper');
    const els = root.current?.querySelectorAll<HTMLElement>('[data-tone]');
    if (!els?.length) return;
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setTone((e.target as HTMLElement).dataset.tone!)), { rootMargin: '-50% 0px -50% 0px' });
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [tones]);

  useEffect(() => {
    document.body.style.overflow = toc ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [toc]);

  const go: Go = (id) => {
    setToc(false);
    playTransition('edit', () => scrollToId(id, 70, true), 560);
  };
  const toCatalog = (href: string) => (e: React.MouseEvent) => {
    if (!href.startsWith('/')) return;
    e.preventDefault();
    playTransition('edit', () => navigate(href), 560);
  };
  const numbered = sections.filter((s) => !UNNUMBERED.includes(s.type));

  return (
    <div ref={root} className={`edit tone-${tone}`}>
      <a className="skip" href="#main" onClick={(e) => { e.preventDefault(); scrollToId('main'); }}>{t('skip')}</a>
      {intro && <Intro kind="editorial" name={site.brand.name} onDone={endIntro} />}
      <Masthead site={site} onToc={() => setToc(true)} go={go} toCatalog={toCatalog} />
      <Toc site={site} open={toc} onClose={() => setToc(false)} go={go} />
      <main id="main">
        {sections.map((s) => {
          const n = numbered.indexOf(s) + 1 || undefined;
          return (
            <div key={s.id} data-tone={TONE[s.type] ?? 'paper'} className="e-chapter">
              <SectionView s={s} n={n} site={site} go={go} toCatalog={toCatalog} />
            </div>
          );
        })}
      </main>
      <Footer site={site} go={go} toCatalog={toCatalog} />
    </div>
  );
}

type Ctx = { site: SiteContent; go: Go; toCatalog: (h: string) => (e: React.MouseEvent) => void; n?: number };

function SectionView({ s, ...c }: Ctx & { s: SiteSection }) {
  switch (s.type) {
    case 'hero': return <><Hero s={s} {...c} /><Marquee site={c.site} /></>;
    case 'about': return <About s={s} n={c.n} />;
    case 'stats': return <Stats s={s} />;
    case 'services': return <><Services s={s} site={c.site} n={c.n} /><CatalogNote {...c} /></>;
    case 'features': return <Features s={s} n={c.n} />;
    case 'gallery': return <Gallery s={s} n={c.n} />;
    case 'process': return <Process s={s} n={c.n} />;
    case 'team': return <Team s={s} n={c.n} />;
    case 'testimonials': return <Letters s={s} n={c.n} />;
    case 'reviews': return <Reviews s={s} site={c.site} />;
    case 'faq': return <Faq s={s} n={c.n} />;
    case 'pricing': return <Pricing s={s} site={c.site} n={c.n} />;
    case 'location': return <Location s={s} site={c.site} n={c.n} />;
    case 'contact': return <Contact s={s} site={c.site} n={c.n} />;
    default: return null;
  }
}

/* ───────── Cabecera tipo periódico ───────── */
function Masthead({ site, onToc, go, toCatalog }: { site: SiteContent; onToc: () => void; go: Go; toCatalog: Ctx['toCatalog'] }) {
  const { scrolled, down } = useScrollState(80);
  const { t } = useSiteUi();
  const cat = catalogHref(site.catalog);
  return (
    <header className={`e-mast${scrolled ? ' is-small' : ''}${scrolled && down ? ' is-tucked' : ''}`}>
      <div className="e-mast__strip">
        <span>{site.brand.tagline}</span>
        <span>{site.contact.city ?? ''} · {new Date().getFullYear()}</span>
        {cat ? <a href={cat} onClick={toCatalog(cat)}>{site.catalog.label} →</a> : <span>{site.contact.instagram ? `@${site.contact.instagram}` : ''}</span>}
      </div>
      <div className="e-mast__main">
        {navVisible(site) ? <button type="button" className="e-mast__toc" onClick={onToc} aria-haspopup="dialog"><Icon n="menu" size={18} /> <span>{t('index')}</span></button> : <span />}
        <a href="#portada" className="e-mast__logo" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: reducedMotion() ? 'auto' : 'smooth' }); }} aria-label={`${site.brand.name}, inicio`}>
          {site.brand.logo ? <img src={site.brand.logo} alt="" /> : site.brand.name}
        </a>
        <div className="e-mast__end">
          <LangSwitch className="e-lang" />
          <SiteBtn site={site} b={site.header?.cta} go={go} toCatalog={toCatalog} className="e-mast__cta">
            <span>{site.header?.cta?.label}</span><Icon n={site.header?.cta?.action === 'whatsapp' ? 'whatsapp' : 'arrow'} size={18} />
          </SiteBtn>
        </div>
      </div>
      <i className="e-mast__progress" aria-hidden="true" />
    </header>
  );
}

function thumbFor(site: SiteContent, id: string) {
  const s = site.sections.find((x) => x.id === id);
  if (!s) return undefined;
  if (s.type === 'about' || s.type === 'hero') return s.images[0]?.src;
  if (s.type === 'services') return s.items.find((i) => i.image)?.image?.src;
  if (s.type === 'gallery') return s.items[0]?.src;
  if (s.type === 'team') return s.items[0]?.image.src;
  if (s.type === 'process') return s.items.find((i) => i.image)?.image?.src;
  return undefined;
}

function Toc({ site, open, onClose, go }: { site: SiteContent; open: boolean; onClose: () => void; go: Go }) {
  const items = navItems(site);
  const [hover, setHover] = useState<string | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    ref.current?.querySelector<HTMLElement>('button')?.focus();
    const key = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', key);
    return () => {
      window.removeEventListener('keydown', key);
      prev?.focus?.();
    };
  }, [open, onClose]);
  const thumb = hover ? thumbFor(site, hover) : undefined;
  const { t } = useSiteUi();
  return (
    <div className={`e-toc${open ? ' is-open' : ''}`} aria-hidden={!open} inert={!open}>
      <button type="button" className="e-toc__scrim" onClick={onClose} aria-label={t('closeIndex')} tabIndex={-1} />
      <div ref={ref} className="e-toc__panel" role="dialog" aria-modal="true" aria-label={t('index')}>
        <div className="e-toc__head">
          <span className="e-kicker">{t('summary')}</span>
          <button type="button" onClick={onClose} aria-label={t('closeIndex')} className="e-round"><Icon n="close" size={20} /></button>
        </div>
        <ol className="e-toc__list">
          {items.map((it, k) => (
            <li key={it.id} style={v({ '--i': k })}>
              <button type="button" onClick={() => go(it.id)} onMouseEnter={() => setHover(it.id)} onFocus={() => setHover(it.id)} onMouseLeave={() => setHover(null)}>
                <span className="e-toc__n">{pad2(k + 1)}</span>
                <span className="e-toc__label">{it.label}</span>
                <span className="e-toc__dots" aria-hidden="true" />
                <span className="e-toc__pg">{t('page')} {pad2((k + 1) * 4)}</span>
              </button>
            </li>
          ))}
        </ol>
        <div className={`e-toc__thumb${thumb ? ' is-on' : ''}`} aria-hidden="true">{thumb && <img key={thumb} src={img(thumb, 500, 360)} alt="" />}</div>
        <p className="e-toc__foot">{site.contact.address}</p>
      </div>
    </div>
  );
}

/* ───────── Piezas comunes ───────── */
function ChapterHead({ s, n, center }: { s: { eyebrow?: string; title?: string; intro?: string }; n?: number; center?: boolean }) {
  return (
    <header className={`e-chead${center ? ' e-chead--center' : ''}`}>
      <div className="e-chead__top" data-r="">
        {n != null && <span className="e-chead__n">{pad2(n)}</span>}
        {s.eyebrow && <span className="e-kicker">{s.eyebrow}</span>}
        <i className="e-rule" />
      </div>
      {s.title && <h2 className="e-title" data-r="">{s.title}</h2>}
      {s.intro && <p className="e-lead" data-r="">{s.intro}</p>}
    </header>
  );
}

/** Título con la última palabra en cursiva y color de acento. */
function Accent({ text }: { text: string }) {
  const words = text.split(' ');
  const last = words.pop();
  return <>{words.join(' ')} <em>{last}</em></>;
}

/* ───────── Portada ───────── */
function Hero({ s, site, go, toCatalog }: Ctx & { s: SectionOf<'hero'> }) {
  const { t, locale } = useSiteUi();
  const [a, b, c] = s.images;
  const badge = `${site.brand.tagline} · ${site.contact.city ?? site.brand.name} · ${site.brand.name} · `;
  const words = s.title.split(' ');
  return (
    <section id={s.id} className="e-hero" data-p="">
      <div className="e-hero__top">
        <span className="e-kicker">{s.eyebrow}</span>
        <span className="e-kicker">{t('issue')} {new Date().getFullYear() % 100}</span>
      </div>
      <h1 className="e-hero__title" dir="auto">
        {words.map((w, k) => (
          <Fragment key={k}>
            <span className="e-hl"><span style={v({ '--i': k })} className={k === words.length - 1 ? 'is-accent' : ''}>{w}</span></span>{k < words.length - 1 ? ' ' : ''}
          </Fragment>
        ))}
      </h1>
      <div className="e-hero__body">
        <div className="e-hero__copy">
          <p className="e-hero__sub e-dropcap">{s.subtitle}</p>
          <div className="e-hero__ctas">
            <SiteBtn site={site} b={s.primary} go={go} toCatalog={toCatalog} className="e-btn"><span>{s.primary?.label}</span><Icon n="arrow" size={18} /></SiteBtn>
            <SiteBtn site={site} b={s.secondary} go={go} toCatalog={toCatalog} className="e-ulink">{s.secondary?.label} {s.secondary?.action === 'section' ? '↓' : ''}</SiteBtn>
          </div>
        </div>
        <div className="e-collage">
          {a && <figure className="e-fig e-fig--a"><div><img src={img(a.src, 900, 1150)} srcSet={srcSet(a.src, [500, 900, 1300], 1.28)} sizes="(min-width: 900px) 34vw, 62vw" alt={a.alt} fetchPriority="high" /></div><figcaption>{t('fig')} 1 — {a.alt}</figcaption></figure>}
          {b && <figure className="e-fig e-fig--b"><div><img src={img(b.src, 600, 600)} alt={b.alt} /></div><figcaption>{t('fig')} 2</figcaption></figure>}
          {c && <figure className="e-fig e-fig--c"><div><img src={img(c.src, 700, 520)} alt={c.alt} loading="lazy" /></div><figcaption>{t('fig')} 3 — {c.alt}</figcaption></figure>}
          <svg className="e-badge" viewBox="0 0 200 200" aria-hidden="true">
            <defs><path id="e-badge-path" d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0" /></defs>
            <text><textPath href="#e-badge-path" {...(locale === 'ar' ? {} : { textLength: 486, lengthAdjust: 'spacing' })}>{badge}</textPath></text>
            <text x="100" y="112" textAnchor="middle" className="e-badge__star">✺</text>
          </svg>
        </div>
      </div>
    </section>
  );
}

function Marquee({ site }: { site: SiteContent }) {
  const svc = site.sections.find((x): x is SectionOf<'services'> => x.type === 'services');
  const words = svc?.items.map((i) => i.name) ?? [];
  if (!words.length) return null;
  const row = words.map((w, k) => <span key={k}>{w}<i>—</i></span>);
  return (
    <div className="e-marquee" aria-hidden="true">
      <div>{row}{row}{row}{row}</div>
    </div>
  );
}

/* ───────── Historia ───────── */
function About({ s, n }: { s: SectionOf<'about'>; n?: number }) {
  return (
    <section id={s.id} className="e-about">
      <ChapterHead s={{ eyebrow: s.eyebrow }} n={n} />
      <h2 className="e-display" data-r=""><Accent text={s.title ?? ''} /></h2>
      <div className="e-about__grid">
        <div className="e-about__text e-columns">
          {s.paragraphs.map((p, k) => <p key={k} className={k === 0 ? 'e-dropcap' : ''} data-r="">{p}</p>)}
        </div>
        {s.images[0] && (
          <figure className="e-about__img" data-p="">
            <div className="e-reveal" data-r=""><img src={img(s.images[0].src, 800, 1000)} srcSet={srcSet(s.images[0].src, [400, 800, 1200], 1.25)} sizes="(min-width: 900px) 30vw, 90vw" alt={s.images[0].alt} loading="lazy" /></div>
            <figcaption>{s.images[0].alt}</figcaption>
          </figure>
        )}
      </div>
      {s.quote && (
        <blockquote className="e-pull" data-r="">
          <span className="e-pull__mark" aria-hidden="true">“</span>
          <p>{s.quote}</p>
          {s.signature && <cite>{s.signature}</cite>}
        </blockquote>
      )}
      {s.images[1] && (
        <figure className="e-about__img2" data-p="">
          <div className="e-reveal" data-r=""><img src={img(s.images[1].src, 1400, 700)} alt={s.images[1].alt} loading="lazy" /></div>
          <figcaption>{s.images[1].alt}</figcaption>
        </figure>
      )}
      {s.highlights && <p className="e-highlights" data-r="">{s.highlights.map((h, k) => <span key={h}>{k > 0 && <i> / </i>}{h}</span>)}</p>}
    </section>
  );
}

/* ───────── En números ───────── */
function Num({ it, run, k }: { it: SectionOf<'stats'>['items'][number]; run: boolean; k: number }) {
  const { locale } = useSiteUi();
  const val = useCountUp(it.value, run, it.decimals ?? 0, 1800, numberLocale(locale));
  return (
    <li style={v({ '--i': k })}>
      <strong>{it.prefix}{val}<em>{it.suffix}</em></strong>
      <span>{it.label}</span>
    </li>
  );
}
function Stats({ s }: { s: SectionOf<'stats'> }) {
  const [ref, inView] = useInView<HTMLUListElement>();
  return (
    <section id={s.id} className="e-stats" aria-label={s.title ?? useSiteUi().t('stats')}>
      <p className="e-kicker">{s.title ?? useSiteUi().t('stats')}</p>
      <ul ref={ref} className={inView ? 'in' : ''}>
        {s.items.map((it, k) => <Num key={k} it={it} run={inView} k={k} />)}
      </ul>
    </section>
  );
}

/* ───────── Servicios: índice con imagen flotante ───────── */
function Services({ s, site, n }: { s: SectionOf<'services'>; site: SiteContent; n?: number }) {
  const [open, setOpen] = useState<number | null>(null);
  const [hover, setHover] = useState<number | null>(null);
  const float = useRef<HTMLDivElement>(null);
  const pos = useRef({ x: 0, y: 0, lx: 0 });
  const move = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse' || !float.current || reducedMotion()) return;
    const dx = e.clientX - pos.current.lx;
    pos.current = { x: e.clientX, y: e.clientY, lx: e.clientX };
    const x = document.documentElement.dir === 'rtl' ? e.clientX - 24 - float.current.offsetWidth : e.clientX + 24;
    float.current.style.transform = `translate3d(${x}px, ${e.clientY - 120}px, 0) rotate(${Math.max(-8, Math.min(8, dx * 0.6))}deg)`;
  };
  const fine = typeof window !== 'undefined' && finePointer();
  const { t } = useSiteUi();
  return (
    <section id={s.id} className="e-services" onPointerMove={move} onPointerLeave={() => setHover(null)}>
      <ChapterHead s={s} n={n} />
      <ol className="e-index">
        {s.items.map((it, k) => {
          const wa = waHref(site, [['', t('interest', { x: it.name })]]);
          const isOpen = open === k;
          return (
            <li key={it.id} className={`e-index__row${isOpen ? ' is-open' : ''}`} data-r="" style={v({ '--i': k })} onMouseEnter={() => setHover(k)}>
              <button type="button" className="e-index__btn" aria-expanded={isOpen} aria-controls={`${s.id}-${it.id}`} onClick={() => setOpen(isOpen ? null : k)}>
                <span className="e-index__n">{pad2(k + 1)}</span>
                <span className="e-index__name">{it.name}</span>
                <span className="e-index__detail">{it.detail}</span>
                <span className="e-index__price">{shekel(it.price)}</span>
                <span className="e-index__plus" aria-hidden="true" />
              </button>
              <div className="acc__panel" id={`${s.id}-${it.id}`} role="region">
                <div>
                  <div className="e-index__more">
                    {it.image && <img src={img(it.image.src, 700, 480)} alt={it.image.alt} loading="lazy" />}
                    <div>
                      <p>{it.description}</p>
                      {wa && s.cta && <a className="e-btn e-btn--sm" href={wa} target="_blank" rel="noopener noreferrer"><span>{s.cta}</span><Icon n="whatsapp" size={16} /></a>}
                    </div>
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ol>
      {fine && (
        <div ref={float} className={`e-float${hover != null && open == null ? ' is-on' : ''}`} aria-hidden="true">
          {s.items.map((it, k) => it.image && <img key={it.id} src={img(it.image.src, 480, 600)} alt="" className={hover === k ? 'is-on' : ''} loading="lazy" />)}
        </div>
      )}
    </section>
  );
}

function CatalogNote({ site, toCatalog }: Ctx) {
  const { t } = useSiteUi();
  const href = catalogHref(site.catalog);
  if (!href) return null;
  return (
    <aside className="e-catalog" data-r="">
      <span className="e-kicker">{t('catalog')}</span>
      <p>{t('catalogText')}</p>
      <a className="e-btn" href={href} onClick={toCatalog(href)}><span>{site.catalog.label}</span><Icon n="arrow" size={18} /></a>
    </aside>
  );
}

/* ───────── Características (bento) ───────── */
function Features({ s, n }: { s: SectionOf<'features'>; n?: number }) {
  return (
    <section id={s.id} className="e-features">
      <ChapterHead s={s} n={n} />
      <ul className="e-bento">
        {s.items.map((f, k) => (
          <li key={k} data-r="" style={v({ '--i': k })}>
            {f.icon && <Icon n={f.icon} size={34} stroke={1.2} />}
            <h3>{f.title}</h3>
            <p>{f.text}</p>
            <span className="e-bento__n">{pad2(k + 1)}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ───────── Galería filtrable con visor ───────── */
function Gallery({ s, n }: { s: SectionOf<'gallery'>; n?: number }) {
  const cats = [...new Set(s.items.map((i) => i.category).filter(Boolean) as string[])];
  const [cat, setCat] = useState('');
  const [box, setBox] = useState<number | null>(null);
  const grid = useRef<HTMLUListElement>(null);
  const prev = useRef(new Map<string, DOMRect>());
  const list = s.items.map((it, k) => ({ it, k })).filter(({ it }) => !cat || it.category === cat);
  const { t } = useSiteUi();

  // Animación FLIP: cada foto se desliza desde su posición anterior al reacomodarse.
  const filter = (c: string) => {
    const m = new Map<string, DOMRect>();
    grid.current?.querySelectorAll<HTMLElement>('[data-key]').forEach((el) => m.set(el.dataset.key!, el.getBoundingClientRect()));
    prev.current = m;
    setCat(c);
  };
  useLayoutEffect(() => {
    if (reducedMotion() || !prev.current.size) return;
    grid.current?.querySelectorAll<HTMLElement>('[data-key]').forEach((el) => {
      const before = prev.current.get(el.dataset.key!);
      const now = el.getBoundingClientRect();
      if (before) {
        el.animate([{ transform: `translate(${before.left - now.left}px, ${before.top - now.top}px) scale(${before.width / now.width})` }, { transform: 'none' }], { duration: 650, easing: 'cubic-bezier(.2,.8,.2,1)' });
      } else {
        el.animate([{ opacity: 0, transform: 'scale(.85)' }, { opacity: 1, transform: 'none' }], { duration: 500, easing: 'ease-out' });
      }
    });
    prev.current = new Map();
  }, [cat]);

  return (
    <section id={s.id} className="e-gallery">
      <ChapterHead s={s} n={n} />
      {cats.length > 1 && (
        <div className="e-filters" role="toolbar" aria-label={t('filter')}>
          <button type="button" aria-pressed={!cat} className={!cat ? 'is-on' : ''} onClick={() => filter('')}>{t('all')} <sup>{s.items.length}</sup></button>
          {cats.map((c) => (
            <button key={c} type="button" aria-pressed={cat === c} className={cat === c ? 'is-on' : ''} onClick={() => filter(c)}>
              {c} <sup>{s.items.filter((i) => i.category === c).length}</sup>
            </button>
          ))}
        </div>
      )}
      <ul ref={grid} className="e-masonry">
        {list.map(({ it, k }, pos) => (
          <li key={k} data-key={k} className={`e-masonry__item e-masonry__item--${k % 3}`}>
            <button type="button" onClick={() => setBox(pos)} aria-label={t('enlarge', { x: it.caption ?? it.alt })}>
              <img src={img(it.src, 700)} srcSet={srcSet(it.src, [400, 700, 1000])} sizes="(min-width: 900px) 30vw, 46vw" alt={it.alt} loading="lazy" />
            </button>
            <p className="e-cap">{t('fig')} {k + 1}{it.caption ? ` — ${it.caption}` : ''}{it.featured ? ' ★' : ''}</p>
          </li>
        ))}
      </ul>
      {box != null && list[box] && <Lightbox items={list} index={box} onIndex={setBox} onClose={() => setBox(null)} />}
    </section>
  );
}

/** Visor: recorre solo las fotos visibles con el filtro actual (k = número de figura original). */
function Lightbox({ items, index, onIndex, onClose }: { items: { it: SectionOf<'gallery'>['items'][number]; k: number }[]; index: number; onIndex: (k: number) => void; onClose: () => void }) {
  const n = items.length;
  const prevI = () => onIndex((index - 1 + n) % n);
  const nextI = () => onIndex((index + 1) % n);
  const touch = useRef(0);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const prevFocus = document.activeElement as HTMLElement | null;
    ref.current?.querySelector<HTMLElement>('.e-lb__close')?.focus();
    document.body.style.overflow = 'hidden';
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') nextI();
      if (e.key === 'ArrowLeft') prevI();
    };
    window.addEventListener('keydown', key);
    return () => {
      window.removeEventListener('keydown', key);
      document.body.style.overflow = '';
      prevFocus?.focus?.();
    };
  });
  const { it, k } = items[index];
  const { t } = useSiteUi();
  return (
    <div
      ref={ref}
      className="e-lb"
      role="dialog"
      aria-modal="true"
      aria-label={t('viewer')}
      onTouchStart={(e) => { touch.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => { const d = e.changedTouches[0].clientX - touch.current; if (Math.abs(d) > 50) (d < 0 ? nextI : prevI)(); }}
    >
      <button type="button" className="e-lb__scrim" onClick={onClose} aria-label={t('close')} tabIndex={-1} />
      <figure key={index}>
        <img src={img(it.src, 1600)} alt={it.alt} />
        <figcaption><span>{t('fig')} {k + 1} · {index + 1}/{n}</span>{it.caption ?? it.alt}</figcaption>
      </figure>
      <button type="button" className="e-lb__close e-round" onClick={onClose} aria-label={t('close')}><Icon n="close" size={22} /></button>
      <button type="button" className="e-lb__nav e-lb__nav--prev e-round" onClick={prevI} aria-label={t('prev')}><Icon n="arrow" size={22} className="e-flip" /></button>
      <button type="button" className="e-lb__nav e-lb__nav--next e-round" onClick={nextI} aria-label={t('next')}><Icon n="arrow" size={22} /></button>
    </div>
  );
}

/* ───────── Proceso: paneles que se expanden ───────── */
function Process({ s, n }: { s: SectionOf<'process'>; n?: number }) {
  const [active, setActive] = useState(0);
  return (
    <section id={s.id} className="e-process">
      <ChapterHead s={s} n={n} />
      <ol className="e-panels" data-r="">
        {s.items.map((it, k) => (
          <li key={k} className={k === active ? 'is-on' : ''} onMouseEnter={() => finePointer() && setActive(k)}>
            <button type="button" aria-expanded={k === active} onClick={() => setActive(k)}>
              <span className="e-panels__n">{pad2(k + 1)}</span>
              <span className="e-panels__t">{it.title}</span>
            </button>
            <div className="e-panels__body">
              {it.image && <img src={img(it.image.src, 900, 700)} alt={it.image.alt} loading="lazy" />}
              <div>
                <h3>{it.title}</h3>
                <p>{it.text}</p>
              </div>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

/* ───────── Equipo: polaroids ───────── */
function Team({ s, n }: { s: SectionOf<'team'>; n?: number }) {
  return (
    <section id={s.id} className="e-team">
      <ChapterHead s={s} n={n} />
      <ul className="e-polaroids">
        {s.items.map((m, k) => (
          <li key={k} data-r="" style={v({ '--i': k, '--rot': `${[-3, 2.5, -1.5, 3][k % 4]}deg` })}>
            <figure className="e-polaroid" tabIndex={0}>
              <img src={img(m.image.src, 500, 600)} alt={m.image.alt} loading="lazy" />
              <figcaption>{m.name}</figcaption>
            </figure>
            <p className="e-team__role">{m.role}</p>
            <p className="e-team__bio">{m.bio}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ───────── Testimonios: mazo de cartas ───────── */
function Letters({ s, n }: { s: SectionOf<'testimonials'>; n?: number }) {
  const { t: tr } = useSiteUi();
  const [order, setOrder] = useState(() => s.items.map((_, k) => k));
  const [leaving, setLeaving] = useState(false);
  const drag = useRef<{ x: number; dx: number } | null>(null);
  const top = useRef<HTMLLIElement>(null);
  const next = () => {
    if (leaving) return;
    if (reducedMotion()) return setOrder((o) => [...o.slice(1), o[0]]);
    setLeaving(true);
    window.setTimeout(() => {
      setOrder((o) => [...o.slice(1), o[0]]);
      setLeaving(false);
    }, 480);
  };
  const down = (e: React.PointerEvent) => {
    drag.current = { x: e.clientX, dx: 0 };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const moveP = (e: React.PointerEvent) => {
    if (!drag.current || !top.current) return;
    drag.current.dx = e.clientX - drag.current.x;
    top.current.style.transform = `translateX(${drag.current.dx}px) rotate(${drag.current.dx / 18}deg)`;
  };
  const up = () => {
    if (!drag.current || !top.current) return;
    const dx = drag.current.dx;
    drag.current = null;
    top.current.style.transform = '';
    if (Math.abs(dx) > 70) next();
  };
  return (
    <section id={s.id} className="e-letters">
      <ChapterHead s={s} n={n} center />
      <ol className="e-deck" aria-live="polite">
        {order.map((idx, pos) => {
          const t = s.items[idx];
          const isTop = pos === 0;
          return (
            <li
              key={idx}
              ref={isTop ? top : undefined}
              className={`e-card${isTop && leaving ? ' is-leaving' : ''}`}
              style={v({ '--pos': pos, zIndex: 50 - pos })}
              aria-hidden={!isTop}
              onPointerDown={isTop ? down : undefined}
              onPointerMove={isTop ? moveP : undefined}
              onPointerUp={isTop ? up : undefined}
              onPointerCancel={isTop ? up : undefined}
            >
              <p className="e-card__date">{tr('letterNo', { n: pad2(idx + 1) })}</p>
              <Stars value={t.rating ?? 5} size={14} className="e-stars" />
              <blockquote>{t.quote}</blockquote>
              <p className="e-card__sign">— {t.name}{t.detail && <span>{t.detail}</span>}</p>
            </li>
          );
        })}
      </ol>
      <div className="e-deck__nav">
        <button type="button" className="e-btn e-btn--ghost" onClick={next}><span>{tr('nextLetter')}</span><Icon n="arrow" size={18} /></button>
        <span className="e-cap">{tr('letterHint')} · {pad2(order[0] + 1)} / {pad2(s.items.length)}</span>
      </div>
    </section>
  );
}

/* ───────── Reseñas: sello giratorio ───────── */
function Reviews({ s, site }: { s: SectionOf<'reviews'>; site: SiteContent }) {
  const url = site.contact.reviewsUrl?.trim();
  const { t, locale } = useSiteUi();
  const stamp = `${t('reviewsStamp')} · ★★★★★ · `.repeat(2);
  return (
    <section id={s.id} className="e-reviews">
      <div className="e-stamp" aria-hidden="true">
        <svg viewBox="0 0 200 200">
          <defs><path id="e-stamp-path" d="M100,100 m-80,0 a80,80 0 1,1 160,0 a80,80 0 1,1 -160,0" /></defs>
          <text><textPath href="#e-stamp-path" {...(locale === 'ar' ? {} : { textLength: 498, lengthAdjust: 'spacing' })}>{stamp}</textPath></text>
        </svg>
        <strong>{site.contact.rating ? site.contact.rating.toFixed(1) : '5.0'}</strong>
      </div>
      <div className="e-reviews__copy" data-r="">
        <Stars value={5} size={22} className="e-stars e-stars--gold" />
        {s.title && <h2 className="e-display e-display--sm"><Accent text={s.title} /></h2>}
        <p className="e-lead">{s.text}</p>
        {url?.startsWith('http') && <a className="e-btn" href={url} target="_blank" rel="noopener noreferrer"><span>{s.button}</span><Icon n="arrow" size={18} /></a>}
      </div>
    </section>
  );
}

/* ───────── Preguntas ───────── */
function Faq({ s, n }: { s: SectionOf<'faq'>; n?: number }) {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <section id={s.id} className="e-faq">
      <ChapterHead s={s} n={n} />
      <ul className="e-faq__list">
        {s.items.map((f, k) => (
          <li key={k} className={open === k ? 'is-open' : ''} data-r="" style={v({ '--i': k })}>
            <button type="button" aria-expanded={open === k} aria-controls={`${s.id}-a${k}`} onClick={() => setOpen(open === k ? null : k)}>
              <span className="e-faq__n">{String.fromCharCode(97 + k)}.</span>
              <span className="e-faq__q">{f.q}</span>
              <span className="e-index__plus" aria-hidden="true" />
            </button>
            <div className="acc__panel" id={`${s.id}-a${k}`} role="region"><div><p>{f.a}</p></div></div>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ───────── Planes ───────── */
function Pricing({ s, site, n }: { s: SectionOf<'pricing'>; site: SiteContent; n?: number }) {
  const { t } = useSiteUi();
  return (
    <section id={s.id} className="e-pricing">
      <ChapterHead s={s} n={n} />
      <ul className="e-pricing__list">
        {s.plans.map((p, k) => (
          <li key={k} className={p.highlight ? 'is-hl' : ''} data-r="" style={v({ '--i': k })}>
            <h3>{p.name}{p.badge && <span className="e-kicker"> · {p.badge}</span>}</h3>
            <p className="e-pricing__price">{shekel(p.price)} <em>{p.period}</em></p>
            {p.description && <p>{p.description}</p>}
            <ul>{p.features.map((f) => <li key={f}>{f}</li>)}</ul>
            {waHref(site) && <a className="e-ulink" href={waHref(site, [['', t('interestPlan', { x: p.name })]])} target="_blank" rel="noopener noreferrer">{t('consult')} →</a>}
          </li>
        ))}
      </ul>
      {s.note && <p className="e-cap">{s.note}</p>}
    </section>
  );
}

/* ───────── Dónde ───────── */
function Location({ s, site, n }: { s: SectionOf<'location'>; site: SiteContent; n?: number }) {
  const { t, locale } = useSiteUi();
  const q = mapQuery(site);
  const status = openLabel(site.hours, t, locale);
  return (
    <section id={s.id} className="e-location">
      <ChapterHead s={s} n={n} />
      <div className="e-location__grid">
        <figure className="e-map" data-r="">
          <div>{q && <iframe src={mapEmbed(q, locale)} title={site.contact.address} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />}</div>
          <figcaption>{t('fig')} — {site.contact.address}{q && <> · <a href={mapLink(site)} target="_blank" rel="noopener noreferrer">{t('directions')} ↗</a></>}</figcaption>
        </figure>
        <div className="e-location__info" data-r="">
          {s.text && <p className="e-lead">{s.text}</p>}
          {status && <p className={`e-open${status.open ? ' is-open' : ''}`}>{status.text}</p>}
          <dl className="e-timetable">
            {weekRows(site.hours, locale).map((r) => (
              <div key={r.day} className={r.today ? 'is-today' : ''}>
                <dt>{r.name}</dt>
                <dd dir="ltr">{r.h ? `${r.h.open} — ${r.h.close}` : t('closed')}</dd>
              </div>
            ))}
          </dl>
          <p className="e-location__addr"><Icon n="pin" size={18} />{site.contact.address}</p>
          {site.contact.phone && <p><a className="e-ulink" href={telHref(site.contact.phone)}>{site.contact.phone}</a></p>}
        </div>
      </div>
    </section>
  );
}

/* ───────── Contacto: frase para completar ───────── */
function Contact({ s, site, n }: { s: SectionOf<'contact'>; site: SiteContent; n?: number }) {
  const qs = s.questions ?? [];
  const { t } = useSiteUi();
  const [ans, setAns] = useState<string[]>(() => qs.map((q) => q.options[0] ?? ''));
  const wa = waHref(site, qs.map((q, k) => [q.label, ans[k] ?? ''] as [string, string]));
  return (
    <section id={s.id} className="e-contact">
      <ChapterHead s={s} n={n} />
      <p className="e-lead" data-r="">{s.text}</p>
      {qs.length > 0 && (
        <p className="e-madlib" data-r="">
          {t('hello', { name: site.brand.name })}{' '}
          {qs.map((q, k) => (
            <Fragment key={k}>
              <span className="e-madlib__label">{q.label.replace(/:$/, '').toLowerCase()}</span>{' '}
              <label className="e-madlib__pick">
                <span className="sr">{q.label}</span>
                <select value={ans[k]} onChange={(e) => { const nx = [...ans]; nx[k] = e.target.value; setAns(nx); }}>
                  {q.options.map((o) => <option key={o} value={o}>{o}</option>)}
                </select>
                <span aria-hidden="true">{ans[k]}</span>
              </label>
              {k < qs.length - 1 ? ', ' : '.'}{' '}
            </Fragment>
          ))}
        </p>
      )}
      {wa && <a className="e-btn e-btn--lg" href={wa} target="_blank" rel="noopener noreferrer" data-r=""><Icon n="whatsapp" size={20} /><span>{s.button}</span></a>}
      <p className="e-cap" data-r="">{t('waNote')}</p>
      <div className="e-contact__alt" data-r="">
        {site.contact.email && <a className="e-ulink" href={`mailto:${site.contact.email}`}>{site.contact.email}</a>}
        {site.contact.instagram && <a className="e-ulink" href={instagramHref(site.contact.instagram)} target="_blank" rel="noopener noreferrer">@{site.contact.instagram}</a>}
      </div>
    </section>
  );
}

/* ───────── Colofón ───────── */
function Footer({ site, go, toCatalog }: { site: SiteContent; go: Go; toCatalog: Ctx['toCatalog'] }) {
  const { t, locale } = useSiteUi();
  const items = navItems(site);
  const cat = catalogHref(site.catalog);
  const today = weekRows(site.hours, locale).find((r) => r.today);
  return (
    <footer className="e-footer">
      <p className="e-footer__word" data-r="">{site.brand.name}<em>.</em></p>
      <div className="e-footer__cols">
        <div>
          <p className="e-kicker">{t('colophon')}</p>
          <p>{site.brand.description}</p>
          {site.footer?.text && <p className="e-footer__note">{site.footer.text}</p>}
          {site.footer?.showHours !== false && today && <p className="e-footer__note">{t('todayHours', { h: today.h ? `${today.h.open} — ${today.h.close}` : t('closed') })}</p>}
        </div>
        <div>
          <p className="e-kicker">{t('summary')}</p>
          <ul>{items.map((i, k) => <li key={i.id}><button type="button" onClick={() => go(i.id)}><span>{pad2(k + 1)}</span> {i.label}</button></li>)}</ul>
        </div>
        <div>
          <p className="e-kicker">{t('contact')}</p>
          <ul>
            <li>{site.contact.address}</li>
            {site.contact.phone && <li><a href={telHref(site.contact.phone)}>{site.contact.phone}</a></li>}
            {site.contact.email && <li><a href={`mailto:${site.contact.email}`}>{site.contact.email}</a></li>}
            {site.contact.instagram && <li><a href={instagramHref(site.contact.instagram)} target="_blank" rel="noopener noreferrer">Instagram</a></li>}
            {site.contact.facebook && <li><a href={`https://facebook.com/${site.contact.facebook}`} target="_blank" rel="noopener noreferrer">Facebook</a></li>}
            {cat && <li><a href={cat} onClick={toCatalog(cat)}>{site.catalog.label} →</a></li>}
            {site.contact.tiktok && <li><a href={`https://tiktok.com/@${site.contact.tiktok}`} target="_blank" rel="noopener noreferrer">TikTok</a></li>}
            {site.contact.others?.map((o) => <li key={o.id}><a href={o.url} target="_blank" rel="noopener noreferrer">{o.name}</a></li>)}
            {site.footer?.links?.map((l) => <li key={l.id}><a href={l.url} target={/^https?:/.test(l.url) ? '_blank' : undefined} rel="noopener noreferrer">{l.label}</a></li>)}
          </ul>
        </div>
      </div>
      <div className="e-footer__bar">
        <span>© {new Date().getFullYear()} {site.brand.name}. {t('printed')}</span>
        <button type="button" className="e-ulink" onClick={() => go('main')}>{t('backCover')} ↑</button>
        <span>{t('design')} · <a href="https://instagram.com/yair.rosenstein" target="_blank" rel="noopener noreferrer">RosenStudio</a></span>
        <AdminLink />
      </div>
    </footer>
  );
}

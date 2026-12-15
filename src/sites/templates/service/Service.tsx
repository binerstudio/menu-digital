/**
 * Plantilla 5 · TURNOS (servicios con cita: barberías, peluquerías, estética, talleres…)
 * Oscura y con carácter: portada a pantalla completa con fotos que se funden, carta de
 * servicios tipo pizarra con precios, equipo con "Reservar con…", y un pedido de turno
 * paso a paso (servicio → con quién → día → horario → nombre) que llega armado al
 * WhatsApp del negocio. Barra fija abajo en el teléfono con "Reservar turno".
 */
import { Intro, useIntro } from '../../shared/Intro';
import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { navigate } from '@/app/router';
import type { TemplateProps } from '../../registry';
import type { SectionOf, SiteContent, SiteSection } from '../../types';
import { Icon, Stars } from '../../shared/Icon';
import { playTransition, reducedMotion, useCountUp, useInView, useReveal, useScrollProgress, useScrollState } from '../../shared/motion';
import {
  catalogHref, findSection, img, instagramHref, mapEmbed, mapLink, mapQuery, navItems, navVisible, openLabel, pad2, scrollToId, srcSet, telHref,
  visibleSections, waHref, weekRows, shekel } from '../../shared/helpers';
import { dayChip, dayLong, nextDays, slotsFor } from '../../shared/booking';
import { SiteBtn } from '../../shared/SiteBtn';
import { AdminLink, LangSwitch, useSiteUi } from '../../SiteUi';
import { numberLocale } from '../../i18n/strings';

const v = (o: Record<string, string | number>) => o as CSSProperties;
type Go = (id: string) => void;
type ToCat = (h: string) => (e: React.MouseEvent) => void;
/** Abre el pedido de turno con un servicio o una persona ya elegidos. */
type Book = (pick: { service?: string; pro?: string }) => void;
type Ctx = { site: SiteContent; go: Go; toCatalog: ToCat; book: Book };

export default function Service({ site }: TemplateProps) {
  const root = useRef<HTMLDivElement>(null);
  const [intro, endIntro] = useIntro(site);
  const sections = visibleSections(site);
  const [menu, setMenu] = useState(false);
  const [pick, setPick] = useState<{ service?: string; pro?: string; n: number }>({ n: 0 });
  const { t } = useSiteUi();
  useReveal(root);
  useScrollProgress(root);
  const bookingId = findSection(site, 'contact')?.id;

  // Desde el menú combinado: ?book=<nombre del servicio> abre el turno con ese servicio elegido.
  useEffect(() => {
    const want = new URLSearchParams(location.search).get('book');
    if (!want || !bookingId) return;
    if (want !== '*') setPick((x) => ({ service: want, n: x.n + 1 }));
    const id = setTimeout(() => scrollToId(bookingId, 70, true), 700);
    return () => clearTimeout(id);
  }, [bookingId]);

  useEffect(() => {
    document.body.style.overflow = menu ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [menu]);

  const go: Go = (id) => {
    setMenu(false);
    playTransition('serv', () => scrollToId(id, 70, true), 480);
  };
  const toCatalog: ToCat = (href) => (e) => {
    if (!href.startsWith('/')) return;
    e.preventDefault();
    playTransition('serv', () => navigate(href), 480);
  };
  const book: Book = (p) => {
    setPick((x) => ({ ...p, n: x.n + 1 }));
    if (bookingId) go(bookingId);
    else {
      const wa = waHref(site, [['', t('bookMsg')], [`${t('stepService')}:`, p.service ?? ''], [`${t('stepPro')}:`, p.pro ?? '']]);
      if (wa) window.open(wa, '_blank', 'noopener');
    }
  };
  const c: Ctx = { site, go, toCatalog, book };

  return (
    <div ref={root} className="sv">
      <a className="skip" href="#main" onClick={(e) => { e.preventDefault(); scrollToId('main'); }}>{t('skip')}</a>
      {intro && <Intro kind="service" name={site.brand.name} onDone={endIntro} />}
      <div className="sv-ambient" aria-hidden="true"><i className="sv-orb sv-orb--a" /><i className="sv-orb sv-orb--b" /><i className="sv-grain" /></div>
      <Glow />
      <Header {...c} open={menu} onMenu={setMenu} />
      <main id="main">
        {sections.map((s) => <SectionView key={s.id} s={s} c={c} pick={pick} />)}
      </main>
      <Footer {...c} />
      <BottomBar {...c} />
    </div>
  );
}

function SectionView({ s, c, pick }: { s: SiteSection; c: Ctx; pick: { service?: string; pro?: string; n: number } }) {
  switch (s.type) {
    case 'hero': return <Hero s={s} {...c} />;
    case 'about': return <About s={s} />;
    case 'stats': return <Stats s={s} />;
    case 'services': return <><Board s={s} book={c.book} /><CatalogNote {...c} /></>;
    case 'features': return <Features s={s} />;
    case 'gallery': return <Gallery s={s} />;
    case 'process': return <Process s={s} />;
    case 'team': return <Team s={s} book={c.book} />;
    case 'testimonials': return <Testimonials s={s} />;
    case 'reviews': return <Reviews s={s} site={c.site} />;
    case 'faq': return <Faq s={s} />;
    case 'pricing': return <Pricing s={s} site={c.site} />;
    case 'location': return <Location s={s} site={c.site} />;
    case 'contact': return <Booking s={s} site={c.site} pick={pick} />;
    default: return null;
  }
}

/* ───────── Cabecera ───────── */
function Header({ site, go, toCatalog, book, open, onMenu }: Ctx & { open: boolean; onMenu: (v: boolean) => void }) {
  const { scrolled, down } = useScrollState(60);
  const { t } = useSiteUi();
  const items = navVisible(site) ? navItems(site) : [];
  const cat = catalogHref(site.catalog);
  return (
    <>
      <header className={`sv-head${scrolled ? ' is-solid' : ''}${scrolled && down && !open ? ' is-up' : ''}`}>
        <div className="sv-wrap sv-head__row">
          {items.length > 0 ? (
            <button type="button" className="sv-burger" aria-expanded={open} aria-label={open ? t('closeMenu') : t('openMenu')} onClick={() => onMenu(!open)}>
              <i /><i /><i />
            </button>
          ) : <span />}
          <a href="#main" className="sv-logo" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: reducedMotion() ? 'auto' : 'smooth' }); }} aria-label={site.brand.name}>
            {site.brand.logo ? <img src={site.brand.logo} alt="" /> : <span>{site.brand.name}</span>}
          </a>
          <div className="sv-head__end">
            <LangSwitch className="sv-lang" />
            <button type="button" className="sv-btn sv-btn--sm sv-head__book" onClick={() => book({})}>{t('book')}</button>
          </div>
        </div>
      </header>
      <div className={`sv-menu${open ? ' is-open' : ''}`} aria-hidden={!open} inert={!open}>
        <nav aria-label={t('sections')}>
          {items.map((i, k) => (
            <button key={i.id} type="button" style={v({ '--i': k })} onClick={() => go(i.id)}>
              <small>{pad2(k + 1)}</small>{i.label}
            </button>
          ))}
          {cat && <a href={cat} onClick={toCatalog(cat)} style={v({ '--i': items.length })}><small>→</small>{site.catalog.label}</a>}
        </nav>
        <div className="sv-menu__foot">
          <p>{site.contact.address}</p>
          {site.contact.phone && <a href={telHref(site.contact.phone)}>{site.contact.phone}</a>}
        </div>
      </div>
    </>
  );
}

/** Barra fija en el teléfono: reservar y llamar. */
function BottomBar({ site, book }: Ctx) {
  const { t } = useSiteUi();
  const { scrolled } = useScrollState(window.innerHeight * 0.6);
  return (
    <div className={`sv-bar${scrolled ? ' is-on' : ''}`}>
      <button type="button" className="sv-btn" onClick={() => book({})}><Icon n="calendar" size={18} /><span>{t('book')}</span></button>
      {site.contact.phone && <a className="sv-bar__call" href={telHref(site.contact.phone)} aria-label={t('call')}><Icon n="phone" size={20} /></a>}
    </div>
  );
}

/* ───────── Piezas comunes ───────── */
function Head({ s, center }: { s: { eyebrow?: string; title?: string; intro?: string }; center?: boolean }) {
  if (!s.eyebrow && !s.title && !s.intro) return null;
  return (
    <header className={`sv-sh${center ? ' sv-sh--center' : ''}`}>
      {s.eyebrow && <p className="sv-eyebrow" data-r=""><i />{s.eyebrow}</p>}
      {s.title && <h2 className="sv-title" data-r="">{s.title}</h2>}
      {s.intro && <p className="sv-lead" data-r="">{s.intro}</p>}
    </header>
  );
}

/* ───────── Portada ───────── */
function Hero({ s, site, go, toCatalog }: Ctx & { s: SectionOf<'hero'> }) {
  const { t, locale } = useSiteUi();
  const [i, setI] = useState(0);
  const n = s.images.length;
  const status = openLabel(site.hours, t, locale);
  const ribbon = site.design?.effects?.marquee === false ? [] : s.words?.length ? s.words : s.badges?.length ? s.badges : (s.eyebrow ?? '').split(/\s*[·•|]\s*/).filter(Boolean).length > 1 ? (s.eyebrow ?? '').split(/\s*[·•|]\s*/).filter(Boolean) : [];
  useEffect(() => {
    if (n < 2 || reducedMotion()) return;
    const id = window.setInterval(() => setI((x) => (x + 1) % n), 5200);
    return () => window.clearInterval(id);
  }, [n]);
  return (
    <section id={s.id} className="sv-hero" data-p="">
      <div className="sv-hero__bg" aria-hidden="true">
        {s.images.map((p, k) => (
          <img key={k} src={img(p.src, 1800, 1200)} srcSet={srcSet(p.src, [800, 1200, 1800, 2400], 0.66)} sizes="100vw" alt="" className={k === i ? 'is-on' : ''} {...(k === 0 ? { fetchPriority: 'high' as const } : { loading: 'lazy' as const })} />
        ))}
      </div>
      <div className="sv-wrap sv-hero__content">
        {status && <p className={`sv-status ${status.open ? 'is-open' : 'is-closed'}`}><i />{status.text}</p>}
        {s.eyebrow && <p className="sv-eyebrow"><i />{s.eyebrow}</p>}
        <h1 className="sv-hero__title">
          {s.title.split(' ').map((w, k) => <span key={k} className="sv-word"><span style={v({ '--i': k })}>{w}</span></span>)}
        </h1>
        {s.subtitle && <p className="sv-hero__sub">{s.subtitle}</p>}
        <div className="sv-hero__ctas">
          <SiteBtn site={site} b={s.primary} go={go} toCatalog={toCatalog} className="sv-btn sv-btn--lg">
            <span>{s.primary?.label}</span><Icon n="arrow" size={18} />
          </SiteBtn>
          <SiteBtn site={site} b={s.secondary} go={go} toCatalog={toCatalog} className="sv-btn sv-btn--lg sv-btn--ghost"><span>{s.secondary?.label}</span></SiteBtn>
        </div>
        {site.contact.rating ? (
          <p className="sv-hero__rating"><Stars value={5} size={14} className="sv-stars" /><b>{site.contact.rating.toFixed(1)}</b>{site.contact.reviewCount ? ` · ${t('reviewsOnGoogle', { n: site.contact.reviewCount.toLocaleString(numberLocale(locale)) })}` : ''}</p>
        ) : null}
      </div>
      {n > 1 && <div className="sv-hero__count" aria-hidden="true"><b>{pad2(i + 1)}</b><i style={v({ '--n': n })} key={i} />{pad2(n)}</div>}
      {ribbon.length > 0 && (
        <div className="sv-ribbon" aria-hidden="true">
          <div>{[0, 1, 2, 3].map((r) => ribbon.map((w, k) => <span key={`${r}-${k}`}>{w}<i>✦</i></span>))}</div>
        </div>
      )}
    </section>
  );
}

/** Brillo rosado que sigue al mouse (solo computadora, sin "reducir movimiento"). */
function Glow() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || reducedMotion() || !window.matchMedia('(pointer: fine)').matches) return;
    el.classList.add('is-on');
    let raf = 0;
    const move = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => el.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`);
    };
    window.addEventListener('pointermove', move, { passive: true });
    return () => window.removeEventListener('pointermove', move);
  }, []);
  return <div ref={ref} className="sv-glow" aria-hidden="true" />;
}

/* ───────── Nosotros ───────── */
function About({ s }: { s: SectionOf<'about'> }) {
  const a = s.images[0];
  return (
    <section id={s.id} className="sv-sec sv-about">
      <div className="sv-wrap sv-about__grid">
        {a && <figure className="sv-about__img" data-r="" data-p=""><img src={img(a.src, 900, 1100)} srcSet={srcSet(a.src, [500, 900, 1300], 1.22)} sizes="(min-width: 900px) 40vw, 90vw" alt={a.alt} loading="lazy" /></figure>}
        <div>
          <Head s={s} />
          {s.paragraphs.map((p, k) => <p key={k} className="sv-p" data-r="">{p}</p>)}
          {s.highlights && <ul className="sv-tags" data-r="">{s.highlights.map((h) => <li key={h}>{h}</li>)}</ul>}
          {s.quote && <blockquote className="sv-quote" data-r=""><p>{s.quote}</p>{s.signature && <cite>{s.signature}</cite>}</blockquote>}
        </div>
      </div>
    </section>
  );
}

/* ───────── Números ───────── */
function Num({ it, run }: { it: SectionOf<'stats'>['items'][number]; run: boolean }) {
  const { locale } = useSiteUi();
  const val = useCountUp(it.value, run, it.decimals ?? 0, 1500, numberLocale(locale));
  return <li><strong>{it.prefix}{val}{it.suffix}</strong><span>{it.label}</span></li>;
}
function Stats({ s }: { s: SectionOf<'stats'> }) {
  const [ref, inView] = useInView<HTMLUListElement>();
  const { t } = useSiteUi();
  return (
    <section id={s.id} className="sv-stats" aria-label={s.title ?? t('stats')}>
      <ul ref={ref} className={`sv-wrap${inView ? ' in' : ''}`}>{s.items.map((it) => <Num key={it.id} it={it} run={inView} />)}</ul>
    </section>
  );
}

/* ───────── Carta de servicios (pizarra) ───────── */
function Board({ s, book }: { s: SectionOf<'services'>; book: Book }) {
  const { t } = useSiteUi();
  const cats = [...new Set(s.items.map((i) => i.category).filter(Boolean) as string[])];
  const [cat, setCat] = useState('');
  const list = s.items.filter((i) => !cat || i.category === cat);
  return (
    <section id={s.id} className="sv-sec sv-board">
      <div className="sv-wrap">
        <Head s={s} />
        {cats.length > 1 && (
          <div className="sv-tabs" role="toolbar" aria-label={t('filter')}>
            <button type="button" aria-pressed={!cat} className={!cat ? 'is-on' : ''} onClick={() => setCat('')}>{t('all')}</button>
            {cats.map((c) => <button key={c} type="button" aria-pressed={cat === c} className={cat === c ? 'is-on' : ''} onClick={() => setCat(c)}>{c}</button>)}
          </div>
        )}
        <ul className="sv-list" key={cat}>
          {list.map((it, k) => (
            <li key={it.id} style={v({ '--i': Math.min(k, 10) })}>
              {it.image && <img className="sv-list__img" src={img(it.image.src, 200, 200)} alt="" loading="lazy" />}
              <div className="sv-list__main">
                <div className="sv-list__line">
                  <h3>{it.name}</h3>
                  <i aria-hidden="true" />
                  {it.price && <strong>{shekel(it.price)}</strong>}
                </div>
                <p>
                  {it.detail && <span className="sv-list__detail"><Icon n="clock" size={13} />{it.detail}</span>}
                  {it.description}
                </p>
              </div>
              <button type="button" className="sv-list__book" onClick={() => book({ service: it.name })} aria-label={`${t('book')}: ${it.name}`}>
                <span>{s.cta || t('book')}</span><Icon n="arrow" size={16} />
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function CatalogNote({ site, toCatalog }: Ctx) {
  const { t } = useSiteUi();
  const href = catalogHref(site.catalog);
  if (!href) return null;
  return (
    <aside className="sv-wrap sv-cat" data-r="">
      <p><b>{t('catalogKicker')}</b> {t('catalogText')}</p>
      <a className="sv-btn sv-btn--ghost" href={href} onClick={toCatalog(href)}><span>{site.catalog.label}</span><Icon n="arrow" size={16} /></a>
    </aside>
  );
}

/* ───────── Ventajas ───────── */
function Features({ s }: { s: SectionOf<'features'> }) {
  return (
    <section id={s.id} className="sv-sec sv-feat">
      <div className="sv-wrap">
        <Head s={s} />
        <ul className="sv-feat__grid">
          {s.items.map((f, k) => (
            <li key={f.id} data-r="" style={v({ '--i': k })}>
              <span>{f.icon ? <Icon n={f.icon} size={22} /> : pad2(k + 1)}</span>
              <div><h3>{f.title}</h3><p>{f.text}</p></div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ───────── Trabajos: tira deslizable + visor ───────── */
function Gallery({ s }: { s: SectionOf<'gallery'> }) {
  const [box, setBox] = useState<number | null>(null);
  const { t } = useSiteUi();
  const strip = useRef<HTMLUListElement>(null);
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null);
  const hold = useRef(false);
  // La tira se desliza sola, despacio; se frena al tocarla o pasar el mouse.
  useEffect(() => {
    const el = strip.current;
    if (!el || reducedMotion()) return;
    let raf = 0;
    let last = performance.now();
    let pos = el.scrollLeft;
    const rtl = getComputedStyle(el).direction === 'rtl';
    const tick = (now: number) => {
      const dt = Math.min(64, now - last);
      last = now;
      if (!hold.current && !drag.current && el.scrollWidth > el.clientWidth) {
        pos += (rtl ? -1 : 1) * dt * 0.035;
        const max = el.scrollWidth - el.clientWidth;
        if (Math.abs(pos) >= max - 1) pos = 0;
        el.scrollLeft = pos;
      } else pos = el.scrollLeft;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
  return (
    <section id={s.id} className="sv-sec sv-gal" onPointerEnter={() => (hold.current = true)} onPointerLeave={() => (hold.current = false)} onTouchStart={() => (hold.current = true)} onTouchEnd={() => window.setTimeout(() => (hold.current = false), 2500)}>
      <div className="sv-wrap"><Head s={s} /></div>
      <ul
        ref={strip}
        className="sv-strip"
        onPointerDown={(e) => { if (e.pointerType === 'mouse' && strip.current) drag.current = { x: e.clientX, left: strip.current.scrollLeft, moved: false }; }}
        onPointerMove={(e) => {
          if (!drag.current || !strip.current) return;
          const dx = e.clientX - drag.current.x;
          if (Math.abs(dx) > 4) drag.current.moved = true;
          strip.current.scrollLeft = drag.current.left - dx;
        }}
        onPointerUp={() => { window.setTimeout(() => (drag.current = null), 0); }}
        onPointerLeave={() => { drag.current = null; }}
      >
        {s.items.map((it, k) => (
          <li key={it.id} style={v({ '--i': Math.min(k, 6) })}>
            <button type="button" onClick={() => !drag.current?.moved && setBox(k)} aria-label={t('enlarge', { x: it.caption ?? it.alt })}>
              <img src={img(it.src, 700, 900)} alt={it.alt} loading="lazy" draggable={false} />
            </button>
            {it.caption && <p>{it.caption}</p>}
          </li>
        ))}
      </ul>
      <p className="sv-wrap sv-hint">{t('dragHint')}</p>
      {box != null && <Viewer items={s.items} index={box} onIndex={setBox} onClose={() => setBox(null)} />}
    </section>
  );
}

function Viewer({ items, index, onIndex, onClose }: { items: { src: string; alt: string; caption?: string }[]; index: number; onIndex: (k: number) => void; onClose: () => void }) {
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
    <div className="sv-lb" role="dialog" aria-modal="true" aria-label={t('viewer')}
      onTouchStart={(e) => { touch.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => { const d = e.changedTouches[0].clientX - touch.current; if (Math.abs(d) > 50) onIndex((index + (d < 0 ? 1 : -1) + n) % n); }}>
      <button type="button" className="sv-lb__scrim" onClick={onClose} aria-label={t('close')} tabIndex={-1} />
      <figure key={index}><img src={img(it.src, 1600)} alt={it.alt} /><figcaption>{pad2(index + 1)} / {pad2(n)}{it.caption ? ` — ${it.caption}` : ''}</figcaption></figure>
      <button type="button" className="sv-round sv-lb__close" onClick={onClose} aria-label={t('close')} autoFocus><Icon n="close" size={20} /></button>
      {n > 1 && <>
        <button type="button" className="sv-round sv-lb__prev" onClick={() => onIndex((index - 1 + n) % n)} aria-label={t('prev')}><Icon n="arrow" size={20} className="sv-flip" /></button>
        <button type="button" className="sv-round sv-lb__next" onClick={() => onIndex((index + 1) % n)} aria-label={t('next')}><Icon n="arrow" size={20} /></button>
      </>}
    </div>
  );
}

/* ───────── Pasos: línea de tiempo ───────── */
function Process({ s }: { s: SectionOf<'process'> }) {
  return (
    <section id={s.id} className="sv-sec sv-proc">
      <div className="sv-wrap sv-proc__grid">
        <Head s={s} />
        <ol className="sv-time" data-p="">
          {s.items.map((it, k) => (
            <li key={it.id} data-r="" style={v({ '--i': k })}>
              <span>{pad2(k + 1)}</span>
              <h3>{it.title}</h3>
              <p>{it.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ───────── Equipo con "Reservar con…" ───────── */
function Team({ s, book }: { s: SectionOf<'team'>; book: Book }) {
  const { t } = useSiteUi();
  return (
    <section id={s.id} className="sv-sec sv-team">
      <div className="sv-wrap">
        <Head s={s} />
        <ul className="sv-team__grid">
          {s.items.map((m, k) => (
            <li key={m.id} data-r="" style={v({ '--i': k })}>
              <div className="sv-team__img"><img src={img(m.image.src, 600, 760)} alt={m.image.alt} loading="lazy" /></div>
              <div className="sv-team__body">
                <h3>{m.name}</h3>
                <p className="sv-team__role">{m.role}</p>
                <p className="sv-team__bio">{m.bio}</p>
                <button type="button" className="sv-link" onClick={() => book({ pro: m.name })}>{t('bookWith', { x: m.name.split(' ')[0] })} <Icon n="arrow" size={15} /></button>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ───────── Opiniones: una grande por vez ───────── */
function Testimonials({ s }: { s: SectionOf<'testimonials'> }) {
  const [i, setI] = useState(0);
  const [hold, setHold] = useState(false);
  const n = s.items.length;
  const { t } = useSiteUi();
  useEffect(() => {
    if (n < 2 || hold || reducedMotion()) return;
    const id = window.setInterval(() => setI((x) => (x + 1) % n), 6500);
    return () => window.clearInterval(id);
  }, [n, hold]);
  const q = s.items[i];
  if (!q) return null;
  return (
    <section id={s.id} className="sv-sec sv-testi" onPointerEnter={() => setHold(true)} onPointerLeave={() => setHold(false)}>
      <div className="sv-wrap">
        <Head s={s} center />
        <figure className="sv-testi__q" key={i} aria-live="polite">
          <Stars value={q.rating ?? 5} size={16} className="sv-stars" />
          <blockquote>“{q.quote}”</blockquote>
          <figcaption><b>{q.name}</b>{q.detail && <span> · {q.detail}</span>}</figcaption>
        </figure>
        {n > 1 && (
          <div className="sv-testi__nav">
            <button type="button" className="sv-round" onClick={() => setI((i - 1 + n) % n)} aria-label={t('prev')}><Icon n="arrow" size={18} className="sv-flip" /></button>
            <div className="sv-testi__dots">{s.items.map((it, k) => <button key={it.id} type="button" className={k === i ? 'is-on' : ''} aria-label={t('testimonial', { n: k + 1 })} aria-pressed={k === i} onClick={() => setI(k)} />)}</div>
            <button type="button" className="sv-round" onClick={() => setI((i + 1) % n)} aria-label={t('next')}><Icon n="arrow" size={18} /></button>
          </div>
        )}
      </div>
    </section>
  );
}

function Reviews({ s, site }: { s: SectionOf<'reviews'>; site: SiteContent }) {
  const url = site.contact.reviewsUrl?.trim();
  const { t } = useSiteUi();
  return (
    <section id={s.id} className="sv-rev">
      <div className="sv-wrap sv-rev__row" data-r="">
        <strong>{site.contact.rating ? site.contact.rating.toFixed(1) : '5.0'}<Stars value={5} size={16} className="sv-stars" /></strong>
        <div>
          {s.title && <h2>{s.title}</h2>}
          <p>{s.text}</p>
        </div>
        {url?.startsWith('http') && <a className="sv-btn" href={url} target="_blank" rel="noopener noreferrer"><span>{s.button}</span><Icon n="external" size={16} /></a>}
        <span className="sv-rev__g" aria-hidden="true">{t('reviewsStamp')}</span>
      </div>
    </section>
  );
}

/* ───────── Preguntas ───────── */
function Faq({ s }: { s: SectionOf<'faq'> }) {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <section id={s.id} className="sv-sec sv-faq">
      <div className="sv-wrap sv-faq__wrap">
        <Head s={s} center />
        <ul>
          {s.items.map((f, k) => (
            <li key={f.id} className={open === k ? 'is-open' : ''} data-r="">
              <button type="button" aria-expanded={open === k} aria-controls={`${s.id}-${k}`} onClick={() => setOpen(open === k ? null : k)}>
                <span>{f.q}</span><i aria-hidden="true" />
              </button>
              <div className="acc__panel" id={`${s.id}-${k}`} role="region"><div><p>{f.a}</p></div></div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ───────── Planes / membresías ───────── */
function Pricing({ s, site }: { s: SectionOf<'pricing'>; site: SiteContent }) {
  const { t } = useSiteUi();
  return (
    <section id={s.id} className="sv-sec sv-price">
      <div className="sv-wrap">
        <Head s={s} />
        <ul className="sv-price__grid">
          {s.plans.map((p, k) => {
            const wa = waHref(site, [['', t('interestPlan', { x: p.name })]]);
            return (
              <li key={p.id} className={p.highlight ? 'is-hl' : ''} data-r="" style={v({ '--i': k })}>
                <div className="sv-price__top"><h3>{p.name}</h3>{p.badge && <span>{p.badge}</span>}</div>
                <p className="sv-price__amt">{shekel(p.price)}<small>{p.period}</small></p>
                {p.description && <p className="sv-p">{p.description}</p>}
                <ul>{p.features.map((f) => <li key={f}><Icon n="check" size={15} />{f}</li>)}</ul>
                {wa && <a className={`sv-btn${p.highlight ? '' : ' sv-btn--ghost'}`} href={wa} target="_blank" rel="noopener noreferrer"><span>{t('choose', { x: p.name })}</span></a>}
              </li>
            );
          })}
        </ul>
        {s.note && <p className="sv-note">{s.note}</p>}
      </div>
    </section>
  );
}

/* ───────── Ubicación ───────── */
function Location({ s, site }: { s: SectionOf<'location'>; site: SiteContent }) {
  const { t, locale } = useSiteUi();
  const q = mapQuery(site);
  return (
    <section id={s.id} className="sv-sec sv-loc">
      <div className="sv-wrap sv-loc__grid">
        <div>
          <Head s={s} />
          {s.text && <p className="sv-p">{s.text}</p>}
          <p className="sv-loc__addr"><Icon n="pin" size={18} />{site.contact.address}</p>
          <dl className="sv-hours">
            {weekRows(site.hours, locale).map((r) => (
              <div key={r.day} className={r.today ? 'is-today' : ''}><dt>{r.name}</dt><dd dir="ltr">{r.h ? `${r.h.open} – ${r.h.close}` : t('closed')}</dd></div>
            ))}
          </dl>
          <div className="sv-loc__btns">
            {q && <a className="sv-btn" href={mapLink(site)} target="_blank" rel="noopener noreferrer"><span>{t('directions')}</span><Icon n="external" size={15} /></a>}
            {site.contact.phone && <a className="sv-btn sv-btn--ghost" href={telHref(site.contact.phone)}><Icon n="phone" size={15} /><span>{site.contact.phone}</span></a>}
          </div>
        </div>
        <div className="sv-loc__map" data-r="">{q && <iframe src={mapEmbed(q, locale)} title={site.contact.address} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />}</div>
      </div>
    </section>
  );
}

/* ───────── Pedido de turno paso a paso ───────── */
function Booking({ s, site, pick }: { s: SectionOf<'contact'>; site: SiteContent; pick: { service?: string; pro?: string; n: number } }) {
  const { t, locale } = useSiteUi();
  const services = (findSection(site, 'services')?.items ?? []).filter((i) => i.active !== false);
  const team = findSection(site, 'team')?.items ?? [];
  const qs = s.questions ?? [];
  const days = useMemo(() => nextDays(site.hours, 14), [site.hours]);
  const [service, setService] = useState('');
  const [pro, setPro] = useState('');
  const [dayKey, setDayKey] = useState('');
  const [time, setTime] = useState('');
  const [name, setName] = useState('');
  const [ans, setAns] = useState<string[]>(() => qs.map((q) => q.options[0] ?? ''));
  const ref = useRef<HTMLElement>(null);

  // Lo elegido desde la carta o el equipo llega preseleccionado.
  useEffect(() => {
    if (!pick.n) return;
    if (pick.service) setService(pick.service);
    if (pick.pro) setPro(pick.pro);
  }, [pick]);

  const day = days.find((d) => d.key === dayKey);
  const slots = day ? slotsFor(day) : [];
  useEffect(() => {
    if (time && !slots.includes(time)) setTime('');
  }, [dayKey]); // eslint-disable-line react-hooks/exhaustive-deps

  const chosen = services.find((x) => x.name === service);
  const ready = !!day && !!time && (!services.length || !!service);
  const pairs: [string, string][] = [
    ['', t('bookMsg')],
    [`${t('stepService')}:`, chosen ? `${chosen.name}${chosen.price ? ` (${shekel(chosen.price)})` : ''}` : service],
    [`${t('stepPro')}:`, pro],
    [`${t('stepDay')}:`, day ? dayLong(day, locale) : ''],
    [`${t('stepTime')}:`, time],
    [`${t('nameShort')}:`, name.trim()],
    ...qs.map((q, k) => [q.label, ans[k] ?? ''] as [string, string]),
  ];
  const wa = ready ? waHref(site, pairs) : '';
  const hasWa = !!waHref(site);
  let step = 0;
  const N = () => pad2(++step);

  return (
    <section id={s.id} ref={ref} className="sv-sec sv-book">
      <div className="sv-wrap sv-book__grid">
        <div className="sv-book__intro">
          <Head s={s} />
          {s.text && <p className="sv-lead">{s.text}</p>}
          <p className="sv-note"><Icon n="whatsapp" size={15} />{t('bookNote')}</p>
          {s.image && <img className="sv-book__img" src={img(s.image.src, 700, 520)} alt={s.image.alt} loading="lazy" />}
        </div>
        <div className="sv-book__card">
          {services.length > 0 && (
            <fieldset className="sv-step">
              <legend><b>{N()}</b>{t('stepService')}</legend>
              <div className="sv-chips">
                {services.map((x) => (
                  <button key={x.id} type="button" aria-pressed={service === x.name} className={service === x.name ? 'is-on' : ''} onClick={() => setService(x.name)}>
                    <span>{x.name}</span>{x.price && <small>{shekel(x.price)}</small>}
                  </button>
                ))}
              </div>
            </fieldset>
          )}
          {team.length > 0 && (
            <fieldset className="sv-step">
              <legend><b>{N()}</b>{t('stepPro')}</legend>
              <div className="sv-chips sv-chips--pros">
                <button type="button" aria-pressed={!pro} className={!pro ? 'is-on' : ''} onClick={() => setPro('')}><span>{t('anyPro')}</span></button>
                {team.map((m) => (
                  <button key={m.id} type="button" aria-pressed={pro === m.name} className={pro === m.name ? 'is-on' : ''} onClick={() => setPro(m.name)}>
                    <img src={img(m.image.src, 80, 80)} alt="" loading="lazy" /><span>{m.name.split(' ')[0]}</span>
                  </button>
                ))}
              </div>
            </fieldset>
          )}
          <fieldset className="sv-step">
            <legend><b>{N()}</b>{t('stepDay')}</legend>
            <div className="sv-days">
              {days.map((d) => {
                const c = dayChip(d, locale);
                const off = !d.hours || !slotsFor(d).length;
                return (
                  <button key={d.key} type="button" disabled={off} aria-pressed={dayKey === d.key} className={dayKey === d.key ? 'is-on' : ''} onClick={() => setDayKey(d.key)}>
                    <small>{d.offset === 0 ? t('whenToday') : d.offset === 1 ? t('whenTomorrow') : c.top}</small>
                    <b>{c.num}</b>
                    <small>{c.month}</small>
                  </button>
                );
              })}
            </div>
          </fieldset>
          <fieldset className="sv-step">
            <legend><b>{N()}</b>{t('stepTime')}</legend>
            {!day ? <p className="sv-muted">{t('pickFirst')}</p> : slots.length ? (
              <div className="sv-slots" key={dayKey}>
                {slots.map((x, k) => (
                  <button key={x} type="button" style={v({ '--i': Math.min(k, 12) })} aria-pressed={time === x} className={time === x ? 'is-on' : ''} onClick={() => setTime(x)} dir="ltr">{x}</button>
                ))}
              </div>
            ) : <p className="sv-muted">{t('noSlots')}</p>}
          </fieldset>
          <fieldset className="sv-step">
            <legend><b>{N()}</b>{t('stepName')}</legend>
            <input className="sv-input" dir="auto" value={name} maxLength={60} autoComplete="given-name" onChange={(e) => setName(e.target.value)} aria-label={t('stepName')} />
            {qs.map((q, k) => (
              <label key={q.id} className="sv-select">
                <span>{q.label.replace(/:$/, '')}</span>
                <select value={ans[k]} onChange={(e) => setAns((a) => a.map((x, j) => (j === k ? e.target.value : x)))}>
                  {q.options.map((o) => <option key={o} value={o}>{o}</option>)}
                </select>
              </label>
            ))}
          </fieldset>
          {ready && (
            <p className="sv-summary">
              <Icon n="calendar" size={16} />
              <span>{[chosen?.name ?? service, day && dayLong(day, locale), time, pro].filter(Boolean).join(' · ')}</span>
            </p>
          )}
          {hasWa && (
            <a className={`sv-btn sv-btn--lg sv-btn--wa${ready ? '' : ' is-off'}`} href={wa || undefined} target="_blank" rel="noopener noreferrer" aria-disabled={!ready} onClick={(e) => !ready && e.preventDefault()}>
              <Icon n="whatsapp" size={20} /><span>{s.button || t('bookSend')}</span>
            </a>
          )}
          {!ready && hasWa && <p className="sv-muted sv-center">{t('pickFirst')}</p>}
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
    <footer className="sv-foot">
      <div className="sv-wrap">
        <p className="sv-foot__word" aria-hidden="true">{site.brand.name}</p>
        <div className="sv-foot__grid">
          <div>
            <p>{site.brand.description}</p>
            {site.footer?.text && <p className="sv-note">{site.footer.text}</p>}
            {site.footer?.showHours !== false && today && <p className="sv-note">{t('todayHours', { h: today.h ? `${today.h.open} – ${today.h.close}` : t('closed') })}</p>}
          </div>
          {items.length > 0 && <ul>{items.map((i) => <li key={i.id}><button type="button" onClick={() => go(i.id)}>{i.label}</button></li>)}</ul>}
          <ul>
            {site.contact.address && <li>{site.contact.address}</li>}
            {site.contact.phone && <li><a href={telHref(site.contact.phone)}>{site.contact.phone}</a></li>}
            {site.contact.email && <li><a href={`mailto:${site.contact.email}`}>{site.contact.email}</a></li>}
            {site.contact.instagram && <li><a href={instagramHref(site.contact.instagram)} target="_blank" rel="noopener noreferrer">Instagram</a></li>}
            {site.contact.facebook && <li><a href={`https://facebook.com/${site.contact.facebook}`} target="_blank" rel="noopener noreferrer">Facebook</a></li>}
            {site.contact.tiktok && <li><a href={`https://tiktok.com/@${site.contact.tiktok}`} target="_blank" rel="noopener noreferrer">TikTok</a></li>}
            {cat && <li><a href={cat} onClick={toCatalog(cat)}>{site.catalog.label} →</a></li>}
            {site.contact.others?.map((o) => <li key={o.id}><a href={o.url} target="_blank" rel="noopener noreferrer">{o.name}</a></li>)}
            {site.footer?.links?.map((l) => <li key={l.id}><a href={l.url} target={/^https?:/.test(l.url) ? '_blank' : undefined} rel="noopener noreferrer">{l.label}</a></li>)}
          </ul>
        </div>
        <div className="sv-foot__bar">
          <span>© {new Date().getFullYear()} {site.brand.name}</span>
          <span>{t('design')} · <a href="https://instagram.com/yair.rosenstein" target="_blank" rel="noopener noreferrer">RosenStudio</a></span>
          <AdminLink />
        </div>
      </div>
    </footer>
  );
}

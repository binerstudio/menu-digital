/**
 * Plantilla 1 · CINEMÁTICA / LUXURY
 * Narrativa de película: cortina de apertura, portada a pantalla completa con fotos que
 * se funden, manifiesto que se "enciende" palabra por palabra al bajar, capítulos con
 * imagen fija, galería que se recorre en horizontal y transiciones de cortina.
 * Navegación: menú a pantalla completa + índice lateral de capítulos (escritorio).
 */
import { Fragment, useEffect, useRef, useState, type CSSProperties } from 'react';
import { navigate } from '@/app/router';
import type { TemplateProps } from '../../registry';
import type { SectionOf, SiteContent, SiteSection } from '../../types';
import { Icon, Stars } from '../../shared/Icon';
import {
  playTransition, reducedMotion, useActiveSection, useCountUp, useInView, useReveal, useScrollProgress, useScrollState,
} from '../../shared/motion';
import {
  catalogHref, img, instagramHref, mapEmbed, mapLink, mapQuery, navItems, navVisible, openLabel, pad2, roman, scrollToId,
  srcSet, telHref, visibleSections, waHref, weekRows, shekel } from '../../shared/helpers';
import { SiteBtn } from '../../shared/SiteBtn';
import { AdminLink, LangSwitch, useSiteUi } from '../../SiteUi';
import { numberLocale } from '../../i18n/strings';

type Go = (id: string) => void;
const v = (o: Record<string, string | number>) => o as CSSProperties;

export default function Cinematic({ site }: TemplateProps) {
  const root = useRef<HTMLDivElement>(null);
  const sections = visibleSections(site);
  const nav = navItems(site);
  const [menu, setMenu] = useState(false);
  const { t } = useSiteUi();
  const introKey = `ws-intro-${site.brand.name}`;
  const [intro, setIntro] = useState(() => {
    try {
      return site.design?.effects?.intro !== false && !reducedMotion() && !sessionStorage.getItem(introKey);
    } catch {
      return false;
    }
  });
  const ready = !intro;
  useReveal(root);
  useScrollProgress(root);

  useEffect(() => {
    document.body.style.overflow = menu || intro ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [menu, intro]);

  const go: Go = (id) => {
    setMenu(false);
    playTransition('cine', () => scrollToId(id, 0, true), 650);
  };
  const toCatalog = (href: string) => (e: React.MouseEvent) => {
    if (!href.startsWith('/')) return;
    e.preventDefault();
    playTransition('cine', () => navigate(href), 650);
  };

  return (
    <div ref={root} className="cine">
      <a className="skip" href="#main" onClick={(e) => { e.preventDefault(); scrollToId('main'); }}>{t('skip')}</a>
      {intro && (
        <Intro
          name={site.brand.name}
          tagline={site.brand.tagline}
          onDone={() => {
            try {
              sessionStorage.setItem(introKey, '1');
            } catch { /* modo privado */ }
            setIntro(false);
          }}
        />
      )}
      <div className="c-progress" aria-hidden="true" />
      <Header site={site} onMenu={() => setMenu(true)} go={go} toCatalog={toCatalog} />
      <MenuOverlay site={site} open={menu} onClose={() => setMenu(false)} go={go} toCatalog={toCatalog} />
      {navVisible(site) && <ChapterRail items={nav} go={go} />}
      <main id="main">
        {sections.map((s) => (
          <SectionView key={s.id} s={s} site={site} go={go} ready={ready} toCatalog={toCatalog} />
        ))}
      </main>
      <Footer site={site} go={go} toCatalog={toCatalog} />
      <FloatingWhatsapp site={site} />
    </div>
  );
}

type Ctx = { site: SiteContent; go: Go; ready: boolean; toCatalog: (href: string) => (e: React.MouseEvent) => void };

function SectionView({ s, ...ctx }: Ctx & { s: SiteSection }) {
  switch (s.type) {
    case 'hero': return <Hero s={s} {...ctx} />;
    case 'about': return <About s={s} />;
    case 'stats': return <Stats s={s} />;
    case 'services': return (
      <>
        <Services s={s} site={ctx.site} />
        <CatalogBand {...ctx} />
      </>
    );
    case 'features': return <Features s={s} />;
    case 'process': return <Process s={s} />;
    case 'gallery': return <Gallery s={s} />;
    case 'team': return <Team s={s} />;
    case 'testimonials': return <Testimonials s={s} />;
    case 'reviews': return <Reviews s={s} site={ctx.site} />;
    case 'faq': return <Faq s={s} />;
    case 'pricing': return <Pricing s={s} site={ctx.site} />;
    case 'location': return <Location s={s} site={ctx.site} />;
    case 'contact': return <Contact s={s} site={ctx.site} />;
    default: return null;
  }
}

/* ───────── Apertura ───────── */
/** Nombre en palabras (cada una en su renglón) con el número de letra para la animación. */
function lettersByWord(name: string): [string, number][][] {
  let i = 0;
  return name.trim().split(/\s+/).filter(Boolean).map((w) => [...w].map((ch) => [ch, i++] as [string, number]));
}

function Intro({ name, tagline, onDone }: { name: string; tagline: string; onDone: () => void }) {
  const [phase, setPhase] = useState(0);
  useEffect(() => {
    const a = window.setTimeout(() => setPhase(1), 1500);
    const b = window.setTimeout(onDone, 2400);
    return () => {
      window.clearTimeout(a);
      window.clearTimeout(b);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <div className={`c-intro${phase ? ' is-out' : ''}`} aria-hidden="true">
      <div className="c-intro__panel c-intro__panel--top" />
      <div className="c-intro__panel c-intro__panel--bottom" />
      <div className="c-intro__brand">
        <span className="c-intro__name" dir="auto">
          {lettersByWord(name).map((w, wi) => (
            <span key={wi} className="c-ln">{w.map(([ch, i]) => <span key={i} style={v({ '--i': i })}>{ch}</span>)}</span>
          ))}
        </span>
        <i className="c-intro__line" />
        <span className="c-intro__tag">{tagline}</span>
      </div>
    </div>
  );
}

/* ───────── Encabezado y menú ───────── */
function Logo({ site }: { site: SiteContent }) {
  return site.brand.logo ? <img src={site.brand.logo} alt={site.brand.name} className="c-logo__img" /> : <span className="c-logo__text">{site.brand.name}</span>;
}

function Header({ site, onMenu, go, toCatalog }: { site: SiteContent; onMenu: () => void; go: Go; toCatalog: Ctx['toCatalog'] }) {
  const { scrolled, down } = useScrollState(60);
  const { t } = useSiteUi();
  return (
    <header className={`c-header${scrolled ? ' is-solid' : ''}${scrolled && down ? ' is-hidden' : ''}`}>
      {navVisible(site) ? (
        <button type="button" className="c-burger" onClick={onMenu} aria-label={t('openMenu')} aria-haspopup="dialog">
          <span><i /><i /></span>
          <em>{t('menu')}</em>
        </button>
      ) : <span />}
      <a href="#inicio" className="c-logo" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: reducedMotion() ? 'auto' : 'smooth' }); }} aria-label={`${site.brand.name}, inicio`}>
        <Logo site={site} />
      </a>
      <div className="c-header__end">
        <LangSwitch className="c-lang" />
        <SiteBtn site={site} b={site.header?.cta} go={go} toCatalog={toCatalog} className="c-btn c-btn--ghost c-header__cta" />
      </div>
    </header>
  );
}

/** Imagen representativa de cada sección para la vista previa del menú. */
function sectionImage(site: SiteContent, id: string): string | undefined {
  const s = site.sections.find((x) => x.id === id);
  const hero = site.sections.find((x): x is SectionOf<'hero'> => x.type === 'hero');
  if (!s) return hero?.images[0]?.src;
  switch (s.type) {
    case 'about': return s.images[0]?.src;
    case 'services': return s.items.find((i) => i.image)?.image?.src;
    case 'gallery': return s.items[0]?.src;
    case 'team': return s.items[0]?.image.src;
    case 'process': return s.items.find((i) => i.image)?.image?.src ?? hero?.images[1]?.src;
    default: return hero?.images[(site.sections.indexOf(s) % Math.max(1, hero?.images.length ?? 1))]?.src;
  }
}

function MenuOverlay({ site, open, onClose, go, toCatalog }: { site: SiteContent; open: boolean; onClose: () => void; go: Go; toCatalog: Ctx['toCatalog'] }) {
  const nav = navItems(site);
  const [hover, setHover] = useState(nav[0]?.id ?? '');
  const ref = useRef<HTMLDivElement>(null);
  const { t, locale } = useSiteUi();
  const status = openLabel(site.hours, t, locale);
  const cat = catalogHref(site.catalog);
  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    ref.current?.querySelector<HTMLElement>('button, a')?.focus();
    const key = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', key);
    return () => {
      window.removeEventListener('keydown', key);
      prev?.focus?.();
    };
  }, [open, onClose]);
  return (
    <div ref={ref} className={`c-menu${open ? ' is-open' : ''}`} role="dialog" aria-modal="true" aria-label={t('menu')} aria-hidden={!open} inert={!open}>
      <div className="c-menu__media" aria-hidden="true">
        {nav.map((n) => {
          const src = sectionImage(site, n.id);
          return src ? <img key={n.id} src={img(src, 1000)} alt="" className={hover === n.id ? 'is-on' : ''} loading="lazy" /> : null;
        })}
      </div>
      <div className="c-menu__body">
        <div className="c-menu__top">
          <span className="c-logo"><Logo site={site} /></span>
          <button type="button" className="c-menu__close" onClick={onClose} aria-label={t('closeMenu')}><Icon n="close" size={26} stroke={1.2} /></button>
        </div>
        <nav aria-label={t('sections')}>
          <ol className="c-menu__list">
            {nav.map((n, i) => (
              <li key={n.id} style={v({ '--i': i })}>
                <button type="button" onClick={() => go(n.id)} onMouseEnter={() => setHover(n.id)} onFocus={() => setHover(n.id)}>
                  <span className="c-menu__n">{roman(i + 1)}</span>
                  <span className="c-menu__label">{n.label}</span>
                </button>
              </li>
            ))}
          </ol>
        </nav>
        <div className="c-menu__foot">
          <div>
            <p>{site.contact.address}</p>
            {status && <p className={`c-status${status.open ? ' is-open' : ''}`}><i />{status.text}</p>}
          </div>
          <div className="c-menu__links">
            {cat && <a href={cat} onClick={toCatalog(cat)} className="c-link">{site.catalog.label} <Icon n="arrow" size={16} /></a>}
            {site.contact.phone && <a href={telHref(site.contact.phone)} className="c-link">{site.contact.phone}</a>}
            {site.contact.instagram && <a href={instagramHref(site.contact.instagram)} target="_blank" rel="noopener noreferrer" className="c-link">Instagram</a>}
          </div>
        </div>
      </div>
    </div>
  );
}

function ChapterRail({ items, go }: { items: { id: string; label: string }[]; go: Go }) {
  const active = useActiveSection(items.map((i) => i.id));
  const { t } = useSiteUi();
  if (!items.length) return null;
  return (
    <nav className="c-rail" aria-label={t('chapters')}>
      {items.map((it, i) => (
        <button key={it.id} type="button" className={active === it.id ? 'is-on' : ''} onClick={() => go(it.id)} aria-current={active === it.id}>
          <span>{it.label}</span>
          <i aria-hidden="true">{roman(i + 1)}</i>
        </button>
      ))}
    </nav>
  );
}

/* ───────── Portada ───────── */
function Hero({ s, site, go, ready, toCatalog }: Ctx & { s: SectionOf<'hero'> }) {
  const [i, setI] = useState(0);
  const { t, locale } = useSiteUi();
  const n = s.video ? 0 : s.images.length;
  useEffect(() => {
    if (n < 2 || reducedMotion()) return;
    const t = window.setInterval(() => !document.hidden && setI((x) => (x + 1) % n), 6500);
    return () => window.clearInterval(t);
  }, [n]);
  const words = s.title.split(' ');
  return (
    <section id={s.id} className={`c-hero${ready ? ' is-ready' : ''}`} data-p="">
      <div className="c-hero__media">
        {s.video && <video className="is-on" src={s.video} poster={s.images[0] ? img(s.images[0].src, 1600) : undefined} autoPlay muted loop playsInline aria-hidden="true" />}
        {!s.video && s.images.map((im, k) => (
          <img
            key={im.src + k}
            src={img(im.src, 1600)}
            srcSet={srcSet(im.src, [640, 1000, 1600, 2200])}
            sizes="100vw"
            alt={k === 0 ? im.alt : ''}
            className={k === i ? 'is-on' : ''}
            loading={k === 0 ? 'eager' : 'lazy'}
            fetchPriority={k === 0 ? 'high' : 'low'}
            decoding="async"
          />
        ))}
        <div className="c-hero__veil" />
      </div>
      <div className="c-hero__content">
        {s.eyebrow && <p className="c-eyebrow c-hero__eyebrow"><i />{s.eyebrow}</p>}
        <h1 className="c-hero__title" dir="auto">
          {words.map((w, k) => (
            <Fragment key={k}><span className="c-word"><span style={v({ '--i': k })}>{w}</span></span>{k < words.length - 1 ? ' ' : ''}</Fragment>
          ))}
        </h1>
        <p className="c-hero__sub">{s.subtitle}</p>
        <div className="c-hero__ctas">
          <SiteBtn site={site} b={s.primary} go={go} toCatalog={toCatalog} className="c-btn c-btn--gold" />
          <SiteBtn site={site} b={s.secondary} go={go} toCatalog={toCatalog} className="c-link c-link--light">
            {s.secondary?.label} <Icon n={s.secondary?.action === 'section' ? 'arrowDown' : 'arrow'} size={16} />
          </SiteBtn>
        </div>
      </div>
      <div className="c-hero__foot">
        {n > 1 && (
          <div className="c-hero__slides" aria-label={t('heroPhotos')}>
            <span className="c-hero__count">{pad2(i + 1)} <em>/ {pad2(n)}</em></span>
            <span className="c-hero__bars">
              {s.images.map((_, k) => (
                <button key={k} type="button" onClick={() => setI(k)} aria-label={t('photo', { n: k + 1 })} className={k === i ? 'is-on' : k < i ? 'is-done' : ''}><i /></button>
              ))}
            </span>
          </div>
        )}
        {site.contact.rating ? (
          <p className="c-hero__rating"><Stars value={site.contact.rating} size={13} /> {site.contact.rating.toFixed(1)} · {t('reviewsCount', { n: (site.contact.reviewCount ?? 0).toLocaleString(numberLocale(locale)) })}</p>
        ) : null}
        <span className="c-scrollcue" aria-hidden="true"><i /></span>
      </div>
    </section>
  );
}

/* ───────── Manifiesto ───────── */
function Head({ s, center }: { s: { eyebrow?: string; title?: string; intro?: string }; center?: boolean }) {
  return (
    <header className={`c-head${center ? ' c-head--center' : ''}`}>
      {s.eyebrow && <p className="c-eyebrow" data-r=""><i />{s.eyebrow}</p>}
      {s.title && <h2 className="c-title" data-r="">{s.title}</h2>}
      {s.intro && <p className="c-intro-text" data-r="">{s.intro}</p>}
    </header>
  );
}

function About({ s }: { s: SectionOf<'about'> }) {
  const words = (s.quote ?? s.title ?? '').split(' ');
  return (
    <section id={s.id} className="c-about">
      <Head s={{ eyebrow: s.eyebrow, title: s.quote ? s.title : undefined }} center />
      {words.length > 1 && (
        <p className="c-manifesto" data-p="">
          {words.map((w, k) => <span key={k} style={v({ '--w': (k / words.length).toFixed(3) })}>{w} </span>)}
        </p>
      )}
      <div className="c-about__grid">
        {s.images[0] && (
          <figure className="c-about__img c-about__img--a" data-p="">
            <div className="c-mask" data-r=""><img src={img(s.images[0].src, 900)} srcSet={srcSet(s.images[0].src, [480, 900, 1300])} sizes="(min-width: 900px) 40vw, 90vw" alt={s.images[0].alt} loading="lazy" /></div>
          </figure>
        )}
        <div className="c-about__text">
          {s.paragraphs.map((p, k) => <p key={k} data-r="" style={v({ '--i': k })}>{p}</p>)}
          {s.signature && <p className="c-sign" data-r="">— {s.signature}</p>}
        </div>
        {s.images[1] && (
          <figure className="c-about__img c-about__img--b" data-p="">
            <div className="c-mask" data-r=""><img src={img(s.images[1].src, 700)} alt={s.images[1].alt} loading="lazy" /></div>
          </figure>
        )}
      </div>
    </section>
  );
}

/* ───────── Cifras ───────── */
function Stat({ it, run, k }: { it: SectionOf<'stats'>['items'][number]; run: boolean; k: number }) {
  const { locale } = useSiteUi();
  const val = useCountUp(it.value, run, it.decimals ?? 0, 1600, numberLocale(locale));
  return (
    <div className="c-stat" style={v({ '--i': k })}>
      <strong>{it.prefix}{val}<em>{it.suffix}</em></strong>
      <span>{it.label}</span>
    </div>
  );
}
function Stats({ s }: { s: SectionOf<'stats'> }) {
  const [ref, inView] = useInView<HTMLDivElement>();
  const { t } = useSiteUi();
  return (
    <section id={s.id} className="c-stats" aria-label={s.title ?? t('stats')}>
      <div ref={ref} className={`c-stats__row${inView ? ' in' : ''}`}>
        {s.items.map((it, k) => <Stat key={k} it={it} run={inView} k={k} />)}
      </div>
    </section>
  );
}

/* ───────── Servicios: capítulos con imagen fija ───────── */
function Services({ s, site }: { s: SectionOf<'services'>; site: SiteContent }) {
  const { t } = useSiteUi();
  const [active, setActive] = useState(0);
  const list = useRef<HTMLOListElement>(null);
  useEffect(() => {
    const items = list.current?.querySelectorAll<HTMLElement>('[data-k]');
    if (!items?.length) return;
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setActive(Number((e.target as HTMLElement).dataset.k))),
      { rootMargin: '-45% 0px -50% 0px' },
    );
    items.forEach((i) => io.observe(i));
    return () => io.disconnect();
  }, [s.items.length]);
  return (
    <section id={s.id} className="c-services">
      <Head s={s} />
      <div className="c-services__grid">
        <div className="c-services__frame" aria-hidden="true">
          {s.items.map((it, k) => it.image && (
            <img key={it.id} src={img(it.image.src, 1100)} alt="" className={k === active ? 'is-on' : ''} loading="lazy" />
          ))}
          <span className="c-services__num">{roman(active + 1)}</span>
        </div>
        <ol ref={list} className="c-services__list">
          {s.items.map((it, k) => {
            const wa = waHref(site, [['', t('interest', { x: it.name })]]);
            return (
              <li key={it.id} data-k={k} className={`c-svc${k === active ? ' is-active' : ''}`}>
                {it.image && (
                  <div className="c-svc__img c-mask" data-r="">
                    <img src={img(it.image.src, 900, 640)} alt={it.image.alt} loading="lazy" />
                  </div>
                )}
                <div className="c-svc__top"><span>{roman(k + 1)}</span>{it.detail && <span>{it.detail}</span>}</div>
                <h3 className="c-svc__name">{it.name}</h3>
                <p className="c-svc__desc">{it.description}</p>
                <div className="c-svc__foot">
                  {it.price && <span className="c-svc__price">{shekel(it.price)}</span>}
                  {wa && s.cta && <a className="c-link" href={wa} target="_blank" rel="noopener noreferrer">{s.cta} <Icon n="arrow" size={15} /></a>}
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

/** Conexión con el catálogo/menú digital del negocio (solo si está activada). */
function CatalogBand({ site, toCatalog }: Ctx) {
  const { t } = useSiteUi();
  const href = catalogHref(site.catalog);
  if (!href) return null;
  return (
    <aside className="c-catalog" aria-label={t('catalog')}>
      <div data-r="">
        <p className="c-eyebrow"><i />{t('catalogKicker')}</p>
        <h2 className="c-title">{t('catalogTitle')}</h2>
      </div>
      <a href={href} onClick={toCatalog(href)} className="c-btn c-btn--gold" data-r=""><span>{site.catalog.label}</span></a>
    </aside>
  );
}

/* ───────── Características ───────── */
function Features({ s }: { s: SectionOf<'features'> }) {
  return (
    <section id={s.id} className="c-features">
      <Head s={s} />
      <ul className="c-features__grid">
        {s.items.map((f, k) => (
          <li key={k} data-r="" style={v({ '--i': k })}>
            {f.icon && <Icon n={f.icon} size={28} stroke={1.1} />}
            <h3>{f.title}</h3>
            <p>{f.text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ───────── Proceso ───────── */
function Process({ s }: { s: SectionOf<'process'> }) {
  return (
    <section id={s.id} className="c-process" data-p="">
      <Head s={s} center />
      <div className="c-process__wrap" style={v({ '--n': s.items.length })}>
      <span className="c-process__line" aria-hidden="true"><i /></span>
      <ol className="c-process__list">
        {s.items.map((it, k) => (
          <li key={k} data-r="" style={v({ '--i': k })}>
            <span className="c-process__n">{pad2(k + 1)}</span>
            <h3>{it.title}</h3>
            <p>{it.text}</p>
          </li>
        ))}
      </ol>
      </div>
    </section>
  );
}

/* ───────── Galería: recorrido horizontal fijado al scroll ───────── */
function Gallery({ s }: { s: SectionOf<'gallery'> }) {
  const sec = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [pinned, setPinned] = useState(false);
  useEffect(() => {
    if (reducedMotion()) return;
    const measure = () => {
      const el = sec.current;
      const t = track.current;
      if (!el || !t) return;
      const dist = Math.max(0, t.scrollWidth - window.innerWidth);
      el.style.setProperty('--dist', `${dist}px`);
      el.style.height = `calc(100svh + ${dist}px)`;
      setPinned(dist > 0);
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (track.current) ro.observe(track.current);
    window.addEventListener('resize', measure);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [s.items.length]);
  return (
    <section id={s.id} ref={sec} className={`c-gallery${pinned ? ' is-pinned' : ''}`} data-p="pin">
      <div className="c-gallery__sticky">
        <Head s={s} />
        <div ref={track} className="c-gallery__track">
          {s.items.map((it, k) => (
            <figure key={k} className={`c-gal c-gal--${k % 3}`}>
              <div className="c-gal__img"><img src={img(it.src, 900)} srcSet={srcSet(it.src, [480, 900, 1300])} sizes="(min-width: 900px) 34vw, 78vw" alt={it.alt} loading="lazy" /></div>
              <figcaption><span>{pad2(k + 1)}</span>{it.caption ?? it.alt}</figcaption>
            </figure>
          ))}
        </div>
        <div className="c-gallery__bar" aria-hidden="true"><i /></div>
      </div>
    </section>
  );
}

/* ───────── Equipo ───────── */
function Team({ s }: { s: SectionOf<'team'> }) {
  return (
    <section id={s.id} className="c-team">
      <Head s={s} />
      <ul className="c-team__grid">
        {s.items.map((m, k) => (
          <li key={k} className="c-member" style={v({ '--i': k })} tabIndex={0}>
            <div className="c-member__img c-mask" data-r=""><img src={img(m.image.src, 600, 780)} alt={m.image.alt} loading="lazy" /></div>
            <div className="c-member__info">
              <h3>{m.name}</h3>
              <p className="c-member__role">{m.role}</p>
              <p className="c-member__bio">{m.bio}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ───────── Testimonios ───────── */
function Testimonials({ s }: { s: SectionOf<'testimonials'> }) {
  const { t } = useSiteUi();
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const n = s.items.length;
  useEffect(() => {
    if (paused || n < 2 || reducedMotion()) return;
    const t = window.setTimeout(() => setI((x) => (x + 1) % n), 6500);
    return () => window.clearTimeout(t);
  }, [i, paused, n]);
  return (
    <section
      id={s.id}
      className="c-testi"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <Head s={s} center />
      <div className="c-testi__stage" aria-live="polite">
        {s.items.map((q, k) => (
          <figure key={k} className={k === i ? 'is-on' : ''} aria-hidden={k !== i}>
            <span className="c-testi__mark" aria-hidden="true">“</span>
            <blockquote>{q.quote}</blockquote>
            <figcaption><Stars value={q.rating ?? 5} size={12} /> <strong>{q.name}</strong>{q.detail && <em> · {q.detail}</em>}</figcaption>
          </figure>
        ))}
      </div>
      {n > 1 && (
        <div className="c-testi__nav">
          <button type="button" onClick={() => setI((i - 1 + n) % n)} aria-label={t('prev')}><Icon n="arrow" size={18} className="flip" /></button>
          <div className="c-testi__dots">
            {s.items.map((_, k) => (
              <button key={k} type="button" className={k === i ? 'is-on' : ''} onClick={() => setI(k)} aria-label={t('testimonial', { n: k + 1 })}>
                <i key={`${i}-${paused}`} className={paused ? 'is-paused' : ''} />
              </button>
            ))}
          </div>
          <button type="button" onClick={() => setI((i + 1) % n)} aria-label={t('next')}><Icon n="arrow" size={18} /></button>
        </div>
      )}
    </section>
  );
}

/* ───────── Reseñas de Google ───────── */
function Reviews({ s, site }: { s: SectionOf<'reviews'>; site: SiteContent }) {
  const { t } = useSiteUi();
  const url = site.contact.reviewsUrl?.trim();
  return (
    <section id={s.id} className="c-reviews">
      <div className="c-reviews__card" data-r="">
        <Stars value={5} size={30} className="c-reviews__stars" />
        {site.contact.rating ? <p className="c-reviews__score">{site.contact.rating.toFixed(1)}<span> {t('outOf5')}</span></p> : null}
        {s.title && <h2 className="c-title">{s.title}</h2>}
        <p className="c-intro-text">{s.text}</p>
        {url?.startsWith('http') && <a className="c-btn c-btn--gold" href={url} target="_blank" rel="noopener noreferrer"><span>{s.button}</span></a>}
      </div>
    </section>
  );
}

/* ───────── Preguntas ───────── */
function Faq({ s }: { s: SectionOf<'faq'> }) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section id={s.id} className="c-faq">
      <div className="c-faq__side"><Head s={s} /></div>
      <ul className="c-faq__list">
        {s.items.map((f, k) => (
          <li key={k} className={open === k ? 'is-open' : ''} data-r="" style={v({ '--i': k })}>
            <button type="button" aria-expanded={open === k} aria-controls={`${s.id}-a${k}`} onClick={() => setOpen(open === k ? null : k)}>
              <span className="c-faq__n">{pad2(k + 1)}</span>
              <span className="c-faq__q">{f.q}</span>
              <span className="c-faq__icon" aria-hidden="true" />
            </button>
            <div className="acc__panel" id={`${s.id}-a${k}`} role="region"><div><p>{f.a}</p></div></div>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ───────── Planes ───────── */
function Pricing({ s, site }: { s: SectionOf<'pricing'>; site: SiteContent }) {
  const { t } = useSiteUi();
  return (
    <section id={s.id} className="c-pricing">
      <Head s={s} center />
      <ul className="c-pricing__grid">
        {s.plans.map((p, k) => (
          <li key={k} className={p.highlight ? 'is-hl' : ''} data-r="" style={v({ '--i': k })}>
            {p.badge && <span className="c-pricing__badge">{p.badge}</span>}
            <h3>{p.name}</h3>
            <p className="c-pricing__price">{shekel(p.price)}<em>{p.period}</em></p>
            {p.description && <p>{p.description}</p>}
            <ul>{p.features.map((f) => <li key={f}><Icon n="check" size={15} />{f}</li>)}</ul>
            {waHref(site) && <a className="c-link" href={waHref(site, [['', t('interestPlan', { x: p.name })]])} target="_blank" rel="noopener noreferrer">{t('consult')} <Icon n="arrow" size={15} /></a>}
          </li>
        ))}
      </ul>
      {s.note && <p className="c-pricing__note">{s.note}</p>}
    </section>
  );
}

/* ───────── Ubicación y horarios ───────── */
function Location({ s, site }: { s: SectionOf<'location'>; site: SiteContent }) {
  const { t, locale } = useSiteUi();
  const q = mapQuery(site);
  const status = openLabel(site.hours, t, locale);
  return (
    <section id={s.id} className="c-location">
      <div className="c-location__map c-mask" data-r="">
        {q && <iframe src={mapEmbed(q, locale)} title={site.contact.address} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />}
        {q && <a className="c-location__open" href={mapLink(site)} target="_blank" rel="noopener noreferrer"><Icon n="pin" size={16} /> {t('directions')}</a>}
      </div>
      <div className="c-location__info">
        <Head s={s} />
        {s.text && <p className="c-intro-text" data-r="">{s.text}</p>}
        <p className="c-location__addr" data-r=""><Icon n="pin" size={18} stroke={1.2} />{site.contact.address}</p>
        {status && <p className={`c-status${status.open ? ' is-open' : ''}`} data-r=""><i />{status.text}</p>}
        <dl className="c-hours" data-r="">
          {weekRows(site.hours, locale).map((r) => (
            <div key={r.day} className={r.today ? 'is-today' : ''}>
              <dt>{r.name}{r.today && <b className="c-today"> · {t('today')}</b>}</dt>
              <dd dir="ltr">{r.h ? `${r.h.open} – ${r.h.close}` : t('closed')}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

/* ───────── Contacto / reserva ───────── */
function Contact({ s, site }: { s: SectionOf<'contact'>; site: SiteContent }) {
  const { t } = useSiteUi();
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const hero = site.sections.find((x): x is SectionOf<'hero'> => x.type === 'hero');
  const bg = s.image?.src ?? hero?.images[1]?.src ?? hero?.images[0]?.src;
  const wa = waHref(site, (s.questions ?? []).map((q, k) => [q.label, answers[k] ?? ''] as [string, string]));
  return (
    <section id={s.id} className="c-contact" data-p="">
      {bg && <div className="c-contact__bg" aria-hidden="true"><img src={img(bg, 1600)} alt="" loading="lazy" /></div>}
      <div className="c-contact__box">
        <Head s={s} center />
        <p className="c-intro-text" data-r="">{s.text}</p>
        {s.questions?.map((q, k) => (
          <fieldset key={k} className="c-chips" data-r="">
            <legend>{q.label.replace(/:$/, '')}</legend>
            {q.options.map((o) => (
              <button key={o} type="button" className={answers[k] === o ? 'is-on' : ''} aria-pressed={answers[k] === o} onClick={() => setAnswers({ ...answers, [k]: answers[k] === o ? '' : o })}>{o}</button>
            ))}
          </fieldset>
        ))}
        {wa && (
          <a className="c-btn c-btn--gold c-btn--lg" href={wa} target="_blank" rel="noopener noreferrer" data-r="">
            <Icon n="whatsapp" size={19} /><span>{s.button}</span>
          </a>
        )}
        <p className="c-contact__note" data-r="">{t('waNote')}</p>
        <div className="c-contact__alt" data-r="">
          {site.contact.phone && <a href={telHref(site.contact.phone)}><Icon n="phone" size={16} />{site.contact.phone}</a>}
          {site.contact.email && <a href={`mailto:${site.contact.email}`}><Icon n="mail" size={16} />{site.contact.email}</a>}
        </div>
      </div>
    </section>
  );
}

/* ───────── Pie ───────── */
function Footer({ site, go, toCatalog }: { site: SiteContent; go: Go; toCatalog: Ctx['toCatalog'] }) {
  const { t, locale } = useSiteUi();
  const cat = catalogHref(site.catalog);
  const today = weekRows(site.hours, locale).find((r) => r.today);
  const showHours = site.footer?.showHours !== false;
  const social = [
    site.contact.instagram && { n: 'instagram' as const, href: instagramHref(site.contact.instagram), label: 'Instagram' },
    site.contact.facebook && { n: 'facebook' as const, href: `https://facebook.com/${site.contact.facebook}`, label: 'Facebook' },
    site.contact.tiktok && { n: 'tiktok' as const, href: `https://tiktok.com/@${site.contact.tiktok}`, label: 'TikTok' },
  ].filter(Boolean) as { n: 'instagram' | 'facebook' | 'tiktok'; href: string; label: string }[];
  return (
    <footer className="c-footer">
      <p className="c-footer__word" aria-hidden="true" data-r="" dir="auto">
        {lettersByWord(site.brand.name).map((w, wi) => (
          <span key={wi} className="c-ln">{w.map(([ch, i]) => <span key={i} style={v({ '--i': i })}>{ch}</span>)}</span>
        ))}
      </p>
      <div className="c-footer__cols">
        <div>
          <h3>{site.brand.tagline}</h3>
          <p>{site.brand.description}</p>
          {site.footer?.text && <p className="c-footer__note">{site.footer.text}</p>}
        </div>
        <div>
          <h3>{t('visitUs')}</h3>
          <p>{site.contact.address}</p>
          {showHours && today && <p>{t('todayHours', { h: today.h ? `${today.h.open} – ${today.h.close}` : t('closed') })}</p>}
        </div>
        <div>
          <h3>{t('contact')}</h3>
          {site.contact.phone && <p><a href={telHref(site.contact.phone)}>{site.contact.phone}</a></p>}
          {site.contact.email && <p><a href={`mailto:${site.contact.email}`}>{site.contact.email}</a></p>}
          {cat && <p><a href={cat} onClick={toCatalog(cat)} className="c-link">{site.catalog.label} <Icon n="arrow" size={14} /></a></p>}
          {site.footer?.links?.map((l) => <p key={l.id}><a href={l.url} target={/^https?:/.test(l.url) ? '_blank' : undefined} rel="noopener noreferrer">{l.label}</a></p>)}
        </div>
        <div>
          <h3>{t('followUs')}</h3>
          <div className="c-footer__social">
            {social.map((x) => <a key={x.n} href={x.href} target="_blank" rel="noopener noreferrer" aria-label={x.label}><Icon n={x.n} size={20} /></a>)}
          </div>
          {site.contact.others?.map((o) => <p key={o.id}><a href={o.url} target="_blank" rel="noopener noreferrer">{o.name}</a></p>)}
        </div>
      </div>
      <div className="c-footer__bar">
        <span>© {new Date().getFullYear()} {site.brand.name}</span>
        <button type="button" onClick={() => go('main')} className="c-link">{t('backTop')} ↑</button>
        <span>{t('design')} · <a href="https://instagram.com/yair.rosenstein" target="_blank" rel="noopener noreferrer">RosenStudio</a></span>
        <AdminLink />
      </div>
    </footer>
  );
}

function FloatingWhatsapp({ site }: { site: SiteContent }) {
  const { scrolled } = useScrollState(typeof window !== 'undefined' ? window.innerHeight * 0.8 : 600);
  const { t } = useSiteUi();
  const wa = waHref(site);
  if (!wa) return null;
  return (
    <a className={`c-fab${scrolled ? ' is-on' : ''}`} href={wa} target="_blank" rel="noopener noreferrer" aria-label={t('writeWhatsapp')}>
      <Icon n="whatsapp" size={24} />
    </a>
  );
}

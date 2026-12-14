/**
 * Plantilla 2 · FUTURISTA / EXPERIMENTAL
 * Interfaz de "laboratorio": arranque con contador, fondo de grilla con foco que sigue
 * al puntero, cursor propio, tipografía gigante con palabras que rotan, tarjeta 3D,
 * cintas en movimiento, galería en carrusel 3D y un cuestionario que arma el mensaje.
 * Navegación: dock flotante inferior con indicador que se desliza.
 * En pantallas táctiles, los efectos de puntero se reemplazan por efectos de scroll.
 */
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent as RPointerEvent } from 'react';
import { navigate } from '@/app/router';
import type { TemplateProps } from '../../registry';
import type { SectionOf, SiteContent, SiteSection } from '../../types';
import { Icon, Stars } from '../../shared/Icon';
import {
  finePointer, playTransition, reducedMotion, useActiveSection, useCountUp, useInView, useReveal, useScrollProgress, useScrollState,
} from '../../shared/motion';
import {
  buttonLink, catalogHref, img, instagramHref, mapEmbed, mapLink, mapQuery, navItems, navVisible, openLabel, pad2, scrollToId, srcSet, telHref,
  visibleSections, waHref, weekRows, shekel } from '../../shared/helpers';
import type { SiteButton } from '../../types';
import { AdminLink, LangSwitch, useSiteUi } from '../../SiteUi';
import { numberLocale } from '../../i18n/strings';

const v = (o: Record<string, string | number>) => o as CSSProperties;
type Go = (id: string) => void;

export default function Futurist({ site }: TemplateProps) {
  const root = useRef<HTMLDivElement>(null);
  const sections = visibleSections(site);
  const { t } = useSiteUi();
  const fx = site.design?.effects ?? {};
  const bootKey = `ws-boot-${site.brand.name}`;
  const [boot, setBoot] = useState(() => {
    try {
      return fx.intro !== false && !reducedMotion() && !sessionStorage.getItem(bootKey);
    } catch {
      return false;
    }
  });
  useReveal(root);
  useScrollProgress(root);
  useGlobalPointer(root);

  const go: Go = (id) => playTransition('futr', () => scrollToId(id, 0, true), 520);
  const toCatalog = (href: string) => (e: React.MouseEvent) => {
    if (!href.startsWith('/')) return;
    e.preventDefault();
    playTransition('futr', () => navigate(href), 520);
  };

  return (
    <div ref={root} className="futr">
      <a className="skip" href="#main" onClick={(e) => { e.preventDefault(); scrollToId('main'); }}>{t('skip')}</a>
      {boot && <Boot name={site.brand.name} onDone={() => { try { sessionStorage.setItem(bootKey, '1'); } catch { /* */ } setBoot(false); }} />}
      <div className="f-bg" aria-hidden="true"><i className="f-orb f-orb--a" /><i className="f-orb f-orb--b" /></div>
      {fx.cursor !== false && <Cursor />}
      <TopBar site={site} go={go} toCatalog={toCatalog} />
      <main id="main">
        {sections.map((s) => <SectionView key={s.id} s={s} site={site} go={go} ready={!boot} toCatalog={toCatalog} />)}
      </main>
      <Footer site={site} go={go} toCatalog={toCatalog} />
      {navVisible(site) && <Dock site={site} go={go} />}
    </div>
  );
}

/** Posición del puntero en la ventana (--cx/--cy en px) para el foco de luz del fondo. */
function useGlobalPointer(root: React.RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const el = root.current;
    if (!el || !finePointer() || reducedMotion()) return;
    let raf = 0;
    let x = 0;
    let y = 0;
    const apply = () => {
      raf = 0;
      el.style.setProperty('--cx', `${x}px`);
      el.style.setProperty('--cy', `${y}px`);
    };
    const move = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      if (!raf) raf = requestAnimationFrame(apply);
    };
    window.addEventListener('pointermove', move, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', move);
    };
  }, [root]);
}

const UNNUMBERED = ['hero', 'stats', 'reviews', 'contact'];
function SectionView({ s, site, go, ready, toCatalog }: { s: SiteSection; site: SiteContent; go: Go; ready: boolean; toCatalog: (h: string) => (e: React.MouseEvent) => void }) {
  // Número de capítulo según el orden real de las secciones (el dueño puede reordenarlas).
  const n = visibleSections(site).filter((x) => !UNNUMBERED.includes(x.type)).indexOf(s) + 1 || undefined;
  switch (s.type) {
    case 'hero': return <><Hero s={s} site={site} go={go} ready={ready} toCatalog={toCatalog} />{site.design?.effects?.marquee !== false && <Bands site={site} />}</>;
    case 'stats': return <Stats s={s} />;
    case 'about': return <About s={s} n={n} />;
    case 'services': return <Services s={s} site={site} n={n} />;
    case 'features': return <Features s={s} n={n} />;
    case 'process': return <Process s={s} n={n} />;
    case 'pricing': return <Pricing s={s} site={site} n={n} />;
    case 'team': return <Team s={s} n={n} />;
    case 'gallery': return <Gallery s={s} n={n} />;
    case 'testimonials': return <Testimonials s={s} n={n} />;
    case 'reviews': return <Reviews s={s} site={site} />;
    case 'faq': return <Faq s={s} n={n} />;
    case 'location': return <Location s={s} site={site} n={n} />;
    case 'contact': return <Contact s={s} site={site} />;
    default: return null;
  }
}

/* ───────── Arranque ───────── */
function Boot({ name, onDone }: { name: string; onDone: () => void }) {
  const [n, setN] = useState(0);
  const [out, setOut] = useState(false);
  useEffect(() => {
    const t0 = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const k = Math.min(1, (now - t0) / 1000);
      setN(Math.round(k * 100));
      if (k < 1) raf = requestAnimationFrame(tick);
      else {
        setOut(true);
        window.setTimeout(onDone, 650);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <div className={`f-boot${out ? ' is-out' : ''}`} aria-hidden="true">
      <div className="f-boot__inner">
        <span className="f-mono">{name.toUpperCase()} // SYSTEM BOOT</span>
        <strong>{String(n).padStart(3, '0')}<em>%</em></strong>
        <i style={v({ '--k': n / 100 })} />
      </div>
    </div>
  );
}

/* ───────── Cursor propio (solo mouse) ───────── */
function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState('');
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!finePointer() || reducedMotion()) return;
    setOn(true);
    document.documentElement.classList.add('f-has-cursor');
    let x = innerWidth / 2;
    let y = innerHeight / 2;
    let rx = x;
    let ry = y;
    let raf = 0;
    const loop = () => {
      rx += (x - rx) * 0.18;
      ry += (y - ry) * 0.18;
      if (dot.current) dot.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      if (ring.current) ring.current.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
      raf = requestAnimationFrame(loop);
    };
    const move = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      ring.current?.parentElement?.classList.add('f-cursor-on');
      const t = (e.target as HTMLElement).closest<HTMLElement>('a, button, [data-cursor], input, label');
      ring.current?.classList.toggle('is-hover', !!t);
      setLabel(t?.dataset.cursor ?? '');
    };
    window.addEventListener('pointermove', move, { passive: true });
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', move);
      document.documentElement.classList.remove('f-has-cursor');
    };
  }, []);
  if (!on) return null;
  return (
    <>
      <div ref={ring} className={`f-ring${label ? ' has-label' : ''}`} aria-hidden="true"><span>{label}</span></div>
      <div ref={dot} className="f-dot" aria-hidden="true" />
    </>
  );
}

/** Botón magnético: se acerca al puntero (solo mouse). */
function Magnetic({ children, className, href, onClick, external }: { children: React.ReactNode; className: string; href?: string; onClick?: (e: React.MouseEvent) => void; external?: boolean }) {
  const ref = useRef<HTMLAnchorElement & HTMLButtonElement>(null);
  const move = (e: RPointerEvent) => {
    if (e.pointerType !== 'mouse' || reducedMotion()) return;
    const el = ref.current!;
    const r = el.getBoundingClientRect();
    const dx = (e.clientX - r.left - r.width / 2) * 0.28;
    const dy = (e.clientY - r.top - r.height / 2) * 0.4;
    el.style.transform = `translate(${dx}px, ${dy}px)`;
  };
  const leave = () => {
    if (ref.current) ref.current.style.transform = '';
  };
  if (href)
    return (
      <a ref={ref} className={className} href={href} onClick={onClick} onPointerMove={move} onPointerLeave={leave} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
        {children}
      </a>
    );
  return <button ref={ref} type="button" className={className} onClick={onClick} onPointerMove={move} onPointerLeave={leave}>{children}</button>;
}

/** Botón magnético con destino configurable desde el panel. */
function MagLink({ site, b, className, go, toCatalog, icon = 'arrow' }: { site: SiteContent; b?: SiteButton; className: string; go: Go; toCatalog: (h: string) => (e: React.MouseEvent) => void; icon?: 'arrow' | 'arrowDown' }) {
  const l = buttonLink(site, b);
  if (!l || !b) return null;
  const onClick = l.section ? (e: React.MouseEvent) => { e.preventDefault(); go(l.section!); } : l.catalog ? toCatalog(l.href) : undefined;
  return <Magnetic className={className} href={l.href} external={l.external} onClick={onClick}><span>{b.label}</span><Icon n={l.section ? 'arrowDown' : icon} size={18} /></Magnetic>;
}

/** Indicador que se desliza de un botón a otro (funciona igual en LTR y RTL). */
function useSlidingIndicator(container: React.RefObject<HTMLElement | null>, active: string, center = false) {
  const prev = useRef<DOMRect | null>(null);
  useLayoutEffect(() => {
    const box = container.current;
    const ind = box?.querySelector<HTMLElement>('.f-ind');
    if (!box || !ind) return;
    const now = ind.getBoundingClientRect();
    const p = prev.current;
    if (p && now.width && !reducedMotion()) {
      ind.animate(
        [{ transform: `translateX(${p.left - now.left}px) scaleX(${p.width / now.width})`, transformOrigin: 'left' }, { transform: 'none', transformOrigin: 'left' }],
        { duration: 550, easing: 'cubic-bezier(.16,1,.3,1)' },
      );
    }
    prev.current = now;
    if (center) {
      const b = box.getBoundingClientRect();
      box.scrollBy({ left: now.left + now.width / 2 - (b.left + b.width / 2), behavior: reducedMotion() ? 'auto' : 'smooth' });
    }
  }, [active, container, center]);
}

/* ───────── Barra superior y dock ───────── */
function Pulse() {
  return (
    <svg className="f-pulse" viewBox="0 0 64 20" aria-hidden="true">
      <path d="M0 10h16l4-7 6 14 5-11 3 4h30" />
    </svg>
  );
}

function TopBar({ site, go, toCatalog }: { site: SiteContent; go: Go; toCatalog: (h: string) => (e: React.MouseEvent) => void }) {
  const { scrolled } = useScrollState(30);
  const cat = catalogHref(site.catalog);
  return (
    <header className={`f-top${scrolled ? ' is-scrolled' : ''}`}>
      <a href="#inicio" className="f-logo" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: reducedMotion() ? 'auto' : 'smooth' }); }} aria-label={`${site.brand.name}, inicio`}>
        {site.brand.logo ? <img src={site.brand.logo} alt="" /> : <span>{site.brand.name}</span>}
        <Pulse />
      </a>
      <div className="f-top__right">
        {cat && <a className="f-chip" href={cat} onClick={toCatalog(cat)}>{site.catalog.label}</a>}
        <LangSwitch className="f-lang" />
        <MagLink site={site} b={site.header?.cta} go={go} toCatalog={toCatalog} className="f-btn f-btn--sm f-top__cta" />
      </div>
    </header>
  );
}

function Dock({ site, go }: { site: SiteContent; go: Go }) {
  const items = navItems(site);
  const active = useActiveSection(items.map((i) => i.id));
  const bar = useRef<HTMLDivElement>(null);
  const { t } = useSiteUi();
  const { scrolled } = useScrollState(typeof window !== 'undefined' ? window.innerHeight * 0.6 : 400);
  useSlidingIndicator(bar, active, true);
  if (!items.length) return null;
  return (
    <nav className={`f-dock${scrolled ? ' is-on' : ''}`} aria-label={t('sections')}>
      <div ref={bar} className="f-dock__bar">
        {items.map((it) => (
          <button key={it.id} type="button" data-id={it.id} className={active === it.id ? 'is-on' : ''} aria-current={active === it.id} onClick={() => go(it.id)}>
            {active === it.id && <i className="f-ind" aria-hidden="true" />}
            <span>{it.label}</span>
          </button>
        ))}
      </div>
    </nav>
  );
}

/* ───────── Encabezados con texto que se "decodifica" ───────── */
const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/<>#*+';
const CYRILLIC = 'АБВГДЕЖЗИЙКЛМНОПРСТУФХЦЧШЩЭЮЯ0123456789/<>#*+';
const HEBREW = 'אבגדהוזחטיכלמנסעפצקרשת0123456789/#*+';
function Scramble({ text, className, as: Tag = 'h2' }: { text: string; className?: string; as?: 'h1' | 'h2' | 'h3' }) {
  const [ref, inView] = useInView<HTMLHeadingElement>();
  const [out, setOut] = useState(text);
  const { locale } = useSiteUi();
  useEffect(() => {
    if (!inView || reducedMotion() || locale === 'ar') return setOut(text);
    const GL = locale === 'he' ? HEBREW : locale === 'ru' ? CYRILLIC : GLYPHS;
    let frame = 0;
    let raf = 0;
    const total = 26;
    const step = () => {
      frame++;
      const k = frame / total;
      setOut([...text].map((ch, i) => (ch === ' ' || i / text.length < k ? ch : GL[(Math.random() * GL.length) | 0])).join(''));
      if (frame < total) raf = requestAnimationFrame(step);
      else setOut(text);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [inView, text, locale]);
  return <Tag ref={ref} className={className} aria-label={text}><span aria-hidden="true">{out}</span></Tag>;
}

function Head({ s, n }: { s: { eyebrow?: string; title?: string; intro?: string }; n?: number }) {
  return (
    <header className="f-head">
      {s.eyebrow && <p className="f-label" data-r="">{n != null && <b>{pad2(n)}</b>}// {s.eyebrow}</p>}
      {s.title && <Scramble text={s.title} className="f-title" />}
      {s.intro && <p className="f-lead" data-r="">{s.intro}</p>}
    </header>
  );
}

/* ───────── Portada ───────── */
function Clock() {
  const [t, setT] = useState(() => new Date());
  useEffect(() => {
    const i = window.setInterval(() => setT(new Date()), 1000);
    return () => window.clearInterval(i);
  }, []);
  return <>{t.toLocaleTimeString('es-AR', { timeZone: 'Asia/Jerusalem', hour12: false })}</>;
}

function Letters({ text, delay = 0 }: { text: string; delay?: number }) {
  const { locale } = useSiteUi();
  const parts = locale === 'ar' ? text.split(/(\s+)/).filter(Boolean) : [...text];
  return (
    <>
      {parts.map((ch, i) => (
        <span key={i} className="f-ch" style={v({ '--i': i + delay })}>{/^\s+$/.test(ch) ? '\u00A0' : ch}</span>
      ))}
    </>
  );
}

function Hero({ s, site, go, ready, toCatalog }: { s: SectionOf<'hero'>; site: SiteContent; go: Go; ready: boolean; toCatalog: (h: string) => (e: React.MouseEvent) => void }) {
  const [w, setW] = useState(0);
  const [im, setIm] = useState(0);
  const card = useRef<HTMLDivElement>(null);
  const words = s.words ?? [];
  const [first, ...rest] = s.title.split(' ');
  useEffect(() => {
    if (reducedMotion()) return;
    const a = words.length > 1 ? window.setInterval(() => setW((x) => (x + 1) % words.length), 2400) : 0;
    const b = s.images.length > 1 ? window.setInterval(() => setIm((x) => (x + 1) % s.images.length), 4200) : 0;
    return () => {
      window.clearInterval(a);
      window.clearInterval(b);
    };
  }, [words.length, s.images.length]);
  const tilt = (e: RPointerEvent) => {
    if (e.pointerType !== 'mouse' || reducedMotion() || !card.current) return;
    const r = card.current.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    card.current.style.setProperty('--rx', `${(0.5 - y) * 16}deg`);
    card.current.style.setProperty('--ry', `${(x - 0.5) * 20}deg`);
    card.current.style.setProperty('--gx', `${x * 100}%`);
    card.current.style.setProperty('--gy', `${y * 100}%`);
  };
  const untilt = () => {
    card.current?.style.removeProperty('--rx');
    card.current?.style.removeProperty('--ry');
  };
  return (
    <section id={s.id} className={`f-hero${ready ? ' is-ready' : ''}`} data-p="">
      <div className="f-hero__meta f-mono">
        <span><i className="f-live" />{s.eyebrow}</span>
        <span className="f-hero__clock">{site.contact.city?.toUpperCase().slice(0, 3) || 'LOC'} <Clock /></span>
      </div>
      <h1 className="f-hero__title" aria-label={`${s.title}${words.length ? `: ${words.join(', ')}` : ''}`}>
        <span className="f-line" aria-hidden="true" dir="auto"><Letters text={first} /></span>
        {words.length > 0 && (
          <span className="f-line f-line--words" aria-hidden="true" dir="auto">
            {words.map((x, k) => <span key={x} className={`f-word${k === w ? ' is-on' : ''}`}>{x}</span>)}
          </span>
        )}
        {rest.length > 0 && <span className="f-line f-line--out" aria-hidden="true" dir="auto"><Letters text={rest.join(' ')} delay={first.length} /></span>}
      </h1>
      <div className="f-hero__grid">
        <div className="f-hero__copy">
          <p className="f-lead">{s.subtitle}</p>
          <div className="f-hero__ctas">
            <MagLink site={site} b={s.primary} go={go} toCatalog={toCatalog} className="f-btn" />
            <MagLink site={site} b={s.secondary} go={go} toCatalog={toCatalog} className="f-btn f-btn--ghost" />
          </div>
        </div>
        <div className="f-hero__visual" onPointerMove={tilt} onPointerLeave={untilt}>
          <div ref={card} className="f-card3d" data-cursor={site.brand.name.toUpperCase().slice(0, 8)}>
            {s.video && <video className="is-on" src={s.video} poster={s.images[0] ? img(s.images[0].src, 900, 1100) : undefined} autoPlay muted loop playsInline aria-hidden="true" />}
            {!s.video && s.images.map((x, k) => (
              <img key={x.src + k} src={img(x.src, 900, 1100)} alt={k === 0 ? x.alt : ''} className={k === im ? 'is-on' : ''} loading={k === 0 ? 'eager' : 'lazy'} fetchPriority={k === 0 ? 'high' : 'low'} />
            ))}
            <i className="f-card3d__glare" aria-hidden="true" />
            <i className="f-card3d__scan" aria-hidden="true" />
            <span className="f-corner f-corner--tl" /><span className="f-corner f-corner--br" />
            <div className="f-hud f-mono" aria-hidden="true">
              <span><i className="f-rec" />REC</span>
              <Bpm />
            </div>
          </div>
          {s.badges?.map((b, k) => <span key={b} className="f-orbit" style={v({ '--k': k, '--n': s.badges!.length })}><b>{b}</b></span>)}
        </div>
      </div>
    </section>
  );
}

function Bpm() {
  const [b, setB] = useState(128);
  useEffect(() => {
    if (reducedMotion()) return;
    const i = window.setInterval(() => setB(118 + Math.round(Math.random() * 26)), 900);
    return () => window.clearInterval(i);
  }, []);
  return (
    <span className="f-bpm">
      <svg viewBox="0 0 80 24" aria-hidden="true"><path d="M0 12h20l4-9 6 18 5-14 4 5h41" /></svg>
      {b} BPM
    </span>
  );
}

/** Cintas cruzadas en movimiento con las palabras clave del negocio. */
function Bands({ site }: { site: SiteContent }) {
  const hero = site.sections.find((x): x is SectionOf<'hero'> => x.type === 'hero');
  const svc = site.sections.find((x): x is SectionOf<'services'> => x.type === 'services');
  const words = [...(hero?.badges ?? []), ...(svc?.items.map((i) => i.name) ?? [])];
  if (!words.length) return null;
  const row = [...words, ...words].map((w, k) => <span key={k}>{w}<i>✦</i></span>);
  return (
    <div className="f-bands" aria-hidden="true">
      <div className="f-band f-band--a"><div>{row}{row}</div></div>
      <div className="f-band f-band--b"><div>{row}{row}</div></div>
    </div>
  );
}

/* ───────── Cifras con anillos ───────── */
function StatCard({ it, run, k }: { it: SectionOf<'stats'>['items'][number]; run: boolean; k: number }) {
  const { locale } = useSiteUi();
  const val = useCountUp(it.value, run, it.decimals ?? 0, 1400, numberLocale(locale));
  const frac = it.suffix?.includes('%') ? it.value / 100 : it.value <= 5 && it.decimals ? it.value / 5 : 0.78;
  return (
    <li className="f-stat" style={v({ '--i': k, '--f': run ? frac : 0 })}>
      <svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="44" /><circle cx="50" cy="50" r="44" className="f-stat__arc" pathLength={1} /></svg>
      <strong>{it.prefix}{val}<em>{it.suffix}</em></strong>
      <span>{it.label}</span>
    </li>
  );
}
function Stats({ s }: { s: SectionOf<'stats'> }) {
  const [ref, inView] = useInView<HTMLUListElement>();
  return (
    <section id={s.id} className="f-stats" aria-label={s.title ?? useSiteUi().t('stats')}>
      <ul ref={ref} className={`f-stats__grid${inView ? ' in' : ''}`}>
        {s.items.map((it, k) => <StatCard key={k} it={it} run={inView} k={k} />)}
      </ul>
    </section>
  );
}

/* ───────── Qué es ───────── */
function About({ s, n }: { s: SectionOf<'about'>; n?: number }) {
  return (
    <section id={s.id} className="f-about">
      <Head s={s} n={n} />
      <div className="f-about__grid">
        <div className="f-about__text">
          {s.paragraphs.map((p, k) => <p key={k} data-r="" style={v({ '--i': k })}>{p}</p>)}
          {s.highlights && (
            <ul className="f-checks">
              {s.highlights.map((h, k) => <li key={h} data-r="" style={v({ '--i': k + 2 })}><Icon n="check" size={16} />{h}</li>)}
            </ul>
          )}
          {s.quote && <blockquote className="f-quote" data-r="">{s.quote}{s.signature && <cite>— {s.signature}</cite>}</blockquote>}
        </div>
        {s.images[0] && (
          <figure className="f-about__img" data-r="">
            <img src={img(s.images[0].src, 1000, 800)} srcSet={srcSet(s.images[0].src, [500, 1000, 1400], 0.8)} sizes="(min-width: 900px) 45vw, 92vw" alt={s.images[0].alt} loading="lazy" />
            <i className="f-about__scan" aria-hidden="true" />
            <figcaption className="f-mono">IMG_01</figcaption>
          </figure>
        )}
      </div>
    </section>
  );
}

/* ───────── Programas con filtro ───────── */
function Services({ s, site, n }: { s: SectionOf<'services'>; site: SiteContent; n?: number }) {
  const cats = useMemo(() => [...new Set(s.items.map((i) => i.category).filter(Boolean) as string[])], [s.items]);
  const [cat, setCat] = useState('');
  const { t } = useSiteUi();
  const tabs = useRef<HTMLDivElement>(null);
  useSlidingIndicator(tabs, cat);
  const list = s.items.filter((i) => !cat || i.category === cat);
  const glow = (e: RPointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse') return;
    const card = (e.target as HTMLElement).closest<HTMLElement>('.f-prog');
    if (!card) return;
    const r = card.getBoundingClientRect();
    card.style.setProperty('--mx', `${e.clientX - r.left}px`);
    card.style.setProperty('--my', `${e.clientY - r.top}px`);
  };
  return (
    <section id={s.id} className="f-services">
      <Head s={s} n={n} />
      {cats.length > 1 && (
        <div ref={tabs} className="f-tabs" role="tablist" aria-label={t('filter')}>
          <button type="button" role="tab" aria-selected={!cat} className={!cat ? 'is-on' : ''} onClick={() => setCat('')}>{!cat && <i className="f-ind" aria-hidden="true" />}<span>{t('all')}</span></button>
          {cats.map((c) => <button key={c} type="button" role="tab" aria-selected={cat === c} className={cat === c ? 'is-on' : ''} onClick={() => setCat(c)}>{cat === c && <i className="f-ind" aria-hidden="true" />}<span>{c}</span></button>)}
        </div>
      )}
      <ul className="f-progs" onPointerMove={glow} key={cat}>
        {list.map((it, k) => {
          const wa = waHref(site, [['', t('interest', { x: it.name })]]);
          return (
            <li key={it.id} className="f-prog" style={v({ '--i': k })}>
              {it.image && <div className="f-prog__img"><img src={img(it.image.src, 700, 460)} alt={it.image.alt} loading="lazy" /></div>}
              <div className="f-prog__body">
                <span className="f-mono f-prog__id">P-{pad2(s.items.indexOf(it) + 1)}{it.category ? ` · ${it.category}` : ''}</span>
                <h3>{it.name}</h3>
                <p>{it.description}</p>
                {it.tags && <ul className="f-tags">{it.tags.map((t) => <li key={t}>{t}</li>)}</ul>}
                <div className="f-prog__foot">
                  <span className="f-mono">{it.detail}</span>
                  {it.price && <strong>{shekel(it.price)}</strong>}
                </div>
                {wa && s.cta && <a className="f-prog__cta" href={wa} target="_blank" rel="noopener noreferrer">{s.cta}<Icon n="arrow" size={16} /></a>}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/* ───────── Ventajas (bento) ───────── */
function Features({ s, n }: { s: SectionOf<'features'>; n?: number }) {
  return (
    <section id={s.id} className="f-features">
      <Head s={s} n={n} />
      <ul className="f-bento">
        {s.items.map((f, k) => (
          <li key={k} data-r="" style={v({ '--i': k })}>
            <span className="f-bento__icon">{f.icon ? <Icon n={f.icon} size={24} /> : pad2(k + 1)}</span>
            <span className="f-mono f-bento__n">{pad2(k + 1)}</span>
            <h3>{f.title}</h3>
            <p>{f.text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ───────── Cómo empezar: línea de tiempo ───────── */
function Process({ s, n }: { s: SectionOf<'process'>; n?: number }) {
  return (
    <section id={s.id} className="f-process" data-p="">
      <Head s={s} n={n} />
      <ol className="f-timeline">
        {s.items.map((it, k) => (
          <li key={k} data-r="" style={v({ '--i': k })}>
            <span className="f-timeline__node f-mono">{pad2(k + 1)}</span>
            <div>
              <h3>{it.title}</h3>
              <p>{it.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

/* ───────── Planes ───────── */
function Pricing({ s, site, n }: { s: SectionOf<'pricing'>; site: SiteContent; n?: number }) {
  const { t } = useSiteUi();
  return (
    <section id={s.id} className="f-pricing">
      <Head s={s} n={n} />
      <ul className="f-plans">
        {s.plans.map((p, k) => {
          const wa = waHref(site, [['', `${t('interestPlan', { x: p.name })} (${shekel(p.price)} ${p.period})`]]);
          return (
            <li key={k} className={`f-plan${p.highlight ? ' is-hl' : ''}`} data-r="" style={v({ '--i': k })}>
              <div className="f-plan__in">
                {p.badge && <span className="f-plan__badge f-mono">{p.badge}</span>}
                <h3>{p.name}</h3>
                {p.description && <p className="f-plan__desc">{p.description}</p>}
                <p className="f-plan__price">{shekel(p.price)}<em>{p.period}</em></p>
                <ul>{p.features.map((f) => <li key={f}><Icon n="check" size={15} />{f}</li>)}</ul>
                {wa && <a className={`f-btn${p.highlight ? '' : ' f-btn--ghost'}`} href={wa} target="_blank" rel="noopener noreferrer"><span>{t('choose', { x: p.name })}</span><Icon n="arrow" size={16} /></a>}
              </div>
            </li>
          );
        })}
      </ul>
      {s.note && <p className="f-note f-mono">* {s.note}</p>}
    </section>
  );
}

/* ───────── Equipo: tarjetas que giran ───────── */
function Team({ s, n }: { s: SectionOf<'team'>; n?: number }) {
  const [flip, setFlip] = useState<number | null>(null);
  const { t } = useSiteUi();
  return (
    <section id={s.id} className="f-team">
      <Head s={s} n={n} />
      <ul className="f-coaches">
        {s.items.map((m, k) => (
          <li key={k} data-r="" style={v({ '--i': k })}>
            <button type="button" className={`f-coach${flip === k ? ' is-flipped' : ''}`} aria-pressed={flip === k} onClick={() => setFlip(flip === k ? null : k)} data-cursor={t('flip')}>
              <span className="f-coach__front">
                <span className="f-coach__img"><img src={img(m.image.src, 600, 760)} alt={m.image.alt} loading="lazy" /><img src={img(m.image.src, 600, 760)} alt="" aria-hidden="true" loading="lazy" className="f-coach__ghost" /></span>
                <span className="f-coach__name">{m.name}</span>
                <span className="f-mono f-coach__role">{m.role}</span>
              </span>
              <span className="f-coach__back">
                <span className="f-mono">// {t('profile')}</span>
                <strong>{m.name}</strong>
                <span>{m.bio}</span>
                <span className="f-mono f-coach__hint">{t('flipBack')}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      <p className="f-note f-mono">{t('flipHint')}</p>
    </section>
  );
}

/* ───────── Galería en carrusel 3D ───────── */
function Gallery({ s, n }: { s: SectionOf<'gallery'>; n?: number }) {
  const track = useRef<HTMLDivElement>(null);
  const [cur, setCur] = useState(0);
  const { t: tr } = useSiteUi();
  useEffect(() => {
    const t = track.current;
    if (!t) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const box = t.getBoundingClientRect();
      const mid = box.left + box.width / 2;
      let best = 0;
      let bestD = Infinity;
      [...t.children].forEach((c, k) => {
        const el = c as HTMLElement;
        const r = el.getBoundingClientRect();
        const center = r.left + r.width / 2;
        const d = (center - mid) / (t.clientWidth / 1.4);
        el.style.setProperty('--d', Math.max(-1, Math.min(1, d)).toFixed(3));
        el.style.zIndex = String(100 - Math.round(Math.min(1, Math.abs(d)) * 100));
        if (Math.abs(d) < bestD) {
          bestD = Math.abs(d);
          best = k;
        }
      });
      setCur(best);
    };
    const on = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    t.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    return () => {
      cancelAnimationFrame(raf);
      t.removeEventListener('scroll', on);
      window.removeEventListener('resize', on);
    };
  }, [s.items.length]);
  const goTo = (k: number) => {
    const t = track.current;
    const el = t?.children[k] as HTMLElement | undefined;
    if (!t || !el) return;
    const box = t.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    t.scrollBy({ left: r.left + r.width / 2 - (box.left + box.width / 2), behavior: reducedMotion() ? 'auto' : 'smooth' });
  };
  return (
    <section id={s.id} className="f-gallery">
      <Head s={s} n={n} />
      <div ref={track} className="f-flow" data-cursor={tr('drag')} tabIndex={0} aria-label={tr('dragHint')}>
        {s.items.map((it, k) => (
          <figure key={k} className={k === cur ? 'is-on' : ''}>
            <img src={img(it.src, 800, 1000)} alt={it.alt} loading="lazy" />
            <figcaption className="f-mono">{pad2(k + 1)} · {it.caption ?? it.alt}</figcaption>
          </figure>
        ))}
      </div>
      <div className="f-flow__nav">
        <button type="button" onClick={() => goTo(Math.max(0, cur - 1))} aria-label={tr('prev')}><Icon n="arrow" size={18} className="f-flip" /></button>
        <span className="f-mono">{pad2(cur + 1)} / {pad2(s.items.length)}</span>
        <button type="button" onClick={() => goTo(Math.min(s.items.length - 1, cur + 1))} aria-label={tr('next')}><Icon n="arrow" size={18} /></button>
      </div>
    </section>
  );
}

/* ───────── Testimonios en cintas ───────── */
function Testimonials({ s, n }: { s: SectionOf<'testimonials'>; n?: number }) {
  const half = Math.ceil(s.items.length / 2);
  const rows = [s.items.slice(0, half), s.items.slice(half)].filter((r) => r.length);
  return (
    <section id={s.id} className="f-testi">
      <Head s={s} n={n} />
      <div className="f-testi__rows">
        {rows.map((row, r) => (
          <div key={r} className={`f-marquee${r ? ' f-marquee--rev' : ''}`}>
            <ul>
              {[...row, ...row, ...row, ...row].map((t, k) => (
                <li key={k} aria-hidden={k >= row.length}>
                  <Stars value={t.rating ?? 5} size={14} className="f-stars" />
                  <p>“{t.quote}”</p>
                  <span className="f-mono">{t.name}{t.detail ? ` · ${t.detail}` : ''}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ───────── Reseñas ───────── */
function Reviews({ s, site }: { s: SectionOf<'reviews'>; site: SiteContent }) {
  const url = site.contact.reviewsUrl?.trim();
  const [ref, inView] = useInView<HTMLDivElement>();
  const { t, locale } = useSiteUi();
  const score = useCountUp(site.contact.rating ?? 5, inView, 1, 1200, numberLocale(locale));
  return (
    <section id={s.id} className="f-reviews">
      <div ref={ref} className={`f-reviews__box${inView ? ' in' : ''}`}>
        <div className="f-reviews__score">
          <strong>{score}</strong>
          <Stars value={5} size={20} className="f-stars" />
          {site.contact.reviewCount ? <span className="f-mono">{t('reviewsOnGoogle', { n: site.contact.reviewCount })}</span> : null}
        </div>
        <div className="f-reviews__copy">
          {s.title && <h2 className="f-title f-title--sm">{s.title}</h2>}
          <p className="f-lead">{s.text}</p>
          {url?.startsWith('http') && <a className="f-btn" href={url} target="_blank" rel="noopener noreferrer"><span>{s.button}</span><Icon n="star" size={16} /></a>}
        </div>
      </div>
    </section>
  );
}

/* ───────── Preguntas (terminal) ───────── */
function Faq({ s, n }: { s: SectionOf<'faq'>; n?: number }) {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <section id={s.id} className="f-faq">
      <Head s={s} n={n} />
      <div className="f-term" data-r="">
        <div className="f-term__bar" aria-hidden="true"><i /><i /><i /><span className="f-mono">faq.sh</span></div>
        <ul>
          {s.items.map((f, k) => (
            <li key={k} className={open === k ? 'is-open' : ''}>
              <button type="button" aria-expanded={open === k} aria-controls={`${s.id}-a${k}`} onClick={() => setOpen(open === k ? null : k)}>
                <span className="f-mono f-term__p">{open === k ? '▾' : '›'}</span>
                <span>{f.q}</span>
              </button>
              <div className="acc__panel" id={`${s.id}-a${k}`} role="region"><div><p><span className="f-mono">→ </span>{f.a}<i className="f-caret" aria-hidden="true" /></p></div></div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ───────── Ubicación + horarios en barras de 24 h ───────── */
const toH = (t: string) => {
  const [h, m] = t.split(':').map(Number);
  return h + (m || 0) / 60;
};
function Location({ s, site, n }: { s: SectionOf<'location'>; site: SiteContent; n?: number }) {
  const q = mapQuery(site);
  const { t, locale } = useSiteUi();
  const status = openLabel(site.hours, t, locale);
  return (
    <section id={s.id} className="f-location">
      <Head s={s} n={n} />
      <div className="f-location__grid">
        <div className="f-map" data-r="">
          {q && <iframe src={mapEmbed(q, locale)} title={site.contact.address} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />}
          <i className="f-map__grid" aria-hidden="true" />
          <i className="f-map__pin" aria-hidden="true" />
          <span className="f-map__coords f-mono" aria-hidden="true">{site.contact.address.toUpperCase()}</span>
        </div>
        <div className="f-location__info" data-r="">
          {s.text && <p className="f-lead">{s.text}</p>}
          <p className="f-addr"><Icon n="pin" size={18} />{site.contact.address}</p>
          {status && <p className={`f-status f-mono${status.open ? ' is-open' : ''}`}><i />{status.text}</p>}
          <div className="f-week" role="table" aria-label={t('hours')}>
            {weekRows(site.hours, locale).map((r) => {
              const o = r.h ? toH(r.h.open) : 0;
              let c = r.h ? toH(r.h.close) : 0;
              if (r.h && c <= o) c = 24;
              return (
                <div key={r.day} role="row" className={r.today ? 'is-today' : ''}>
                  <span role="rowheader" className="f-mono">{r.short}</span>
                  <span role="cell" className="f-week__track">
                    {r.h && <i style={v({ '--a': o / 24, '--b': (c - o) / 24 })} />}
                  </span>
                  <span role="cell" className="f-mono f-week__txt">{r.h ? `${r.h.open}–${r.h.close}` : t('closed')}</span>
                </div>
              );
            })}
            <div className="f-week__scale f-mono" aria-hidden="true"><span>0</span><span>6</span><span>12</span><span>18</span><span>24</span></div>
          </div>
          {q && <a className="f-btn f-btn--ghost" href={mapLink(site)} target="_blank" rel="noopener noreferrer"><span>{t('directions')}</span><Icon n="external" size={16} /></a>}
        </div>
      </div>
    </section>
  );
}

/* ───────── Contacto: cuestionario que arma el mensaje ───────── */
function Contact({ s, site }: { s: SectionOf<'contact'>; site: SiteContent }) {
  const qs = s.questions ?? [];
  const { t } = useSiteUi();
  const [step, setStep] = useState(0);
  const [ans, setAns] = useState<string[]>([]);
  const done = step >= qs.length;
  const wa = waHref(site, qs.map((q, k) => [q.label, ans[k] ?? ''] as [string, string]));
  const pick = (k: number, o: string) => {
    const next = [...ans];
    next[k] = o;
    setAns(next);
    window.setTimeout(() => setStep(k + 1), reducedMotion() ? 0 : 260);
  };
  return (
    <section id={s.id} className="f-contact">
      <div className="f-contact__box" data-r="">
        <Head s={s} />
        <p className="f-lead">{s.text}</p>
        {qs.length > 0 && (
          <div className="f-quiz">
            <div className="f-quiz__steps" aria-hidden="true">
              {qs.map((_, k) => <i key={k} className={k < step ? 'is-done' : k === step ? 'is-on' : ''} />)}
            </div>
            {!done ? (
              <fieldset key={step} className="f-quiz__q">
                <legend><span className="f-mono">{pad2(step + 1)}/{pad2(qs.length)}</span> {qs[step].label.replace(/:$/, '')}</legend>
                <div className="f-quiz__opts">
                  {qs[step].options.map((o) => (
                    <button key={o} type="button" className={ans[step] === o ? 'is-on' : ''} aria-pressed={ans[step] === o} onClick={() => pick(step, o)}>{o}</button>
                  ))}
                </div>
                {step > 0 && <button type="button" className="f-quiz__back f-mono" onClick={() => setStep(step - 1)}>{t('back')}</button>}
              </fieldset>
            ) : (
              <div className="f-quiz__done">
                <ul className="f-mono">{qs.map((q, k) => <li key={k}><span>{q.label}</span> {ans[k]}</li>)}</ul>
                <button type="button" className="f-quiz__back f-mono" onClick={() => { setAns([]); setStep(0); }}>↺ {t('restart')}</button>
              </div>
            )}
          </div>
        )}
        {wa && (done || qs.length === 0) && (
          <a className="f-btn f-btn--lg" href={wa} target="_blank" rel="noopener noreferrer"><Icon n="whatsapp" size={20} /><span>{s.button}</span></a>
        )}
        <p className="f-note f-mono">{t('waNote')}</p>
        <div className="f-contact__alt">
          {site.contact.phone && <a href={telHref(site.contact.phone)}><Icon n="phone" size={16} />{site.contact.phone}</a>}
          {site.contact.email && <a href={`mailto:${site.contact.email}`}><Icon n="mail" size={16} />{site.contact.email}</a>}
          {site.contact.instagram && <a href={instagramHref(site.contact.instagram)} target="_blank" rel="noopener noreferrer"><Icon n="instagram" size={16} />@{site.contact.instagram}</a>}
        </div>
      </div>
    </section>
  );
}

/* ───────── Pie ───────── */
function Footer({ site, go, toCatalog }: { site: SiteContent; go: Go; toCatalog: (h: string) => (e: React.MouseEvent) => void }) {
  const { t, locale } = useSiteUi();
  const items = navItems(site);
  const cat = catalogHref(site.catalog);
  const today = weekRows(site.hours, locale).find((r) => r.today);
  return (
    <footer className="f-footer">
      <p className="f-footer__word" aria-hidden="true" data-cursor="">{site.brand.name}</p>
      <div className="f-footer__grid">
        <div>
          <p className="f-mono f-footer__h">// {site.brand.tagline}</p>
          <p>{site.brand.description}</p>
          {site.footer?.text && <p className="f-footer__note">{site.footer.text}</p>}
          {site.footer?.showHours !== false && today && <p className="f-mono f-footer__today">{t('todayHours', { h: today.h ? `${today.h.open}–${today.h.close}` : t('closed') })}</p>}
        </div>
        <nav aria-label={t('sections')}>
          <p className="f-mono f-footer__h">// {t('sections')}</p>
          <ul>{items.map((i) => <li key={i.id}><button type="button" onClick={() => go(i.id)}>{i.label}</button></li>)}</ul>
        </nav>
        <div>
          <p className="f-mono f-footer__h">// {t('contact')}</p>
          <ul>
            {site.contact.phone && <li><a href={telHref(site.contact.phone)}>{site.contact.phone}</a></li>}
            {site.contact.email && <li><a href={`mailto:${site.contact.email}`}>{site.contact.email}</a></li>}
            {site.contact.instagram && <li><a href={instagramHref(site.contact.instagram)} target="_blank" rel="noopener noreferrer">Instagram</a></li>}
            {site.contact.tiktok && <li><a href={`https://tiktok.com/@${site.contact.tiktok}`} target="_blank" rel="noopener noreferrer">TikTok</a></li>}
            {cat && <li><a href={cat} onClick={toCatalog(cat)}>{site.catalog.label}</a></li>}
            {site.contact.others?.map((o) => <li key={o.id}><a href={o.url} target="_blank" rel="noopener noreferrer">{o.name}</a></li>)}
            {site.footer?.links?.map((l) => <li key={l.id}><a href={l.url} target={/^https?:/.test(l.url) ? '_blank' : undefined} rel="noopener noreferrer">{l.label}</a></li>)}
          </ul>
        </div>
      </div>
      <div className="f-footer__bar f-mono">
        <span><i className="f-live" />{t('online')} · <Clock /></span>
        <span>© {new Date().getFullYear()} {site.brand.name}</span>
        <span>{t('design')} · <a href="https://instagram.com/yair.rosenstein" target="_blank" rel="noopener noreferrer">RosenStudio</a></span>
        <AdminLink className="f-mono" />
      </div>
    </footer>
  );
}

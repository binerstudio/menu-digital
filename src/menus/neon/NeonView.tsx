/**
 * Menú gemelo de la plantilla "Futurista" (Pulso): un tablero de energía.
 * Fondo de grilla con un foco que sigue el dedo o el puntero, nombre con efecto "glitch",
 * cinta inclinada que corre con las categorías, selector con indicador que se desliza
 * y tarjetas con borde de luz que gira, línea de escaneo sobre las fotos y números de serie.
 */
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { Business, Locale, MenuContent, Product } from '@/domain/types';
import { Link, useBase } from '@/app/router';
import { TAG_LABELS, useLocale } from '@/i18n';
import { SmartImage } from '@/ui/SmartImage';
import { IconBack } from '@/ui/icons';
import { ActionButtons } from '@/features/actions/ActionUI';
import { homeActions } from '@/features/actions/templates';
import { LanguageSwitcher } from '@/features/menu/LanguageSwitcher';
import { HoursSheet, OpenBadge, QuickActions, useHoursSheet } from '@/features/menu/BusinessInfo';
import { LocationReviews } from '@/features/menu/LocationReviews';
import { MenuFooter } from '@/features/menu/MenuPage';
import { Price } from '@/features/menu/bits';
import type { MenuSection } from '@/features/menu/usePublicMenu';
import { modeOf } from '@/theme/theme';
import { scrollToSection, siteHref, useActiveId, usePairStyle, useRevealIn } from '../pair/kit';
import { useLT } from '../text';

interface Props { menu: MenuContent; sections: MenuSection[]; locales: Locale[]; business: Business }

const secId = (s: MenuSection) => `nx-${s.category?.id ?? 'more'}`;
const pad2 = (n: number) => String(n).padStart(2, '0');

export default function NeonView({ menu, sections, locales, business }: Props) {
  const { locale } = useLocale();
  const lt = useLT();
  const { branding, info } = menu;
  const style = usePairStyle(branding, locale);
  const hours = useHoursSheet();
  const rootRef = useRef<HTMLDivElement>(null);
  const tabsRef = useRef<HTMLDivElement>(null);
  const ids = useMemo(() => sections.map(secId), [sections]);
  const [active, setActive] = useActiveId(ids, 170);
  const total = useMemo(() => sections.reduce((n, s) => n + s.products.length, 0), [sections]);
  const featured = useMemo(() => sections.flatMap((s) => s.products).filter((p) => p.featured && !p.soldOut), [sections]);
  const words = useMemo(() => branding.name.trim().split(/\s+/), [branding.name]);
  useRevealIn('.pm--neon', [sections, locale]);

  // Foco de luz que sigue al puntero (o al dedo).
  useEffect(() => {
    const el = rootRef.current;
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0;
    const move = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        el.style.setProperty('--cx', `${e.clientX}px`);
        el.style.setProperty('--cy', `${e.clientY}px`);
      });
    };
    addEventListener('pointermove', move, { passive: true });
    return () => removeEventListener('pointermove', move);
  }, []);

  // Indicador del selector: se desliza hasta la categoría activa.
  useLayoutEffect(() => {
    const row = tabsRef.current;
    const el = row?.querySelector<HTMLElement>(`[data-id="${active}"]`);
    if (!row || !el) return;
    row.style.setProperty('--ix', `${el.offsetLeft}px`);
    row.style.setProperty('--iw', `${el.offsetWidth}px`);
    row.scrollTo({ left: el.offsetLeft - row.clientWidth / 2 + el.offsetWidth / 2, behavior: 'smooth' });
  }, [active, sections, locale]);

  const go = (id: string) => {
    setActive(id);
    scrollToSection(id, 132);
  };

  const band = sections.map((s) => s.category?.name ?? lt('all'));

  return (
    <div ref={rootRef} className="theme menu pm pm--neon" style={style} data-mode={modeOf(branding)} data-type={branding.typeStyle}>
      <div className="nx-bg" aria-hidden><i className="nx-orb nx-orb--a" /><i className="nx-orb nx-orb--b" /></div>

      <header className="nx-top">
        {branding.pair ? (
          <a className="nx-chip" href={siteHref(business)}><IconBack size={14} className="flip-rtl" />{lt('site')}</a>
        ) : <span />}
        <span className="nx-top__id"><i className="nx-live" />{branding.name}<b>/{lt('menuWord')}</b></span>
        <LanguageSwitcher locales={locales} />
      </header>

      <section className="nx-hero">
        <p className="nx-mono nx-hero__kicker"><span>{'//'}</span> {lt('menuWord')} · {pad2(total)}</p>
        <h1 className="nx-hero__name" aria-label={branding.name}>
          {words.map((w, i) => (
            <span key={i} className="nx-glitch" data-text={w} aria-hidden style={{ ['--i' as string]: i }}>{w}</span>
          ))}
        </h1>
        {info.tagline && <p className="nx-hero__tag">{info.tagline}</p>}
        <div className="nx-hero__meta">
          <OpenBadge info={info} onClick={hours.show} />
          <span className="nx-mono nx-stat"><b>{pad2(sections.length)}</b> {lt('contents')}</span>
        </div>
        {branding.cover && (
          <div className="nx-hero__img">
            <SmartImage src={branding.cover.url} alt="" eager />
            <i className="nx-scan" />
          </div>
        )}
      </section>

      {band.length > 1 && (
        <div className="nx-band" aria-hidden>
          <div className="nx-band__track">
            {[0, 1].map((k) => (
              <span key={k}>{band.map((b, i) => <em key={i}>{b}<i>✦</i></em>)}</span>
            ))}
          </div>
        </div>
      )}

      {info.announcement && <p className="nx-note nx-mono" data-r><i className="nx-live" />{info.announcement}</p>}

      <div className="nx-wrap nx-quick" data-r>
        <QuickActions info={info} />
        <ActionButtons actions={homeActions(menu)} menu={menu} variant="row" />
      </div>

      {featured.length > 0 && (
        <section className="nx-wrap nx-block">
          <h2 className="nx-h2" data-r><span className="nx-mono">00</span>{lt('house')}</h2>
          <div className="nx-rail">
            {featured.map((p, i) => <Card key={p.id} p={p} n={i + 1} big />)}
          </div>
        </section>
      )}

      {sections.length > 1 && (
        <nav className="nx-tabs" ref={tabsRef} aria-label={lt('contents')}>
          <i className="nx-tabs__ind" aria-hidden />
          {sections.map((s, i) => (
            <button key={secId(s)} data-id={secId(s)} type="button" className={active === secId(s) ? 'is-on' : ''} onClick={() => go(secId(s))}>
              <small>{pad2(i + 1)}</small>{s.category?.name ?? lt('all')}
            </button>
          ))}
        </nav>
      )}

      <main className="nx-wrap">
        {sections.map((s, ci) => {
          const items = [...s.products.filter((p) => !p.soldOut), ...s.products.filter((p) => p.soldOut)];
          return (
            <section key={secId(s)} id={secId(s)} className="nx-block nx-sec">
              <h2 className="nx-h2" data-r>
                <span className="nx-mono">{pad2(ci + 1)}</span>
                {s.category?.name ?? lt('all')}
                <small className="nx-mono">[{pad2(s.products.length)}]</small>
              </h2>
              <div className="nx-grid">
                {items.map((p, i) => <Card key={p.id} p={p} n={i + 1} />)}
              </div>
            </section>
          );
        })}
      </main>

      <div className="sections nx-after">
        <LocationReviews info={info} businessName={branding.name} />
      </div>
      <MenuFooter menu={menu} locales={locales} />
      <HoursSheet info={info} open={hours.open} onClose={hours.hide} />
    </div>
  );
}

function Card({ p, n, big }: { p: Product; n: number; big?: boolean }) {
  const base = useBase();
  const { t, locale } = useLocale();
  const tags = (p.tags ?? []).slice(0, 2);
  const img = p.images[0];
  return (
    <Link
      to={`${base}/p/${encodeURIComponent(p.id)}`}
      className={`nx-card${big ? ' nx-card--big' : ''}${img ? '' : ' no-img'}${p.soldOut ? ' is-out' : ''}`}
      data-r
      style={{ ['--i' as string]: Math.min(n - 1, 5) }}
    >
      {img ? (
        <span className="nx-card__img" style={big ? undefined : { viewTransitionName: `img-${p.id}` }}>
          <SmartImage src={img.url} alt={p.name} />
          <i className="nx-scan" />
        </span>
      ) : (
        <span className="nx-card__ghost" aria-hidden>{pad2(n)}</span>
      )}
      <span className="nx-card__body">
        <span className="nx-mono nx-card__n">#{pad2(n)}{p.soldOut ? ` · ${t('soldOut')}` : ''}</span>
        <span className="nx-card__name">{p.name}</span>
        {p.description && <span className="nx-card__desc">{p.description}</span>}
        <span className="nx-card__foot">
          <Price product={p} />
          {tags.length > 0 && <span className="nx-card__tags">{tags.map((x) => <i key={x}>{TAG_LABELS[x]?.[locale]}</i>)}</span>}
          <span className="nx-card__go" aria-hidden>↗</span>
        </span>
      </span>
    </Link>
  );
}

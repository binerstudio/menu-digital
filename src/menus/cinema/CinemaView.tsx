/**
 * Menú gemelo de la plantilla "Cinematográfica" (Aurea): una carta en capítulos.
 * Portada con zoom lento y el nombre letra por letra, índice con números romanos,
 * firmas de la casa en una tira horizontal, y cada capítulo con su foto que se
 * descubre como un telón y la lista con líneas de puntos doradas hasta el precio.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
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
import { roman, scrollToSection, siteHref, useActiveId, usePairStyle, useRevealIn } from '../pair/kit';
import { useLT } from '../text';

interface Props { menu: MenuContent; sections: MenuSection[]; locales: Locale[]; business: Business }

/** Cada palabra en su renglón, cada letra con su índice para la animación. */
function lettersByWord(name: string) {
  let i = 0;
  return name.trim().split(/\s+/).map((w) => [...w].map((ch) => [ch, i++] as const));
}

const secId = (s: MenuSection) => `cm-${s.category?.id ?? 'more'}`;

export default function CinemaView({ menu, sections, locales, business }: Props) {
  const { locale } = useLocale();
  const lt = useLT();
  const { branding, info } = menu;
  const style = usePairStyle(branding, locale);
  const hours = useHoursSheet();
  const rootRef = useRef<HTMLDivElement>(null);
  const [solid, setSolid] = useState(false);
  const ids = useMemo(() => sections.map(secId), [sections]);
  const [active, setActive] = useActiveId(ids, 150);
  const railRef = useRef<HTMLDivElement>(null);
  const featured = useMemo(() => sections.flatMap((s) => s.products).filter((p) => p.featured && !p.soldOut && p.images[0]), [sections]);
  useRevealIn('.pm--cinema', [sections, locale]);

  // Progreso de lectura y desplazamiento suave de la portada.
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    let raf = 0;
    const on = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const max = document.documentElement.scrollHeight - innerHeight;
        el.style.setProperty('--sp', String(max > 0 ? Math.min(1, scrollY / max) : 0));
        el.style.setProperty('--sy', String(Math.min(scrollY, innerHeight)));
        setSolid(scrollY > innerHeight * 0.55);
      });
    };
    on();
    addEventListener('scroll', on, { passive: true });
    return () => {
      removeEventListener('scroll', on);
      cancelAnimationFrame(raf);
    };
  }, []);

  // La categoría activa queda centrada en la barra de capítulos.
  useEffect(() => {
    const row = railRef.current;
    const el = row?.querySelector<HTMLElement>('.is-on');
    if (row && el) row.scrollTo({ left: el.offsetLeft - row.clientWidth / 2 + el.offsetWidth / 2, behavior: 'smooth' });
  }, [active]);

  const go = (id: string) => {
    setActive(id);
    scrollToSection(id, 120);
  };

  return (
    <div ref={rootRef} className="theme menu pm pm--cinema" style={style} data-mode={modeOf(branding)} data-type={branding.typeStyle}>
      <div className="cm-progress" aria-hidden />

      <header className={`cm-bar${solid ? ' is-solid' : ''}`}>
        {branding.pair ? (
          <a className="cm-back" href={siteHref(business)}>
            <IconBack size={16} className="flip-rtl" />
            <span>{lt('site')}</span>
          </a>
        ) : <span />}
        <span className="cm-bar__name">{branding.name}</span>
        <LanguageSwitcher locales={locales} />
      </header>

      <section className="cm-hero">
        <div className="cm-hero__media">
          {branding.cover && <SmartImage src={branding.cover.url} alt="" eager />}
        </div>
        <div className="cm-hero__veil" />
        <div className="cm-hero__text">
          <span className="cm-eyebrow cm-eyebrow--center"><i />{lt('menuWord')}<i /></span>
          <h1 className="cm-hero__name" aria-label={branding.name} dir="auto">
            {lettersByWord(branding.name).map((word, w) => (
              <span className="cm-ln" key={w} aria-hidden>
                {word.map(([ch, i]) => <span key={i} style={{ ['--i' as string]: i }}>{ch}</span>)}
              </span>
            ))}
          </h1>
          {info.tagline && <p className="cm-hero__tag">{info.tagline}</p>}
          <div className="cm-hero__badge"><OpenBadge info={info} onClick={hours.show} /></div>
        </div>
        <button type="button" className="cm-cue" onClick={() => ids[0] && go(ids[0])}>
          <span>{lt('scroll')}</span>
          <i />
        </button>
      </section>

      {info.announcement && <p className="cm-note" data-r>{info.announcement}</p>}

      {sections.length > 1 && (
        <nav className="cm-index" aria-label={lt('contents')}>
          <span className="cm-eyebrow" data-r><i />{lt('contents')}</span>
          <ol>
            {sections.map((s, i) => (
              <li key={secId(s)} data-r style={{ ['--i' as string]: i }}>
                <button type="button" onClick={() => go(secId(s))}>
                  <span className="cm-index__n">{roman(i + 1)}</span>
                  <span className="cm-index__t">{s.category?.name ?? lt('all')}</span>
                  <i className="cm-dots" />
                  <span className="cm-index__c">{s.products.length}</span>
                </button>
              </li>
            ))}
          </ol>
        </nav>
      )}

      <div className="cm-quick" data-r>
        <QuickActions info={info} />
        <ActionButtons actions={homeActions(menu)} menu={menu} variant="row" />
      </div>

      {featured.length > 0 && (
        <section className="cm-house">
          <span className="cm-eyebrow" data-r><i />{lt('house')}</span>
          <div className="cm-house__rail">
            {featured.map((p, i) => <HouseCard key={p.id} p={p} i={i} n={featured.length} />)}
          </div>
        </section>
      )}

      {sections.length > 1 && (
        <div className={`cm-rail${solid ? ' is-on' : ''}`} ref={railRef}>
          {sections.map((s, i) => (
            <button key={secId(s)} type="button" className={active === secId(s) ? 'is-on' : ''} onClick={() => go(secId(s))}>
              <small>{roman(i + 1)}</small>{s.category?.name ?? lt('all')}
            </button>
          ))}
        </div>
      )}

      <main className="cm-main">
        {sections.map((s, ci) => {
          const items = [...s.products.filter((p) => !p.soldOut), ...s.products.filter((p) => p.soldOut)];
          const lead = items.find((p) => p.images[0] && !p.soldOut);
          return (
            <section key={secId(s)} id={secId(s)} className="cm-ch">
              <header className="cm-ch__head">
                <span className="cm-ch__num" aria-hidden data-r>{roman(ci + 1)}</span>
                <span className="cm-eyebrow" data-r><i />{lt('chapter')} {roman(ci + 1)}</span>
                <h2 className="cm-ch__title" data-r style={{ ['--i' as string]: 1 }}>{s.category?.name ?? lt('all')}</h2>
              </header>
              {lead && <Lead p={lead} flip={ci % 2 === 1} />}
              <ul className="cm-list">
                {items.filter((p) => p !== lead).map((p, i) => <Row key={p.id} p={p} i={i} />)}
              </ul>
            </section>
          );
        })}
      </main>

      <div className="sections cm-after">
        <LocationReviews info={info} businessName={branding.name} />
      </div>
      <MenuFooter menu={menu} locales={locales} />
      <HoursSheet info={info} open={hours.open} onClose={hours.hide} />
    </div>
  );
}

function HouseCard({ p, i, n }: { p: Product; i: number; n: number }) {
  const base = useBase();
  return (
    <Link to={`${base}/p/${encodeURIComponent(p.id)}`} className="cm-card" data-r style={{ ['--i' as string]: i }}>
      <span className="cm-card__img cm-mask">
        <SmartImage src={p.images[0]?.url} alt={p.name} eager={i < 2} />
      </span>
      <span className="cm-card__count">{String(i + 1).padStart(2, '0')} <i /> {String(n).padStart(2, '0')}</span>
      <span className="cm-card__name">{p.name}</span>
      <Price product={p} />
    </Link>
  );
}

function Lead({ p, flip }: { p: Product; flip: boolean }) {
  const base = useBase();
  return (
    <Link to={`${base}/p/${encodeURIComponent(p.id)}`} className={`cm-lead${flip ? ' is-flip' : ''}`} data-r>
      <span className="cm-lead__img cm-mask" style={{ viewTransitionName: `img-${p.id}` }}>
        <SmartImage src={p.images[0]?.url} alt={p.name} />
      </span>
      <span className="cm-lead__cap">
        <span className="cm-lead__name">{p.name}</span>
        {p.description && <span className="cm-lead__desc">{p.description}</span>}
        <Price product={p} />
      </span>
    </Link>
  );
}

function Row({ p, i }: { p: Product; i: number }) {
  const base = useBase();
  const { t, locale } = useLocale();
  const tag = p.tags?.find((x) => x === 'new' || x === 'limited' || x === 'popular' || x === 'recommended');
  return (
    <li data-r style={{ ['--i' as string]: Math.min(i, 6) }}>
      <Link to={`${base}/p/${encodeURIComponent(p.id)}`} className={`cm-row${p.soldOut ? ' is-out' : ''}`}>
        {p.images[0] && (
          <span className="cm-row__img">
            <SmartImage src={p.images[0].url} alt="" />
          </span>
        )}
        <span className="cm-row__body">
          <span className="cm-row__line">
            <span className="cm-row__name">{p.name}</span>
            <i className="cm-dots" />
            {p.soldOut ? <span className="cm-row__out">{t('soldOut')}</span> : <Price product={p} />}
          </span>
          {p.description && <span className="cm-row__desc">{p.description}</span>}
          {tag && !p.soldOut && <span className="cm-row__tag">{TAG_LABELS[tag]?.[locale]}</span>}
        </span>
      </Link>
    </li>
  );
}

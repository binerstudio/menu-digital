/**
 * Menú gemelo de la plantilla "Turnos" (Velvet): un tablero de precios de estudio.
 * Nombre gigante con relleno que sube, sello circular que gira, collage de fotos que flota,
 * filas que se llenan de color al pasar y botón "Reservar" que abre el turno en la página
 * con el servicio ya elegido.
 */
import { useEffect, useMemo, useRef } from 'react';
import type { Business, Locale, MenuContent, Product } from '@/domain/types';
import { Link, useBase } from '@/app/router';
import { useLocale } from '@/i18n';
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

const secId = (s: MenuSection) => `sl-${s.category?.id ?? 'more'}`;
const DURATION = /(\d{1,3})\s*(?:דק׳|דקות|min(?:utos|utes)?|мин)\.?/i;

/** Separa la duración ("60 דק׳") de la descripción para mostrarla como etiqueta. */
function splitDuration(desc?: string) {
  if (!desc) return { mins: '', text: '' };
  const m = desc.match(DURATION);
  if (!m) return { mins: '', text: desc };
  return { mins: m[1], text: desc.replace(m[0], '').replace(/^[\s·,.–-]+|[\s·,–-]+$/g, '').trim() };
}

export default function SalonView({ menu, sections, locales, business }: Props) {
  const { locale } = useLocale();
  const lt = useLT();
  const { branding, info } = menu;
  const style = usePairStyle(branding, locale);
  const hours = useHoursSheet();
  const rootRef = useRef<HTMLDivElement>(null);
  const ids = useMemo(() => sections.map(secId), [sections]);
  const [active, setActive] = useActiveId(ids, 160);
  const photos = useMemo(() => {
    const list = sections.flatMap((s) => s.products).filter((p) => p.images[0]).map((p) => p.images[0].url);
    return [branding.cover?.url, ...list].filter(Boolean).slice(0, 3) as string[];
  }, [sections, branding.cover]);
  const site = branding.pair ? siteHref(business) : '';
  useRevealIn('.pm--salon', [sections, locale]);

  // El collage se mueve un poco al bajar (cada foto a su velocidad).
  useEffect(() => {
    const el = rootRef.current;
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0;
    const on = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => el.style.setProperty('--sy', String(Math.min(scrollY, 1400))));
    };
    on();
    addEventListener('scroll', on, { passive: true });
    return () => removeEventListener('scroll', on);
  }, []);

  const go = (id: string) => {
    setActive(id);
    scrollToSection(id, 130);
  };
  const ring = `${branding.name} · ${lt('book')} · `.toUpperCase();

  return (
    <div ref={rootRef} className="theme menu pm pm--salon" style={style} data-mode={modeOf(branding)} data-type={branding.typeStyle}>
      <header className="sl-top">
        {site ? <a className="sl-back" href={site}><IconBack size={15} className="flip-rtl" />{lt('site')}</a> : <span />}
        <span className="sl-top__name">{branding.name}</span>
        <LanguageSwitcher locales={locales} />
      </header>

      <section className="sl-hero">
        <div className="sl-hero__text">
          <p className="sl-kicker">{lt('menuWord')}</p>
          <h1 className="sl-hero__name" data-text={branding.name}>{branding.name}</h1>
          {info.tagline && <p className="sl-hero__tag">{info.tagline}</p>}
          <OpenBadge info={info} onClick={hours.show} />
        </div>
        <div className="sl-collage" aria-hidden>
          {photos.map((src, i) => (
            <span key={i} className={`sl-collage__p sl-collage__p--${i}`}><SmartImage src={src} alt="" eager={i === 0} /></span>
          ))}
          <svg className="sl-seal" viewBox="0 0 200 200">
            <defs><path id="sl-ring" d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0" /></defs>
            <text direction="ltr"><textPath href="#sl-ring" textLength="486" lengthAdjust="spacing">{ring}</textPath></text>
          </svg>
        </div>
      </section>

      {info.announcement && <p className="sl-note" data-r>{info.announcement}</p>}

      <div className="sl-wrap sl-quick" data-r>
        <QuickActions info={info} />
        <ActionButtons actions={homeActions(menu)} menu={menu} variant="row" />
      </div>

      <div className="sl-wrap sl-board">
        {sections.length > 1 && (
          <nav className="sl-cats" aria-label={lt('contents')}>
            {sections.map((s) => (
              <button key={secId(s)} type="button" className={active === secId(s) ? 'is-on' : ''} onClick={() => go(secId(s))}>
                <span>{s.category?.name ?? lt('all')}</span>
                <small>{s.products.length}</small>
              </button>
            ))}
          </nav>
        )}
        <main className="sl-main">
          {sections.map((s) => {
            const items = [...s.products.filter((p) => !p.soldOut), ...s.products.filter((p) => p.soldOut)];
            return (
              <section key={secId(s)} id={secId(s)} className="sl-sec">
                <h2 className="sl-sec__title" data-r>{s.category?.name ?? lt('all')}</h2>
                <ul className="sl-rows">
                  {items.map((p, i) => <ServiceRow key={p.id} p={p} i={i} site={site} />)}
                </ul>
              </section>
            );
          })}
        </main>
      </div>

      {site && (
        <a className="sl-dock" href={`${site}?book=*`}>
          <span>{lt('book')}</span>
          <i aria-hidden>→</i>
        </a>
      )}

      <div className="sections sl-after">
        <LocationReviews info={info} businessName={branding.name} />
      </div>
      <MenuFooter menu={menu} locales={locales} />
      <HoursSheet info={info} open={hours.open} onClose={hours.hide} />
    </div>
  );
}

function ServiceRow({ p, i, site }: { p: Product; i: number; site: string }) {
  const base = useBase();
  const { t } = useLocale();
  const lt = useLT();
  const { mins, text } = splitDuration(p.description);
  return (
    <li className={`sl-row${p.soldOut ? ' is-out' : ''}`} data-r style={{ ['--i' as string]: Math.min(i, 6) }}>
      <Link to={`${base}/p/${encodeURIComponent(p.id)}`} className="sl-row__main">
        {p.images[0] && <span className="sl-row__img"><SmartImage src={p.images[0].url} alt="" /></span>}
        <span className="sl-row__body">
          <span className="sl-row__name">{p.name}</span>
          {text && <span className="sl-row__desc">{text}</span>}
        </span>
        {mins && <span className="sl-row__mins">{mins} {lt('min')}</span>}
        <span className="sl-row__price">{p.soldOut ? t('soldOut') : <Price product={p} />}</span>
      </Link>
      {site && !p.soldOut && (
        <a className="sl-row__book" href={`${site}?book=${encodeURIComponent(p.name)}`}>{lt('book')}</a>
      )}
    </li>
  );
}

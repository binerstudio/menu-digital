/**
 * Menú gemelo de la plantilla "Editorial" (Barro): la carta como una revista.
 * Portada con cabecera, sumario con números de página, cada sección es un artículo
 * con letra capital y foto que se endereza al aparecer, y el color de la página
 * cambia al leer (papel → tinta → arcilla), igual que en la página web.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import type { Business, Locale, MenuContent, Product } from '@/domain/types';
import { Link, useBase } from '@/app/router';
import { LOCALE_META, TAG_LABELS, useLocale } from '@/i18n';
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
import { scrollToSection, siteHref, usePairStyle, useRevealIn } from '../pair/kit';
import { useLT } from '../text';

interface Props { menu: MenuContent; sections: MenuSection[]; locales: Locale[]; business: Business }

type Tone = 'paper' | 'ink' | 'clay';
const TONES: Tone[] = ['paper', 'ink', 'paper', 'clay'];
const secId = (s: MenuSection) => `mg-${s.category?.id ?? 'more'}`;
const page = (i: number) => String(i * 4 + 6).padStart(2, '0');

/** El título con la última palabra en cursiva y color (como los títulos de la página). */
function Accent({ text }: { text: string }) {
  const words = text.trim().split(/\s+/);
  if (words.length < 2) return <em>{text}</em>;
  return <>{words.slice(0, -1).join(' ')} <em>{words[words.length - 1]}</em></>;
}

export default function MagazineView({ menu, sections, locales, business }: Props) {
  const { locale } = useLocale();
  const lt = useLT();
  const { branding, info } = menu;
  const style = usePairStyle(branding, locale);
  const hours = useHoursSheet();
  const rootRef = useRef<HTMLDivElement>(null);
  const [tone, setTone] = useState<Tone>('paper');
  const [running, setRunning] = useState<{ name: string; page: string } | null>(null);
  useRevealIn('.pm--magazine', [sections, locale]);

  const date = useMemo(() => {
    try {
      return new Intl.DateTimeFormat(LOCALE_META[locale]?.intl ?? locale, { month: 'long', year: 'numeric' }).format(new Date());
    } catch {
      return '';
    }
  }, [locale]);

  // El tono de la página y la cabecera corrida siguen a la sección que se está leyendo.
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const els = [...root.querySelectorAll<HTMLElement>('[data-tone]')];
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const el = e.target as HTMLElement;
          setTone((el.dataset.tone as Tone) || 'paper');
          setRunning(el.dataset.name ? { name: el.dataset.name, page: el.dataset.page || '' } : null);
        }
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [sections]);

  const go = (id: string) => scrollToSection(id, 70);
  const lead = (s: MenuSection) => s.products.find((p) => p.images[0] && !p.soldOut);

  return (
    <div ref={rootRef} className={`theme menu pm pm--magazine tone-${tone}`} style={style} data-mode={modeOf(branding)} data-type={branding.typeStyle}>
      <header className={`mg-run${running ? ' is-on' : ''}`} aria-hidden={!running}>
        <span>{branding.name}</span>
        <i />
        <span className="mg-run__sec">{running?.name}</span>
        <span className="mg-run__pg">{running ? `${lt('page')} ${running.page}` : ''}</span>
      </header>

      <section className="mg-cover" data-tone="paper">
        <div className="mg-top">
          {branding.pair ? (
            <a className="mg-back" href={siteHref(business)}><IconBack size={15} className="flip-rtl" />{lt('site')}</a>
          ) : <span />}
          <LanguageSwitcher locales={locales} />
        </div>
        <div className="mg-mast">
          <p className="mg-kicker mg-mast__line"><span>{lt('issue')} Nº {String(new Date().getMonth() + 1).padStart(2, '0')}</span><span>{date}</span><span>{lt('menuWord')}</span></p>
          <h1 className="mg-mast__name">{branding.name}</h1>
          {info.tagline && <p className="mg-mast__deck">{info.tagline}</p>}
          <OpenBadge info={info} onClick={hours.show} />
        </div>
        {branding.cover && (
          <figure className="mg-cover__fig" data-r>
            <SmartImage src={branding.cover.url} alt="" eager />
            <figcaption className="mg-kicker">Fig. 01 — {branding.name}</figcaption>
          </figure>
        )}
      </section>

      {sections.length > 1 && (
        <nav className="mg-wrap mg-toc" data-tone="paper" aria-label={lt('contents')}>
          <h2 className="mg-kicker" data-r>{lt('contents')}</h2>
          <ol>
            {sections.map((s, i) => (
              <li key={secId(s)} data-r style={{ ['--i' as string]: i }}>
                <button type="button" onClick={() => go(secId(s))}>
                  <span className="mg-toc__pg">{page(i)}</span>
                  <span className="mg-toc__t">{s.category?.name ?? lt('all')}</span>
                  <span className="mg-toc__n">{s.products.length}</span>
                </button>
              </li>
            ))}
          </ol>
        </nav>
      )}

      <div className="mg-wrap mg-quick" data-tone="paper" data-r>
        <QuickActions info={info} />
        <ActionButtons actions={homeActions(menu)} menu={menu} variant="row" />
      </div>

      {sections.map((s, ci) => {
        const name = s.category?.name ?? lt('all');
        const feat = lead(s);
        const rest = [...s.products.filter((p) => p !== feat && !p.soldOut), ...s.products.filter((p) => p.soldOut)];
        const t = TONES[ci % TONES.length];
        return (
          <section key={secId(s)} id={secId(s)} className={`mg-art mg-art--${t}`} data-tone={t} data-name={name} data-page={page(ci)}>
            <div className="mg-wrap">
              <header className="mg-art__head">
                <p className="mg-kicker" data-r>{lt('chapter')} {String(ci + 1).padStart(2, '0')} · {lt('page')} {page(ci)}</p>
                <h2 className="mg-art__title" data-r style={{ ['--i' as string]: 1 }}><Accent text={name} /></h2>
              </header>
              {feat && <Feature p={feat} flip={ci % 2 === 1} />}
              {ci === 1 && info.announcement && (
                <blockquote className="mg-pull" data-r><span aria-hidden>“</span>{info.announcement}</blockquote>
              )}
              {rest.length > 0 && (
                <ul className="mg-list">
                  {rest.map((p, i) => <Entry key={p.id} p={p} i={i} />)}
                </ul>
              )}
            </div>
          </section>
        );
      })}

      <div className="mg-end" data-tone="paper">
        <div className="sections">
          <LocationReviews info={info} businessName={branding.name} />
        </div>
        <MenuFooter menu={menu} locales={locales} />
      </div>
      <HoursSheet info={info} open={hours.open} onClose={hours.hide} />
    </div>
  );
}

function Feature({ p, flip }: { p: Product; flip: boolean }) {
  const base = useBase();
  return (
    <Link to={`${base}/p/${encodeURIComponent(p.id)}`} className={`mg-feat${flip ? ' is-flip' : ''}`}>
      <figure className="mg-feat__img" data-r style={{ viewTransitionName: `img-${p.id}` }}>
        <SmartImage src={p.images[0]?.url} alt={p.name} />
      </figure>
      <div className="mg-feat__text" data-r style={{ ['--i' as string]: 2 }}>
        <h3 className="mg-feat__name">{p.name}</h3>
        {p.description && <p className="mg-feat__desc">{p.description}</p>}
        <span className="mg-feat__price"><Price product={p} /></span>
      </div>
    </Link>
  );
}

function Entry({ p, i }: { p: Product; i: number }) {
  const base = useBase();
  const { t, locale } = useLocale();
  const tag = p.tags?.[0];
  return (
    <li data-r style={{ ['--i' as string]: Math.min(i % 2 ? i - 1 : i, 6) }}>
      <Link to={`${base}/p/${encodeURIComponent(p.id)}`} className={`mg-entry${p.soldOut ? ' is-out' : ''}`}>
        {p.images[0] && <span className="mg-entry__img"><SmartImage src={p.images[0].url} alt="" /></span>}
        <span className="mg-entry__body">
          <span className="mg-entry__top">
            <span className="mg-entry__name">{p.name}</span>
            <span className="mg-entry__price">{p.soldOut ? t('soldOut') : <Price product={p} />}</span>
          </span>
          {p.description && <span className="mg-entry__desc">{p.description}</span>}
          {tag && !p.soldOut && <span className="mg-kicker mg-entry__tag">{TAG_LABELS[tag]?.[locale]}</span>}
        </span>
      </Link>
    </li>
  );
}

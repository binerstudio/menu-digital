/**
 * Menú gemelo de la plantilla "Pastelería" (Dulce): la vitrina para encargar por WhatsApp.
 * Ventana en arco con confites que caen, categorías como macarons, platos redondos que flotan
 * con etiqueta de precio colgante, y el carrito de encargos con el estilo de la marca.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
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
import { AddButton, CartDock, OptionSheet, cartEnabled } from '../express/CartUI';
import { scrollToSection, siteHref, useActiveId, usePairStyle, useRevealIn } from '../pair/kit';
import { useLT } from '../text';

interface Props { menu: MenuContent; sections: MenuSection[]; locales: Locale[]; business: Business }
const secId = (s: MenuSection) => `bkm-${s.category?.id ?? 'more'}`;
const DROPS = Array.from({ length: 12 }, (_, k) => k);

export default function BakeryView({ menu, sections, locales, business }: Props) {
  const { locale } = useLocale();
  const lt = useLT();
  const { branding, info } = menu;
  const style = usePairStyle(branding, locale);
  const hours = useHoursSheet();
  const cart = cartEnabled(menu);
  const [picking, setPicking] = useState<Product | null>(null);
  const ids = useMemo(() => sections.map(secId), [sections]);
  const [active, setActive] = useActiveId(ids, 150);
  const tabs = useRef<HTMLDivElement>(null);
  const fresh = useMemo(() => menu.products.filter((p) => p.featured && !p.soldOut && p.images[0]).sort((a, b) => a.sortOrder - b.sortOrder), [menu.products]);
  useRevealIn('.pm--bakery', [sections, locale]);

  useEffect(() => {
    const tr = tabs.current;
    const el = tr?.querySelector<HTMLElement>(`[data-t="${active}"]`);
    if (tr && el) tr.scrollTo({ left: el.offsetLeft - tr.clientWidth / 2 + el.offsetWidth / 2, behavior: 'smooth' });
  }, [active]);

  const go = (id: string) => {
    setActive(id);
    scrollToSection(id, 120);
  };
  const words = branding.name.trim().split(/\s+/);

  return (
    <div className={`theme menu pm pm--bakery ex${cart ? ' has-cart' : ''}`} style={style} data-mode={modeOf(branding)} data-type={branding.typeStyle}>
      <header className="bkm-top">
        {branding.pair ? (
          <a className="bkm-back" href={siteHref(business)}><IconBack size={15} className="flip-rtl" />{lt('site')}</a>
        ) : <span />}
        <span className="bkm-top__name">{branding.name}</span>
        <LanguageSwitcher locales={locales} />
      </header>

      <section className="bkm-hero">
        <div className="bkm-drops" aria-hidden>
          {DROPS.map((k) => <i key={k} style={{ ['--k' as string]: k, ['--x' as string]: `${(k * 53) % 100}%`, ['--d' as string]: `${8 + (k % 4) * 2.5}s` }} />)}
        </div>
        <div className="bkm-arch">
          {branding.cover && <SmartImage src={branding.cover.url} alt="" eager />}
        </div>
        <div className="bkm-hero__text">
          <h1 className="bkm-hero__name">
            {words.slice(0, -1).join(' ')}{words.length > 1 ? ' ' : ''}<em>{words[words.length - 1]}</em>
          </h1>
          {info.tagline && <p className="bkm-hero__tag">{info.tagline}</p>}
          <OpenBadge info={info} onClick={hours.show} />
        </div>
      </section>

      {info.announcement && <p className="bkm-note" data-r><span aria-hidden>♡</span>{info.announcement}</p>}

      <div className="bkm-wrap bkm-quick" data-r>
        <QuickActions info={info} />
        <ActionButtons actions={homeActions(menu)} menu={menu} variant="row" />
      </div>

      {fresh.length > 0 && (
        <section className="bkm-fresh">
          <h2 className="bkm-h2 bkm-wrap" data-r>{lt('hot')}</h2>
          <div className="bkm-fresh__rail">
            {fresh.map((p, i) => <Fresh key={p.id} p={p} i={i} cart={cart} businessId={business.id} onPick={setPicking} />)}
          </div>
        </section>
      )}

      {sections.length > 1 && (
        <nav className="bkm-tabs" aria-label={lt('contents')}>
          <div ref={tabs}>
            {sections.map((s, i) => (
              <button key={secId(s)} type="button" data-t={secId(s)} className={active === secId(s) ? 'is-on' : ''} style={{ ['--h' as string]: i }} onClick={() => go(secId(s))}>
                {s.category?.name ?? lt('all')}
              </button>
            ))}
          </div>
        </nav>
      )}

      <main className="bkm-wrap">
        {sections.map((s) => (
          <section key={secId(s)} id={secId(s)} className="bkm-sec">
            <h2 className="bkm-h2" data-r>{s.category?.name ?? lt('all')}</h2>
            <div className="bkm-grid">
              {s.products.map((p, i) => <Treat key={p.id} p={p} i={i} cart={cart} businessId={business.id} onPick={setPicking} />)}
            </div>
          </section>
        ))}
      </main>

      <div className="sections bkm-after">
        <LocationReviews info={info} businessName={branding.name} />
      </div>
      <MenuFooter menu={menu} locales={locales} />

      {cart && <CartDock menu={menu} businessId={business.id} />}
      {cart && <OptionSheet product={picking} businessId={business.id} onClose={() => setPicking(null)} />}
      <HoursSheet info={info} open={hours.open} onClose={hours.hide} />
    </div>
  );
}

type CardProps = { p: Product; i: number; cart: boolean; businessId: string; onPick: (p: Product) => void };

function Fresh({ p, i, cart, businessId, onPick }: CardProps) {
  const base = useBase();
  return (
    <article className="bkm-fresh__card" data-r style={{ ['--i' as string]: Math.min(i, 5) }}>
      <Link to={`${base}/p/${encodeURIComponent(p.id)}`}>
        <span className="bkm-fresh__img"><SmartImage src={p.images[0]?.url} alt={p.name} eager={i < 2} /></span>
        <span className="bkm-fresh__name">{p.name}</span>
        <Price product={p} />
      </Link>
      {cart && <div className="bkm-add"><AddButton product={p} businessId={businessId} onPick={onPick} /></div>}
    </article>
  );
}

function Treat({ p, i, cart, businessId, onPick }: CardProps) {
  const base = useBase();
  const { t } = useLocale();
  return (
    <article className={`bkm-treat${p.soldOut ? ' is-out' : ''}`} data-r style={{ ['--i' as string]: Math.min(i, 6), ['--sw' as string]: `${i % 2 ? 6 : -6}deg`, ['--bob' as string]: `${(i % 3) * -1.3}s` }}>
      <Link to={`${base}/p/${encodeURIComponent(p.id)}`} className="bkm-treat__link">
        <span className="bkm-treat__plate" style={{ viewTransitionName: `img-${p.id}` }}>
          {p.images[0] ? <SmartImage src={p.images[0].url} alt={p.name} /> : <span className="bkm-treat__ph" aria-hidden>♡</span>}
        </span>
        <span className="bkm-treat__tag">{p.soldOut ? t('soldOut') : <Price product={p} />}</span>
        <span className="bkm-treat__name">{p.name}</span>
        {p.description && <span className="bkm-treat__desc">{p.description}</span>}
      </Link>
      {cart && !p.soldOut && <div className="bkm-add"><AddButton product={p} businessId={businessId} onPick={onPick} /></div>}
    </article>
  );
}

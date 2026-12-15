/**
 * Menú gemelo de la plantilla "Pizzería" (Chispa): pedido por WhatsApp con estilo de calcomanías.
 * Portada con la pizza girando dentro de un plato, nombre que rebota letra por letra,
 * categorías como etiquetas gruesas, tarjetas con sombra dura y precio en sticker,
 * y el carrito del pedido (el mismo de la estructura Delivery) con el estilo de la marca.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import type { Business, Locale, MenuContent, Product } from '@/domain/types';
import { Link, useBase } from '@/app/router';
import { useLocale } from '@/i18n';
import { SmartImage } from '@/ui/SmartImage';
import { IconBack, IconSearch } from '@/ui/icons';
import { ActionButtons } from '@/features/actions/ActionUI';
import { homeActions } from '@/features/actions/templates';
import { LanguageSwitcher } from '@/features/menu/LanguageSwitcher';
import { HoursSheet, OpenBadge, QuickActions, useHoursSheet } from '@/features/menu/BusinessInfo';
import { LocationReviews } from '@/features/menu/LocationReviews';
import { MenuFooter } from '@/features/menu/MenuPage';
import { SearchSheet } from '@/features/menu/SearchSheet';
import { Price, Tags, discountPercent } from '@/features/menu/bits';
import type { MenuSection } from '@/features/menu/usePublicMenu';
import { modeOf } from '@/theme/theme';
import { AddButton, CartDock, OptionSheet, cartEnabled } from '../express/CartUI';
import { scrollToSection, siteHref, useActiveId, usePairStyle, useRevealIn } from '../pair/kit';
import { useLT } from '../text';

interface Props { menu: MenuContent; sections: MenuSection[]; locales: Locale[]; business: Business }
const secId = (s: MenuSection) => `pzm-${s.category?.id ?? 'more'}`;

export default function PizzaView({ menu, sections, locales, business }: Props) {
  const { locale, t } = useLocale();
  const lt = useLT();
  const { branding, info } = menu;
  const style = usePairStyle(branding, locale);
  const hours = useHoursSheet();
  const cart = cartEnabled(menu);
  const [picking, setPicking] = useState<Product | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const ids = useMemo(() => sections.map(secId), [sections]);
  const [active, setActive] = useActiveId(ids, 150);
  const tabs = useRef<HTMLDivElement>(null);
  const featured = useMemo(() => menu.products.filter((p) => p.featured && !p.soldOut).sort((a, b) => a.sortOrder - b.sortOrder), [menu.products]);
  useRevealIn('.pm--pizza', [sections, locale]);

  useEffect(() => {
    const tr = tabs.current;
    const el = tr?.querySelector<HTMLElement>(`[data-t="${active}"]`);
    if (tr && el) tr.scrollTo({ left: el.offsetLeft - tr.clientWidth / 2 + el.offsetWidth / 2, behavior: 'smooth' });
  }, [active]);

  const go = (id: string) => {
    setActive(id);
    scrollToSection(id, 126);
  };

  return (
    <div className={`theme menu pm pm--pizza ex${cart ? ' has-cart' : ''}`} style={style} data-mode={modeOf(branding)} data-type={branding.typeStyle}>
      <header className="pzm-top">
        {branding.pair ? (
          <a className="pzm-chip" href={siteHref(business)}><IconBack size={15} className="flip-rtl" />{lt('site')}</a>
        ) : <span />}
        <div className="pzm-top__end">
          <button type="button" className="pzm-round" onClick={() => setSearchOpen(true)} aria-label={t('search')}><IconSearch size={18} /></button>
          <LanguageSwitcher locales={locales} />
        </div>
      </header>

      <section className="pzm-hero">
        <div className="pzm-hero__text">
          {branding.logo && <SmartImage src={branding.logo.url} alt="" className="pzm-hero__logo" eager />}
          <h1 className="pzm-hero__name" aria-label={branding.name} dir="auto">
            {[...branding.name].map((ch, i) => <span key={i} aria-hidden style={{ ['--i' as string]: i }}>{ch === ' ' ? ' ' : ch}</span>)}
          </h1>
          {info.tagline && <p className="pzm-hero__tag">{info.tagline}</p>}
          <OpenBadge info={info} onClick={hours.show} />
        </div>
        {branding.cover && (
          <div className="pzm-plate" aria-hidden>
            <SmartImage src={branding.cover.url} alt="" eager />
          </div>
        )}
        <span className="pzm-sticker">{lt('orderWord')} ✦ WhatsApp</span>
      </section>

      {info.announcement && (
        <div className="pzm-band" aria-label={info.announcement}>
          <div aria-hidden>{[0, 1, 2, 3].map((i) => <span key={i}>{info.announcement}<i>★</i></span>)}</div>
        </div>
      )}

      <div className="pzm-wrap pzm-quick" data-r>
        <QuickActions info={info} />
        <ActionButtons actions={homeActions(menu)} menu={menu} variant="row" />
      </div>

      {featured.length > 0 && (
        <section className="pzm-wrap pzm-block">
          <h2 className="pzm-h2" data-r>{lt('house')}</h2>
          <div className="pzm-rail">
            {featured.map((p, i) => <Card key={p.id} p={p} i={i} cart={cart} businessId={business.id} onPick={setPicking} big />)}
          </div>
        </section>
      )}

      {sections.length > 1 && (
        <nav className="pzm-tabs" aria-label={lt('contents')}>
          <div ref={tabs}>
            {sections.map((s) => (
              <button key={secId(s)} type="button" data-t={secId(s)} className={active === secId(s) ? 'is-on' : ''} onClick={() => go(secId(s))}>
                {s.category?.name ?? lt('all')}
              </button>
            ))}
          </div>
        </nav>
      )}

      <main className="pzm-wrap">
        {sections.map((s) => (
          <section key={secId(s)} id={secId(s)} className="pzm-block pzm-sec">
            <h2 className="pzm-h2" data-r>{s.category?.name ?? lt('all')}<small>{s.products.length}</small></h2>
            <div className="pzm-grid">
              {s.products.map((p, i) => <Card key={p.id} p={p} i={i} cart={cart} businessId={business.id} onPick={setPicking} />)}
            </div>
          </section>
        ))}
      </main>

      <div className="sections pzm-after">
        <LocationReviews info={info} businessName={branding.name} />
      </div>
      <MenuFooter menu={menu} locales={locales} />

      {cart && <CartDock menu={menu} businessId={business.id} />}
      {cart && <OptionSheet product={picking} businessId={business.id} onClose={() => setPicking(null)} />}
      <SearchSheet menu={menu} open={searchOpen} onClose={() => setSearchOpen(false)} />
      <HoursSheet info={info} open={hours.open} onClose={hours.hide} />
    </div>
  );
}

function Card({ p, i, cart, businessId, onPick, big }: { p: Product; i: number; cart: boolean; businessId: string; onPick: (p: Product) => void; big?: boolean }) {
  const base = useBase();
  const { t } = useLocale();
  const off = discountPercent(p);
  return (
    <article className={`pzm-card${big ? ' pzm-card--big' : ''}${p.soldOut ? ' is-out' : ''}${p.images[0] ? '' : ' no-img'}`} data-r style={{ ['--i' as string]: Math.min(i, 6), ['--tilt' as string]: `${i % 2 ? 1.2 : -1.2}deg` }}>
      <Link to={`${base}/p/${encodeURIComponent(p.id)}`} className="pzm-card__link">
        {p.images[0] && (
          <span className="pzm-card__img" style={big ? undefined : { viewTransitionName: `img-${p.id}` }}>
            <SmartImage src={p.images[0].url} alt={p.name} eager={big && i < 2} />
            {off > 0 && !p.soldOut && <span className="pzm-off">−{off}%</span>}
          </span>
        )}
        <span className="pzm-card__body">
          <span className="pzm-card__name">{p.name}</span>
          {p.description && <span className="pzm-card__desc">{p.description}</span>}
          <span className="pzm-card__meta">
            <span className="pzm-price"><Price product={p} /></span>
            {p.soldOut ? <span className="tag tag--soldout">{t('soldOut')}</span> : <Tags product={p} max={1} />}
          </span>
        </span>
      </Link>
      {cart && !p.soldOut && <div className="pzm-card__add"><AddButton product={p} businessId={businessId} onPick={onPick} /></div>}
    </article>
  );
}

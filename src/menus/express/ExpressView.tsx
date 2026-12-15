/**
 * Estructura "Delivery": comida rápida, pizzerías, sushi, shawarma…
 * Portada grande, categorías fijas con indicador, productos en filas con botón "+",
 * y el pedido completo se arma acá y se envía al WhatsApp del negocio.
 */
import { useEffect, useRef, useState } from 'react';
import type { Business, Locale, MenuContent, Product } from '@/domain/types';
import { Link, useBase } from '@/app/router';
import { useLocale } from '@/i18n';
import { SmartImage } from '@/ui/SmartImage';
import { IconSearch } from '@/ui/icons';
import { ActionButtons } from '@/features/actions/ActionUI';
import { homeActions } from '@/features/actions/templates';
import { LanguageSwitcher } from '@/features/menu/LanguageSwitcher';
import { HoursSheet, OpenBadge, QuickActions, useHoursSheet } from '@/features/menu/BusinessInfo';
import { LocationReviews } from '@/features/menu/LocationReviews';
import { MenuFooter } from '@/features/menu/MenuPage';
import { SearchSheet } from '@/features/menu/SearchSheet';
import { Price, Tags, discountPercent } from '@/features/menu/bits';
import type { MenuSection } from '@/features/menu/usePublicMenu';
import { themeVars } from '@/theme/theme';
import { AddButton, CartDock, OptionSheet, cartEnabled } from './CartUI';

interface Props { menu: MenuContent; sections: MenuSection[]; locales: Locale[]; business: Business }
const secId = (s: MenuSection) => `x-${s.category?.id ?? 'more'}`;

export default function ExpressView({ menu, sections, locales, business }: Props) {
  const { t } = useLocale();
  const { branding, info } = menu;
  const hours = useHoursSheet();
  const [searchOpen, setSearchOpen] = useState(false);
  const [picking, setPicking] = useState<Product | null>(null);
  const cart = cartEnabled(menu);
  const featured = menu.products.filter((p) => p.featured && !p.soldOut).sort((a, b) => a.sortOrder - b.sortOrder);
  const heroRef = useRef<HTMLElement>(null);
  const [solid, setSolid] = useState(false);

  useEffect(() => {
    const el = heroRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setSolid(!e.isIntersecting), { rootMargin: '-70px 0px 0px 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div className={`theme menu ex${cart ? ' has-cart' : ''}`} style={themeVars(branding)} data-mode={branding.mode} data-type={branding.typeStyle}>
      <header className={`ex-top${solid ? ' is-solid' : ''}`}>
        <div className="ex-wrap ex-top__row">
          <span className="ex-top__name" aria-hidden={!solid}>{branding.name}</span>
          <div className="ex-top__end">
            <button type="button" className="round-btn" onClick={() => setSearchOpen(true)} aria-label={t('search')}>
              <IconSearch size={18} />
            </button>
            <LanguageSwitcher locales={locales} />
          </div>
        </div>
      </header>

      {branding.decor === 'sprinkles' && (
        <div className="ex-sprinkles" aria-hidden="true">
          {Array.from({ length: 14 }, (_, k) => <i key={k} style={{ ['--k' as string]: k, ['--x' as string]: `${(k * 53) % 100}%`, ['--d' as string]: `${9 + (k % 4) * 2.5}s` }} />)}
        </div>
      )}
      <section className={`ex-hero${branding.cover ? ' has-cover' : ''}`} ref={heroRef}>
        {branding.cover && <SmartImage src={branding.cover.url} alt="" className="ex-hero__img" eager />}
        <div className="ex-wrap ex-hero__content">
          {branding.logo && <SmartImage src={branding.logo.url} alt={branding.name} className="ex-hero__logo" eager />}
          <h1 className="ex-hero__name">{branding.name}</h1>
          {info.tagline && <p className="ex-hero__tag">{info.tagline}</p>}
          <OpenBadge info={info} onClick={hours.show} />
        </div>
      </section>

      {info.announcement && (
        <div className="ex-ticker" aria-label={info.announcement}>
          <div className="ex-ticker__track" aria-hidden>
            {[0, 1, 2, 3, 4, 5].map((i) => <span key={i}>{info.announcement}</span>)}
          </div>
        </div>
      )}

      <div className="ex-wrap ex-quick">
        <QuickActions info={info} />
        <ActionButtons actions={homeActions(menu)} menu={menu} variant="row" />
      </div>

      {featured.length > 0 && (
        <section className="ex-wrap ex-top-picks">
          <h2 className="ex-h2">{t('featured')}</h2>
          <div className="ex-picks">
            {featured.map((p, i) => (
              <Pick key={p.id} product={p} i={i} cart={cart} businessId={business.id} onPick={setPicking} />
            ))}
          </div>
        </section>
      )}

      <CategoryBar sections={sections} />

      <main className="ex-wrap ex-main">
        {sections.map((s) => (
          <section key={secId(s)} id={secId(s)} className="ex-sec">
            <h2 className="ex-h2 ex-sec__title">
              {s.category?.name ?? t('other')}
              <small>{s.products.length}</small>
            </h2>
            <div className="ex-list">
              {s.products.map((p, i) => (
                <Row key={p.id} product={p} i={i} cart={cart} businessId={business.id} onPick={setPicking} />
              ))}
            </div>
          </section>
        ))}
      </main>

      <div className="sections">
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

const href = (base: string, p: Product) => `${base}/p/${encodeURIComponent(p.id)}`;

function Row({ product: p, i, cart, businessId, onPick }: { product: Product; i: number; cart: boolean; businessId: string; onPick: (p: Product) => void }) {
  const base = useBase();
  const { t } = useLocale();
  const off = discountPercent(p);
  return (
    <article className={`ex-item${p.soldOut ? ' is-out' : ''}`} style={{ ['--i' as string]: Math.min(i, 8) }}>
      <Link to={href(base, p)} className="ex-item__link">
        <div className="ex-item__text">
          <h3 className="ex-item__name">{p.name}</h3>
          {p.description && <p className="ex-item__desc">{p.description}</p>}
          <div className="ex-item__meta">
            <Price product={p} />
            {p.soldOut ? <span className="tag tag--soldout">{t('soldOut')}</span> : <Tags product={p} max={2} />}
          </div>
        </div>
        <div className="ex-item__media" style={{ viewTransitionName: `img-${p.id}` }}>
          <SmartImage src={p.images[0]?.url} alt={p.name} />
          {off > 0 && !p.soldOut && <span className="ex-off">−{off}%</span>}
        </div>
      </Link>
      {cart && <div className="ex-item__add"><AddButton product={p} businessId={businessId} onPick={onPick} /></div>}
    </article>
  );
}

function Pick({ product: p, i, cart, businessId, onPick }: { product: Product; i: number; cart: boolean; businessId: string; onPick: (p: Product) => void }) {
  const base = useBase();
  return (
    <article className="ex-pick" style={{ ['--i' as string]: Math.min(i, 8) }}>
      <Link to={href(base, p)} className="ex-pick__link">
        <SmartImage src={p.images[0]?.url} alt={p.name} eager={i < 2} />
        <div className="ex-pick__text">
          <h3>{p.name}</h3>
          <Price product={p} />
        </div>
      </Link>
      {cart && <div className="ex-pick__add"><AddButton product={p} businessId={businessId} onPick={onPick} /></div>}
    </article>
  );
}

/** Categorías fijas arriba: la activa se marca sola al bajar. */
function CategoryBar({ sections }: { sections: MenuSection[] }) {
  const { t } = useLocale();
  const [active, setActive] = useState(sections[0] ? secId(sections[0]) : '');
  const track = useRef<HTMLDivElement>(null);
  const lock = useRef(0);

  useEffect(() => {
    const els = sections.map((s) => document.getElementById(secId(s))).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        if (Date.now() < lock.current) return;
        const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (vis[0]) setActive(vis[0].target.id);
      },
      { rootMargin: '-140px 0px -55% 0px' },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [sections]);

  useEffect(() => {
    const tr = track.current;
    const el = tr?.querySelector<HTMLElement>(`[data-t="${active}"]`);
    if (tr && el) tr.scrollTo({ left: el.offsetLeft - tr.clientWidth / 2 + el.offsetWidth / 2, behavior: 'smooth' });
  }, [active]);

  if (sections.length < 2) return null;
  return (
    <nav className="ex-cats" aria-label="categories">
      <div className="ex-cats__track" ref={track}>
        {sections.map((s) => {
          const id = secId(s);
          return (
            <button
              key={id}
              type="button"
              data-t={id}
              className={active === id ? 'is-on' : ''}
              aria-current={active === id}
              onClick={() => {
                lock.current = Date.now() + 900;
                setActive(id);
                document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
            >
              {s.category?.name ?? t('other')}
            </button>
          );
        })}
      </div>
    </nav>
  );
}

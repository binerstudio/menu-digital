/**
 * Estructura "Tienda": catálogo con buscador siempre visible, categorías como filtro,
 * orden por precio/nombre, filtros de oferta y disponibilidad, y variantes a la vista.
 * Para locales de venta (herramientas, vapes, tecnología, regalos…). Mismos datos que el menú clásico.
 */
import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import type { Business, Locale, MenuContent, Product } from '@/domain/types';
import { Link, useBase } from '@/app/router';
import { TAG_LABELS, useLocale } from '@/i18n';
import { SmartImage } from '@/ui/SmartImage';
import { IconBack, IconMegaphone, IconSearch, IconSliders, IconX } from '@/ui/icons';
import { ActionButtons } from '@/features/actions/ActionUI';
import { homeActions } from '@/features/actions/templates';
import { LanguageSwitcher } from '@/features/menu/LanguageSwitcher';
import { HoursSheet, OpenBadge, QuickActions, useHoursSheet } from '@/features/menu/BusinessInfo';
import { LocationReviews } from '@/features/menu/LocationReviews';
import { MenuFooter } from '@/features/menu/MenuPage';
import { Price, discountPercent } from '@/features/menu/bits';
import type { MenuSection } from '@/features/menu/usePublicMenu';
import { modeOf } from '@/theme/theme';
import { siteHref, usePairStyle } from '../pair/kit';
import { useLT } from '../text';

type Sort = 'featured' | 'priceAsc' | 'priceDesc' | 'name';
interface Props { menu: MenuContent; sections: MenuSection[]; locales: Locale[]; business: Business }

const PER_SECTION = 8;
const fold = (s: string) => s.toLocaleLowerCase().normalize('NFD').replace(/[̀-֑ͯ-ׇ]/g, '');
const minPrice = (p: Product) => (p.options?.length ? Math.min(...p.options.map((o) => o.priceAgorot)) : p.priceAgorot);

export default function StoreView({ menu, sections, locales, business }: Props) {
  const { locale } = useLocale();
  const lt = useLT();
  const { branding, info } = menu;
  const hours = useHoursSheet();
  const pairStyle = usePairStyle(branding, locale);
  const [query, setQuery] = useState('');
  const q = useDeferredValue(query);
  const [cat, setCat] = useState('all');
  const [sort, setSort] = useState<Sort>('featured');
  const [sale, setSale] = useState(false);
  const [stock, setStock] = useState(false);
  const toolsRef = useRef<HTMLDivElement>(null);
  const chipsRef = useRef<HTMLDivElement>(null);

  const catName = useMemo(() => new Map(menu.categories.map((c) => [c.id, c.name])), [menu.categories]);
  const ordered = useMemo(() => sections.flatMap((s) => s.products), [sections]);
  const secOf = useMemo(() => new Map(sections.flatMap((s) => s.products.map((p) => [p.id, s.category?.id ?? 'more'] as const))), [sections]);
  const hasSale = ordered.some((p) => discountPercent(p) > 0);
  const filtering = !!q.trim() || sale || stock || sort !== 'featured' || cat !== 'all';

  const results = useMemo(() => {
    const words = fold(q).split(/\s+/).filter(Boolean);
    let list = ordered.filter((p) => {
      if (cat !== 'all' && secOf.get(p.id) !== cat) return false;
      if (sale && !(discountPercent(p) > 0)) return false;
      if (stock && p.soldOut) return false;
      if (!words.length) return true;
      const hay = fold([p.name, p.description, catName.get(p.categoryId ?? '') ?? '', ...(p.options ?? []).map((o) => o.label), ...(p.tags ?? []).map((t) => TAG_LABELS[t]?.[locale] ?? '')].join(' '));
      return words.every((w) => hay.includes(w));
    });
    if (sort === 'priceAsc') list = [...list].sort((a, b) => minPrice(a) - minPrice(b));
    if (sort === 'priceDesc') list = [...list].sort((a, b) => minPrice(b) - minPrice(a));
    if (sort === 'name') list = [...list].sort((a, b) => a.name.localeCompare(b.name, locale));
    // Agotados al final, sin cambiar el resto del orden.
    return [...list.filter((p) => !p.soldOut), ...list.filter((p) => p.soldOut)];
  }, [ordered, secOf, q, cat, sale, stock, sort, catName, locale]);

  const featured = useMemo(() => ordered.filter((p) => p.featured && !p.soldOut), [ordered]);
  const filterKey = `${q}|${cat}|${sort}|${sale}|${stock}`;

  const reset = () => {
    setQuery('');
    setCat('all');
    setSort('featured');
    setSale(false);
    setStock(false);
  };
  const toResults = () => {
    const el = toolsRef.current;
    if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const pick = (id: string) => {
    setCat(id);
    toResults();
  };

  // La categoría elegida queda visible dentro de la fila de categorías.
  useEffect(() => {
    const row = chipsRef.current;
    const el = row?.querySelector<HTMLElement>('.is-on');
    if (row && el) row.scrollTo({ left: el.offsetLeft - row.clientWidth / 2 + el.offsetWidth / 2, behavior: 'smooth' });
  }, [cat]);

  return (
    <div className={`theme menu st${branding.pair ? ' pm pm--store' : ''}`} style={pairStyle} data-mode={modeOf(branding)} data-type={branding.typeStyle}>
      {info.announcement && (
        <div className="st-strip" aria-label={info.announcement}>
          <div className="st-strip__track" aria-hidden>
            {[0, 1, 2, 3].map((i) => (
              <span key={i}><IconMegaphone size={14} />{info.announcement}</span>
            ))}
          </div>
        </div>
      )}

      <header className="st-brand">
        <div className="st-wrap st-brand__row">
          <div className="st-brand__id">
            {branding.logo && <SmartImage src={branding.logo.url} alt="" className="st-brand__logo" eager />}
            <strong>{branding.name}</strong>
          </div>
          <div className="st-brand__tools">
            {branding.pair && (
              <a className="st-back" href={siteHref(business)}><IconBack size={14} className="flip-rtl" />{lt('site')}</a>
            )}
            <LanguageSwitcher locales={locales} />
          </div>
        </div>
      </header>

      <div className="st-sticky">
        <div className="st-wrap">
          <label className="st-search">
            <IconSearch size={18} />
            <input
              type="search"
              dir="auto"
              value={query}
              placeholder={lt('searchProducts')}
              aria-label={lt('searchProducts')}
              onChange={(e) => setQuery(e.target.value)}
              onFocus={toResults}
              enterKeyHint="search"
            />
            {query && (
              <button type="button" className="st-search__clear" onClick={() => setQuery('')} aria-label={lt('clearFilters')}>
                <IconX size={16} />
              </button>
            )}
          </label>
        </div>
        {sections.length > 1 && (
          <div className="st-chips" ref={chipsRef} role="tablist">
            <button type="button" role="tab" aria-selected={cat === 'all'} className={cat === 'all' ? 'is-on' : ''} onClick={() => pick('all')}>
              {lt('seeAll')}
            </button>
            {sections.map((s) => {
              const id = s.category?.id ?? 'more';
              return (
                <button key={id} type="button" role="tab" aria-selected={cat === id} className={cat === id ? 'is-on' : ''} onClick={() => pick(id)}>
                  {s.category?.name ?? lt('seeAll')}
                  <small>{s.products.length}</small>
                </button>
              );
            })}
          </div>
        )}
      </div>

      <section className={`st-wrap st-hero${branding.cover ? ' has-cover' : ''}`}>
        {branding.cover && <SmartImage src={branding.cover.url} alt="" className="st-hero__img" eager />}
        <div className="st-hero__text">
          <h1>{branding.name}</h1>
          {info.tagline && <p>{info.tagline}</p>}
          <OpenBadge info={info} onClick={hours.show} />
        </div>
      </section>

      <div className="st-wrap st-quick">
        <QuickActions info={info} />
        <ActionButtons actions={homeActions(menu)} menu={menu} variant="row" />
      </div>

      {!filtering && featured.length > 0 && (
        <section className="st-wrap st-block">
          <h2 className="st-h2">{lt('sortFeatured')}</h2>
          <div className="st-rail">
            {featured.map((p, i) => (
              <Tile key={p.id} product={p} i={i} big />
            ))}
          </div>
        </section>
      )}

      <div className="st-wrap st-tools" ref={toolsRef}>
        <span className="st-count" aria-live="polite">{lt('count', { n: results.length })}</span>
        <div className="st-tools__end">
          {hasSale && (
            <button type="button" className={`st-toggle${sale ? ' is-on' : ''}`} aria-pressed={sale} onClick={() => setSale((v) => !v)}>{lt('onSale')}</button>
          )}
          {ordered.some((p) => p.soldOut) && (
            <button type="button" className={`st-toggle${stock ? ' is-on' : ''}`} aria-pressed={stock} onClick={() => setStock((v) => !v)}>{lt('inStock')}</button>
          )}
          <label className="st-sort">
            <IconSliders size={16} />
            <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} aria-label={lt('sort')}>
              <option value="featured">{lt('sortFeatured')}</option>
              <option value="priceAsc">{lt('sortPriceAsc')}</option>
              <option value="priceDesc">{lt('sortPriceDesc')}</option>
              <option value="name">{lt('sortName')}</option>
            </select>
          </label>
        </div>
      </div>

      <main className="st-wrap st-main">
        {filtering ? (
          results.length ? (
            <div className="st-grid" key={filterKey}>
              {results.map((p, i) => (
                <Tile key={p.id} product={p} i={i} category={cat === 'all' ? catName.get(p.categoryId ?? '') : undefined} />
              ))}
            </div>
          ) : (
            <div className="st-empty">
              <p>{lt('noMatch')}</p>
              <button type="button" className="btn btn--ghost" onClick={reset}>{lt('clearFilters')}</button>
            </div>
          )
        ) : (
          sections.map((s) => {
            const id = s.category?.id ?? 'more';
            const items = [...s.products.filter((p) => !p.soldOut), ...s.products.filter((p) => p.soldOut)];
            return (
              <section key={id} className="st-block">
                <div className="st-sec-head">
                  <h2 className="st-h2">{s.category?.name ?? lt('seeAll')}</h2>
                  {sections.length > 1 && (
                    <button type="button" className="st-more" onClick={() => pick(id)}>
                      {lt('seeAll')} · {s.products.length}
                    </button>
                  )}
                </div>
                <div className="st-grid">
                  {items.slice(0, sections.length > 1 ? PER_SECTION : items.length).map((p, i) => (
                    <Tile key={p.id} product={p} i={i} />
                  ))}
                </div>
              </section>
            );
          })
        )}
      </main>

      <div className="sections">
        <LocationReviews info={info} businessName={branding.name} />
      </div>
      <MenuFooter menu={menu} locales={locales} />
      <HoursSheet info={info} open={hours.open} onClose={hours.hide} />
    </div>
  );
}

function Tile({ product: p, i, big, category }: { product: Product; i: number; big?: boolean; category?: string }) {
  const base = useBase();
  const { t, locale } = useLocale();
  const lt = useLT();
  const off = discountPercent(p);
  const opts = p.options ?? [];
  const tag = p.tags?.find((x) => x === 'new' || x === 'limited' || x === 'popular');
  return (
    <Link to={`${base}/p/${encodeURIComponent(p.id)}`} className={`st-tile${big ? ' st-tile--big' : ''}${p.soldOut ? ' is-out' : ''}`} style={{ ['--i' as string]: Math.min(i, 12) }}>
      <div className="st-tile__media" style={big ? undefined : { viewTransitionName: `img-${p.id}` }}>
        <SmartImage src={p.images[0]?.url} alt={p.name} eager={i < 4} />
        <div className="st-tile__flags">
          {p.soldOut ? <span className="st-flag st-flag--out">{t('soldOut')}</span> : off > 0 && <span className="st-flag st-flag--sale">−{off}%</span>}
          {!p.soldOut && tag && <span className="st-flag">{TAG_LABELS[tag][locale]}</span>}
        </div>
      </div>
      <div className="st-tile__body">
        {category && <span className="st-tile__cat">{category}</span>}
        <h3 className="st-tile__name">{p.name}</h3>
        {opts.length > 0 && (
          <span className="st-tile__opts" title={opts.map((o) => o.label).join(' · ')}>
            {opts.length <= 3 ? opts.map((o) => <i key={o.id}>{o.label}</i>) : lt('variants', { n: opts.length })}
          </span>
        )}
        <Price product={p} />
      </div>
    </Link>
  );
}

import { useEffect, useRef, useState } from 'react';
import type { Business, MenuContent } from '@/domain/types';
import { Link, useBase } from '@/app/router';
import { LOCALE_META, useLocale } from '@/i18n';
import { themeVars } from '@/theme/theme';
import { SmartImage } from '@/ui/SmartImage';
import { IconArrowUp, IconGrid, IconList, IconLock, IconMegaphone, IconSearch } from '@/ui/icons';
import { LanguageSwitcher } from './LanguageSwitcher';
import { FeaturedCard, ProductCard, ProductRow } from './ProductCard';
import { usePublicMenu, type MenuSection } from './usePublicMenu';
import { useBrandDocument } from './useBrandDocument';
import { HoursSheet, HoursTable, OpenBadge, QuickActions, useHoursSheet } from './BusinessInfo';
import { SearchSheet } from './SearchSheet';

type View = 'grid' | 'list';
const VIEW_KEY = 'menu.view';
const readView = (): View => {
  try {
    return localStorage.getItem(VIEW_KEY) === 'list' ? 'list' : 'grid';
  } catch {
    return 'grid';
  }
};

export function MenuPage({ business }: { business: Business }) {
  const { locale, t } = useLocale();
  const data = usePublicMenu(business, locale);
  const menu = data.status === 'ready' ? data.menu : undefined;
  useBrandDocument(menu?.branding);

  if (data.status === 'loading') return <MenuSkeleton />;
  if (!menu || data.status === 'empty') {
    return (
      <main className="theme empty-state">
        <p>{t('emptyMenu')}</p>
      </main>
    );
  }
  return <MenuView business={business} menu={menu} sections={data.sections} />;
}

function MenuView({ business, menu, sections }: { business: Business; menu: MenuContent; sections: MenuSection[] }) {
  const { t } = useLocale();
  const base = useBase();
  const { branding, info } = menu;
  const [view, setView] = useState<View>(readView);
  const [searchOpen, setSearchOpen] = useState(false);
  const hours = useHoursSheet();
  const heroRef = useRef<HTMLElement>(null);
  const [compact, setCompact] = useState(false);
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const el = heroRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setCompact(!e.isIntersecting), { rootMargin: '-64px 0px 0px 0px' });
    io.observe(el);
    const onScroll = () => setShowTop(window.scrollY > 1400);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  const changeView = (v: View) => {
    setView(v);
    try {
      localStorage.setItem(VIEW_KEY, v);
    } catch {
      /* nada */
    }
  };

  const featured = menu.products.filter((p) => p.featured && !p.soldOut).sort((a, b) => a.sortOrder - b.sortOrder);
  const hasCategories = sections.some((s) => s.category);
  const total = menu.products.length;

  return (
    <div className="theme menu" style={themeVars(branding)} data-mode={branding.mode} data-type={branding.typeStyle}>
      {/* Barra superior fija */}
      <header className={`topbar${compact ? ' is-solid' : ''}`}>
        <div className="topbar__inner">
          <div className="topbar__brand" aria-hidden={!compact}>
            {branding.logo && <SmartImage src={branding.logo.url} alt="" className="topbar__logo" eager />}
            <span>{branding.name}</span>
          </div>
          <div className="topbar__actions">
            <button type="button" className="round-btn" onClick={() => setSearchOpen(true)} aria-label={t('search')}>
              <IconSearch size={18} />
            </button>
            <LanguageSwitcher locales={business.enabledLocales} />
          </div>
        </div>
      </header>

      {/* Portada */}
      <section className={`hero${branding.cover ? ' has-cover' : ''}`} ref={heroRef}>
        {branding.cover && (
          <div className="hero__cover">
            <SmartImage src={branding.cover.url} alt="" eager />
          </div>
        )}
        <div className="hero__content">
          {branding.logo && <SmartImage src={branding.logo.url} alt={branding.name} className="hero__logo" eager />}
          <h1 className="hero__name">{branding.name}</h1>
          {info.tagline && <p className="hero__tagline">{info.tagline}</p>}
          <OpenBadge info={info} onClick={hours.show} />
        </div>
      </section>

      <div className="below-hero">
        <QuickActions info={info} />

        {info.announcement && (
          <p className="announce">
            <IconMegaphone size={17} />
            <span>{info.announcement}</span>
          </p>
        )}

        {featured.length > 0 && (
          <section className="featured" aria-labelledby="featured-h">
            <div className="block-head">
              <h2 id="featured-h" className="block-title">{t('featured')}</h2>
            </div>
            <div className="rail">
              {featured.map((p) => (
                <FeaturedCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}
      </div>

      <MenuNav sections={hasCategories ? sections : []} view={view} onView={changeView} label={t('other')} />

      <main className="sections">
        {sections.map((s, si) => (
          <section key={s.category?.id ?? 'loose'} id={sectionId(s)} className="section">
            <div className="section__head">
              {hasCategories && <span className="section__num">{String(si + 1).padStart(2, '0')}</span>}
              <h2 className="section__title">{s.category?.name ?? (hasCategories ? t('other') : t('all'))}</h2>
              <span className="section__count">{s.products.length}</span>
            </div>
            {view === 'grid' ? (
              <div className="grid">
                {s.products.map((p, i) => (
                  <ProductCard key={p.id} product={p} index={si === 0 ? i : 4 + i} />
                ))}
              </div>
            ) : (
              <div className="plist">
                {s.products.map((p) => (
                  <ProductRow key={p.id} product={p} />
                ))}
              </div>
            )}
          </section>
        ))}
      </main>

      <footer className="footer">
        <div className="footer__grid">
          <div className="footer__brand">
            {branding.logo && <SmartImage src={branding.logo.url} alt="" className="footer__logo" />}
            <strong>{branding.name}</strong>
            {info.tagline && <p>{info.tagline}</p>}
            <p className="footer__meta">{total} {t('items')} · {business.enabledLocales.map((l) => LOCALE_META[l].native).join(' · ')}</p>
          </div>
          {info.hours.some(Boolean) && (
            <div className="footer__col">
              <h3>{t('hours')}</h3>
              <HoursTable info={info} />
            </div>
          )}
          {(info.address || info.phone || info.whatsapp || info.instagram) && (
            <div className="footer__col">
              <h3>{t('contact')}</h3>
              {info.address && <p className="footer__address">{info.address}</p>}
              <QuickActions info={info} variant="stack" />
            </div>
          )}
        </div>
        <div className="footer__bottom">
          <span>© {new Date().getFullYear()} {branding.name}</span>
          <Link to={`${base}/admin`} className="footer__admin" rel="nofollow">
            <IconLock size={12} />
            <span>{t('manage')}</span>
          </Link>
        </div>
      </footer>

      <button
        type="button"
        className={`to-top${showTop ? ' is-visible' : ''}`}
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        aria-label={t('backToTop')}
        tabIndex={showTop ? 0 : -1}
      >
        <IconArrowUp size={18} />
      </button>

      <SearchSheet menu={menu} open={searchOpen} onClose={() => setSearchOpen(false)} />
      <HoursSheet info={info} open={hours.open} onClose={hours.hide} />
    </div>
  );
}

const sectionId = (s: MenuSection) => `sec-${s.category?.id ?? 'more'}`;

/** Navegación fija: categorías con indicador animado + selector de vista. */
function MenuNav({ sections, view, onView, label }: { sections: MenuSection[]; view: View; onView: (v: View) => void; label: string }) {
  const { t } = useLocale();
  const [active, setActive] = useState(sections[0] ? sectionId(sections[0]) : '');
  const track = useRef<HTMLDivElement>(null);
  const [ink, setInk] = useState<{ left: number; width: number } | null>(null);
  const lock = useRef(0);

  useEffect(() => {
    if (!sections.length) return;
    const els = sections.map((s) => document.getElementById(sectionId(s))).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        if (Date.now() < lock.current) return;
        const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (vis[0]) setActive(vis[0].target.id);
      },
      { rootMargin: '-130px 0px -60% 0px' },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [sections]);

  useEffect(() => {
    const el = track.current?.querySelector<HTMLElement>(`[data-target="${active}"]`);
    if (!el || !track.current) return;
    setInk({ left: el.offsetLeft, width: el.offsetWidth });
    const tr = track.current;
    const target = el.offsetLeft - tr.clientWidth / 2 + el.offsetWidth / 2;
    tr.scrollTo({ left: target, behavior: 'smooth' });
  }, [active, sections]);

  return (
    <nav className="mnav" aria-label="categories">
      <div className="mnav__inner">
        <div className="mnav__track" ref={track}>
          {sections.map((s) => {
            const id = sectionId(s);
            return (
              <button
                key={id}
                type="button"
                data-target={id}
                className={`mnav__tab${active === id ? ' is-active' : ''}`}
                aria-current={active === id}
                onClick={() => {
                  lock.current = Date.now() + 800;
                  setActive(id);
                  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
              >
                {s.category?.name ?? label}
              </button>
            );
          })}
          {ink && <span className="mnav__ink" style={{ left: 0, transform: `translateX(${ink.left}px)`, width: ink.width }} />}
        </div>
        <div className="mnav__view" role="group">
          <button type="button" className={view === 'grid' ? 'is-active' : ''} aria-pressed={view === 'grid'} aria-label={t('grid')} onClick={() => onView('grid')}>
            <IconGrid size={17} />
          </button>
          <button type="button" className={view === 'list' ? 'is-active' : ''} aria-pressed={view === 'list'} aria-label={t('list')} onClick={() => onView('list')}>
            <IconList size={17} />
          </button>
        </div>
      </div>
    </nav>
  );
}

function MenuSkeleton() {
  return (
    <div className="skeleton" aria-busy="true">
      <div className="sk sk--hero" />
      <div className="sk-grid">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="sk sk--card" />
        ))}
      </div>
    </div>
  );
}

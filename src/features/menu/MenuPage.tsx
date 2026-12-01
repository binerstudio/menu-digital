import { useEffect, useRef, useState } from 'react';
import type { Business } from '@/domain/types';
import { Link, useBase } from '@/app/router';
import { useLocale } from '@/i18n';
import { themeVars } from '@/theme/theme';
import { SmartImage } from '@/ui/SmartImage';
import { IconLock } from '@/ui/icons';
import { LanguageSwitcher } from './LanguageSwitcher';
import { ProductCard } from './ProductCard';
import { usePublicMenu, type MenuSection } from './usePublicMenu';
import { useBrandDocument } from './useBrandDocument';

export function MenuPage({ business }: { business: Business }) {
  const { locale, t } = useLocale();
  const base = useBase();
  const data = usePublicMenu(business, locale);
  const menu = data.status === 'ready' ? data.menu : undefined;
  useBrandDocument(menu?.branding);

  const heroRef = useRef<HTMLDivElement>(null);
  const [compact, setCompact] = useState(false);
  useEffect(() => {
    const el = heroRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setCompact(!e.isIntersecting), { rootMargin: '-56px 0px 0px 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, [menu]);

  if (data.status === 'loading') return <div className="boot" aria-busy="true" />;
  if (data.status === 'empty' || !menu) {
    return (
      <main className="menu theme empty-state">
        <p>{t('emptyMenu')}</p>
      </main>
    );
  }

  const { branding } = menu;
  const sections = data.sections;
  const hasCategories = sections.some((s) => s.category);

  return (
    <div className="menu theme" style={themeVars(branding)} data-mode={branding.mode}>
      <header className={`topbar${compact ? ' is-compact' : ''}`}>
        <div className="topbar__inner">
          <div className="topbar__brand" aria-hidden={!compact}>
            {branding.logo && <SmartImage src={branding.logo.url} alt="" className="topbar__logo" eager />}
            <span>{branding.name}</span>
          </div>
          <LanguageSwitcher locales={business.enabledLocales} />
        </div>
      </header>

      <div className="hero" ref={heroRef}>
        {branding.logo && <SmartImage src={branding.logo.url} alt={branding.name} className="hero__logo" eager />}
        <h1 className="hero__name">{branding.name}</h1>
        <span className="hero__rule" aria-hidden />
      </div>

      {hasCategories && <CategoryNav sections={sections} label={t('other')} />}

      <main className="sections">
        {sections.map((s, si) => (
          <section
            key={s.category?.id ?? 'loose'}
            id={sectionId(s)}
            className="section"
            aria-labelledby={hasCategories ? `${sectionId(s)}-h` : undefined}
          >
            {hasCategories && (
              <h2 className="section__title" id={`${sectionId(s)}-h`}>
                {s.category?.name ?? t('other')}
              </h2>
            )}
            <div className="grid">
              {s.products.map((p, i) => (
                <ProductCard key={p.id} product={p} index={si === 0 ? i : i + 4} />
              ))}
            </div>
          </section>
        ))}
      </main>

      <footer className="footer">
        <span className="footer__name">{branding.name}</span>
        <Link to={`${base}/admin`} className="footer__admin" rel="nofollow">
          <IconLock size={13} />
          <span>{t('manage')}</span>
        </Link>
      </footer>
    </div>
  );
}

const sectionId = (s: MenuSection) => `sec-${s.category?.id ?? 'more'}`;

function CategoryNav({ sections, label }: { sections: MenuSection[]; label: string }) {
  const [active, setActive] = useState(sectionId(sections[0]));
  const barRef = useRef<HTMLDivElement>(null);
  const lock = useRef(0);

  useEffect(() => {
    const els = sections.map((s) => document.getElementById(sectionId(s))).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        if (Date.now() < lock.current) return;
        const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (vis[0]) setActive(vis[0].target.id);
      },
      { rootMargin: '-120px 0px -55% 0px' },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [sections]);

  useEffect(() => {
    const chip = barRef.current?.querySelector<HTMLElement>(`[data-target="${active}"]`);
    chip?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
  }, [active]);

  return (
    <nav className="catnav" aria-label="categories">
      <div className="catnav__track" ref={barRef}>
        {sections.map((s) => {
          const id = sectionId(s);
          return (
            <button
              key={id}
              type="button"
              data-target={id}
              className={`chip${active === id ? ' is-active' : ''}`}
              aria-current={active === id}
              onClick={() => {
                lock.current = Date.now() + 700;
                setActive(id);
                document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
            >
              {s.category?.name ?? label}
            </button>
          );
        })}
      </div>
    </nav>
  );
}

import type { Business } from '@/domain/types';
import { goBack, useBase } from '@/app/router';
import { formatPrice, useLocale } from '@/i18n';
import { themeVars } from '@/theme/theme';
import { IconBack } from '@/ui/icons';
import { usePublicMenu } from '@/features/menu/usePublicMenu';
import { useBrandDocument } from '@/features/menu/useBrandDocument';
import { LanguageSwitcher } from '@/features/menu/LanguageSwitcher';
import { Gallery } from './Gallery';

/** Pantalla dedicada a un producto (ruta propia, no un modal). */
export function ProductPage({ business, productId }: { business: Business; productId: string }) {
  const { locale, t } = useLocale();
  const base = useBase();
  const data = usePublicMenu(business, locale);
  const menu = data.status === 'ready' ? data.menu : undefined;
  const product = menu?.products.find((p) => p.id === productId);
  const category = product?.categoryId ? menu?.categories.find((c) => c.id === product.categoryId) : undefined;
  useBrandDocument(menu?.branding, product?.name);

  if (data.status === 'loading') return <div className="boot" aria-busy="true" />;
  const menuHref = base || '/';
  const back = () => goBack(menuHref);

  return (
    <div className="product theme" style={menu ? themeVars(menu.branding) : undefined} data-mode={menu?.branding.mode}>
      <div className="product__nav">
        <button type="button" className="glass-btn" onClick={back} aria-label={t('back')}>
          <IconBack size={20} className="flip-rtl" />
        </button>
        <LanguageSwitcher locales={business.enabledLocales} />
      </div>

      {!product ? (
        <div className="empty-state">
          <p>{t('notFound')}</p>
          <button type="button" className="btn-primary" onClick={back}>{t('back')}</button>
        </div>
      ) : (
        <article className="product__layout">
          <Gallery images={product.images} alt={product.name} transitionName={`img-${product.id}`} />
          <div className="product__info">
            {category && <p className="eyebrow">{category.name}</p>}
            <h1 className="product__name">{product.name}</h1>
            <div className="product__meta">
              <span className="product__price">{formatPrice(product.priceAgorot, locale)}</span>
              {product.soldOut && <span className="badge badge--soldout badge--inline">{t('soldOut')}</span>}
            </div>
            {product.description && <p className="product__desc">{product.description}</p>}
            <button type="button" className="btn-primary product__back" onClick={back}>
              <IconBack size={18} className="flip-rtl" />
              {t('back')}
            </button>
          </div>
        </article>
      )}
    </div>
  );
}

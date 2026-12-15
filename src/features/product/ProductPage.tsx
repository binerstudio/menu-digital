import { useState } from 'react';
import type { Business } from '@/domain/types';
import { goBack, useBase } from '@/app/router';
import { formatPrice, useLocale } from '@/i18n';
import { modeOf } from '@/theme/theme';
import { usePairStyle } from '@/menus/pair/kit';
import type { Branding } from '@/domain/types';

const EMPTY_BRANDING = { name: '', logo: null, cover: null, paletteId: 'lino', primaryColor: '#000000', secondaryColor: '#000000', mode: 'light', typeStyle: 'modern' } as unknown as Branding;
import { ActionButtons } from '@/features/actions/ActionUI';
import { productActions } from '@/features/actions/templates';
import { IconBack, IconShare } from '@/ui/icons';
import { Toast } from '@/ui/Sheet';
import { useEnsureEnabledLocale, usePublicMenu } from '@/features/menu/usePublicMenu';
import { useBrandDocument } from '@/features/menu/useBrandDocument';
import { LanguageSwitcher } from '@/features/menu/LanguageSwitcher';
import { Price, Tags, discountPercent } from '@/features/menu/bits';
import { ProductCard } from '@/features/menu/ProductCard';
import { Gallery } from './Gallery';
import { useLayoutCss } from '@/menus/useLayoutCss';
import { AddToOrder, CartDock, cartEnabled } from '@/menus/express/CartUI';

/** Pantalla dedicada a un producto (ruta propia, no un modal). */
export function ProductPage({ business, productId }: { business: Business; productId: string }) {
  const { locale, t, setLocale } = useLocale();
  const base = useBase();
  const data = usePublicMenu(business, locale);
  const menu = data.status === 'ready' ? data.menu : undefined;
  const locales = data.status === 'ready' ? data.languages.enabled : business.enabledLocales;
  useEnsureEnabledLocale(data.status === 'ready' ? data.languages.enabled : undefined, locale, setLocale);
  const product = menu?.products.find((p) => p.id === productId);
  const category = product?.categoryId ? menu?.categories.find((c) => c.id === product.categoryId) : undefined;
  const [toast, setToast] = useState<string | null>(null);
  useBrandDocument(menu?.branding, product?.name);
  // Delivery: la ficha también suma al pedido (estilos de esa estructura).
  const cssReady = useLayoutCss(menu?.branding.layout);
  const ordering = !!menu && ['express', 'pizza', 'bakery'].includes(menu.branding.layout ?? '') && cartEnabled(menu);
  const pairStyle = usePairStyle(menu?.branding ?? EMPTY_BRANDING, locale);

  if (data.status === 'loading' || !cssReady) return <div className="boot" aria-busy="true" />;
  const back = () => goBack(base || '/');

  const related = product && menu
    ? menu.products
        .filter((p) => p.id !== product.id && !p.soldOut && (p.categoryId === product.categoryId || p.featured))
        .sort((a, b) => Number(b.categoryId === product.categoryId) - Number(a.categoryId === product.categoryId) || a.sortOrder - b.sortOrder)
        .slice(0, 6)
    : [];

  async function share() {
    if (!product || !menu) return;
    const url = location.href;
    const title = `${product.name} · ${menu.branding.name}`;
    try {
      if (navigator.share) await navigator.share({ title, url });
      else {
        await navigator.clipboard.writeText(url);
        setToast(t('copied'));
        setTimeout(() => setToast(null), 1800);
      }
    } catch {
      /* el usuario canceló */
    }
  }

  // Botones de acción del producto (generales del negocio, propios del producto o ninguno).
  const actions = menu && product ? productActions(menu, product) : [];
  const off = product ? discountPercent(product) : 0;

  return (
    <div
      className={`theme product${ordering ? ' ex has-cart' : ''}${menu?.branding.pair ? ` pm pm--${menu.branding.layout}` : ''}`}
      style={menu ? pairStyle : undefined}
      data-mode={menu ? modeOf(menu.branding) : undefined}
      data-type={menu?.branding.typeStyle}
    >
      <div className="product__nav">
        <button type="button" className="round-btn round-btn--glass" onClick={back} aria-label={t('back')}>
          <IconBack size={20} className="flip-rtl" />
        </button>
        <div className="product__nav-end">
          {product && (
            <button type="button" className="round-btn round-btn--glass" onClick={share} aria-label={t('share')}>
              <IconShare size={18} />
            </button>
          )}
          <LanguageSwitcher locales={locales} />
        </div>
      </div>

      {!product ? (
        <div className="empty-state">
          <p>{t('notFound')}</p>
          <button type="button" className="btn btn--primary" onClick={back}>{t('back')}</button>
        </div>
      ) : (
        <>
          <article className="product__layout">
            <div className="product__gallery">
              <Gallery images={product.images} alt={product.name} transitionName={`img-${product.id}`} />
              {(product.soldOut || off > 0) && (
                <span className={`flag ${product.soldOut ? 'flag--dark' : 'flag--sale'} product__flag`}>{product.soldOut ? t('soldOut') : `−${off}%`}</span>
              )}
            </div>
            <div className="product__info">
              <div className="product__eyebrow">
                {category && <span className="eyebrow">{category.name}</span>}
                <Tags product={product} max={4} />
              </div>
              <h1 className="product__name">{product.name}</h1>
              <Price product={product} size="lg" />
              {product.description && <p className="product__desc">{product.description}</p>}

              {ordering && <AddToOrder key={product.id} product={product} businessId={business.id} />}

              {!ordering && product.options && product.options.length > 0 && (
                <div className="options">
                  <h2 className="options__title">{t('options')}</h2>
                  <ul>
                    {product.options.map((o) => (
                      <li key={o.id}>
                        <span>{o.label}</span>
                        <span className="options__dots" aria-hidden />
                        <span className="options__price">{formatPrice(o.priceAgorot, locale)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {menu && <ActionButtons actions={actions} menu={menu} product={product} />}

              <div className="product__actions">
                <button type="button" className={`btn ${actions.length ? 'btn--ghost' : 'btn--primary'}`} onClick={back}>
                  <IconBack size={18} className="flip-rtl" />
                  {t('back')}
                </button>
              </div>
            </div>
          </article>

          {related.length > 0 && (
            <section className="related">
              <div className="block-head">
                <h2 className="block-title">{t('related')}</h2>
              </div>
              <div className="rail rail--cards">
                {related.map((p, i) => (
                  <ProductCard key={p.id} product={p} index={i} />
                ))}
              </div>
            </section>
          )}
        </>
      )}
      <Toast text={toast} />
      {ordering && menu && <CartDock menu={menu} businessId={business.id} />}
    </div>
  );
}

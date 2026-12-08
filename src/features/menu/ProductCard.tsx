import type { Product } from '@/domain/types';
import { Link, useBase } from '@/app/router';
import { useLocale } from '@/i18n';
import { SmartImage } from '@/ui/SmartImage';
import { Price, Tags, discountPercent } from './bits';

const href = (base: string, p: Product) => `${base}/p/${encodeURIComponent(p.id)}`;

/** Tarjeta de la cuadrícula. */
export function ProductCard({ product, index }: { product: Product; index: number }) {
  const base = useBase();
  const { t } = useLocale();
  const off = discountPercent(product);
  return (
    <Link to={href(base, product)} className={`pcard${product.soldOut ? ' is-soldout' : ''}`} style={{ ['--i' as string]: Math.min(index, 10) }}>
      <div className="pcard__media" style={{ viewTransitionName: `img-${product.id}` }}>
        <SmartImage src={product.images[0]?.url} alt={product.name} eager={index < 4} />
        <div className="pcard__flags">
          {product.soldOut ? <span className="flag flag--dark">{t('soldOut')}</span> : off > 0 && <span className="flag flag--sale">−{off}%</span>}
        </div>
      </div>
      <div className="pcard__body">
        <Tags product={product} max={2} className="pcard__tags" />
        <h3 className="pcard__name">{product.name}</h3>
        {product.description && <p className="pcard__desc">{product.description}</p>}
        <Price product={product} />
      </div>
    </Link>
  );
}

/** Fila de la vista lista (estilo carta clásica). */
export function ProductRow({ product, vt = true }: { product: Product; vt?: boolean }) {
  const base = useBase();
  const { t } = useLocale();
  return (
    <Link to={href(base, product)} className={`prow${product.soldOut ? ' is-soldout' : ''}`}>
      <div className="prow__text">
        <h3 className="prow__name">{product.name}</h3>
        {product.description && <p className="prow__desc">{product.description}</p>}
        <div className="prow__meta">
          <Price product={product} />
          {product.soldOut ? <span className="tag tag--soldout">{t('soldOut')}</span> : <Tags product={product} max={2} />}
        </div>
      </div>
      <div className="prow__media" style={vt ? { viewTransitionName: `img-${product.id}` } : undefined}>
        <SmartImage src={product.images[0]?.url} alt={product.name} />
      </div>
    </Link>
  );
}

/** Tarjeta grande del carrusel de destacados. */
export function FeaturedCard({ product, clone }: { product: Product; clone?: boolean }) {
  const base = useBase();
  return (
    <Link to={href(base, product)} className="fcard" {...(clone ? { 'aria-hidden': true, tabIndex: -1 } : {})}>
      <div className="fcard__media">
        <SmartImage src={product.images[0]?.url} alt={product.name} eager />
      </div>
      <div className="fcard__overlay">
        <h3 className="fcard__name">{product.name}</h3>
        <Price product={product} />
      </div>
    </Link>
  );
}

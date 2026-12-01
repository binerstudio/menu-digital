import type { Product } from '@/domain/types';
import { Link, useBase } from '@/app/router';
import { formatPrice, useLocale } from '@/i18n';
import { SmartImage } from '@/ui/SmartImage';

export function ProductCard({ product, index }: { product: Product; index: number }) {
  const base = useBase();
  const { locale, t } = useLocale();
  return (
    <Link
      to={`${base}/p/${encodeURIComponent(product.id)}`}
      className={`pcard${product.soldOut ? ' is-soldout' : ''}`}
      style={{ ['--i' as string]: Math.min(index, 12) }}
    >
      <div className="pcard__media" style={{ viewTransitionName: `img-${product.id}` }}>
        <SmartImage src={product.images[0]?.url} alt={product.name} eager={index < 4} sizes="(min-width: 1100px) 25vw, (min-width: 768px) 33vw, 50vw" />
        {product.soldOut && <span className="badge badge--soldout">{t('soldOut')}</span>}
      </div>
      <div className="pcard__body">
        <h3 className="pcard__name">{product.name}</h3>
        <p className="pcard__price">{formatPrice(product.priceAgorot, locale)}</p>
      </div>
    </Link>
  );
}

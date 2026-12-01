import type { Product } from '@/domain/types';
import { TAG_LABELS, formatPrice, useLocale } from '@/i18n';

/** Precio: "desde" si tiene variantes, precio anterior tachado si hay oferta. */
export function Price({ product, size = 'md' }: { product: Product; size?: 'md' | 'lg' }) {
  const { locale, t } = useLocale();
  const opts = product.options?.filter((o) => o.priceAgorot >= 0) ?? [];
  const min = opts.length ? Math.min(...opts.map((o) => o.priceAgorot)) : product.priceAgorot;
  const hasRange = opts.length > 1 && opts.some((o) => o.priceAgorot !== min);
  const compare = product.compareAtAgorot && product.compareAtAgorot > min ? product.compareAtAgorot : null;
  return (
    <span className={`price price--${size}${compare ? ' is-sale' : ''}`}>
      {hasRange && <span className="price__from">{t('from')}</span>}
      <span className="price__now">{formatPrice(min, locale)}</span>
      {compare && <s className="price__was">{formatPrice(compare, locale)}</s>}
    </span>
  );
}

export function Tags({ product, max = 3, className = '' }: { product: Product; max?: number; className?: string }) {
  const { locale } = useLocale();
  const tags = (product.tags ?? []).slice(0, max);
  if (!tags.length) return null;
  return (
    <span className={`tags ${className}`}>
      {tags.map((tag) => (
        <span key={tag} className={`tag tag--${tag}`}>{TAG_LABELS[tag]?.[locale] ?? tag}</span>
      ))}
    </span>
  );
}

export function discountPercent(p: Product) {
  if (!p.compareAtAgorot || p.compareAtAgorot <= p.priceAgorot) return 0;
  return Math.round((1 - p.priceAgorot / p.compareAtAgorot) * 100);
}

import type { BusinessInfo, Locale } from '@/domain/types';
import { useLocale } from '@/i18n';
import { mapsHref } from '@/lib/contact';
import { IconPin } from '@/ui/icons';

/**
 * Mapa de Google Maps embebido SIN clave de API (modo "output=embed", gratuito).
 * El iframe es solo visual: todo el mapa es un enlace que abre Google Maps
 * (en el celular abre la app), así no "atrapa" el scroll al deslizar la página.
 */
export function mapEmbedUrl(address: string, locale: Locale | string = 'es') {
  return `https://www.google.com/maps?q=${encodeURIComponent(address.trim())}&hl=${locale}&z=16&output=embed`;
}

export function directionsUrl(address: string) {
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(address.trim())}`;
}

/** Ubicación + reseñas, al final de la página. Cada parte aparece solo si el dueño la completó. */
export function LocationReviews({ info, businessName }: { info: BusinessInfo; businessName: string }) {
  const { t, locale } = useLocale();
  const hasMap = !!info.address.trim();
  const hasReviews = /^https?:\/\//i.test(info.reviewsUrl?.trim() ?? '');
  if (!hasMap && !hasReviews) return null;
  const open = mapsHref(info.mapsUrl, info.address);

  return (
    <section className="visit" aria-labelledby="visit-h">
      <div className="block-head">
        <h2 id="visit-h" className="block-title">{t('location')}</h2>
      </div>
      <div className={`visit__grid${hasMap && hasReviews ? '' : ' is-single'}`}>
        {hasMap && (
          <div className="map-card">
            <a className="map-card__map" href={open} target="_blank" rel="noopener noreferrer" aria-label={`${t('openInMaps')}: ${info.address}`}>
              <iframe
                key={`${info.address}|${locale}`}
                src={mapEmbedUrl(info.address, locale)}
                title={`${businessName} — Google Maps`}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                tabIndex={-1}
                aria-hidden
              />
            </a>
            <div className="map-card__bar">
              <span className="map-card__addr">
                <IconPin size={17} />
                <span>{info.address}</span>
              </span>
              <a className="map-card__go" href={directionsUrl(info.address)} target="_blank" rel="noopener noreferrer">
                {t('directions')}
              </a>
            </div>
          </div>
        )}

        {hasReviews && (
          <div className="review-card">
            <div className="review-card__stars" role="img" aria-label={t('stars')}>
              {[0, 1, 2, 3, 4].map((i) => (
                <svg key={i} viewBox="0 0 24 24" width="26" height="26" aria-hidden>
                  <path d="M12 2.8l2.75 5.6 6.15.9-4.45 4.33 1.05 6.12L12 16.85l-5.5 2.9 1.05-6.12L3.1 9.3l6.15-.9z" />
                </svg>
              ))}
            </div>
            <p className="review-card__title">{t('reviewTitle')}</p>
            <a className="btn btn--primary review-card__btn" href={info.reviewsUrl.trim()} target="_blank" rel="noopener noreferrer">
              {t('reviewButton')}
            </a>
          </div>
        )}
      </div>
    </section>
  );
}

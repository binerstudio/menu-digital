import { useEffect, useRef, useState } from 'react';
import type { ImageAsset } from '@/domain/types';
import { useLocale } from '@/i18n';
import { SmartImage } from '@/ui/SmartImage';
import { IconBack } from '@/ui/icons';

/** Galería horizontal deslizable (scroll-snap). Funciona igual en RTL y LTR. */
export function Gallery({ images, alt, transitionName }: { images: ImageAsset[]; alt: string; transitionName: string }) {
  const { t } = useLocale();
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const list = images.length ? images : [{ id: 'empty', url: '' }];

  // Índice según la posición de scroll; Math.abs cubre RTL (scrollLeft negativo).
  useEffect(() => {
    const root = track.current;
    if (!root) return;
    const onScroll = () => setIndex(Math.min(list.length - 1, Math.round(Math.abs(root.scrollLeft) / root.clientWidth)));
    root.addEventListener('scroll', onScroll, { passive: true });
    return () => root.removeEventListener('scroll', onScroll);
  }, [list.length]);

  const go = (i: number) => {
    const el = track.current?.querySelector<HTMLElement>(`[data-i="${i}"]`);
    el?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'start' });
  };

  return (
    <div className="gallery">
      <div className="gallery__track" ref={track} tabIndex={0} aria-roledescription="carousel" aria-label={alt}>
        {list.map((img, i) => (
          <div
            key={img.id}
            className="gallery__slide"
            data-i={i}
            aria-label={`${t('photo')} ${i + 1} ${t('of')} ${list.length}`}
            style={i === 0 ? { viewTransitionName: transitionName } : undefined}
          >
            <SmartImage src={img.url || undefined} alt={`${alt} — ${i + 1}`} eager={i === 0} sizes="(min-width: 900px) 55vw, 100vw" />
          </div>
        ))}
      </div>

      {list.length > 1 && (
        <>
          <button type="button" className="gallery__arrow gallery__arrow--prev" aria-label="prev" disabled={index === 0} onClick={() => go(index - 1)}>
            <IconBack size={20} className="flip-rtl" />
          </button>
          <button type="button" className="gallery__arrow gallery__arrow--next" aria-label="next" disabled={index === list.length - 1} onClick={() => go(index + 1)}>
            <IconBack size={20} className="flip-rtl rot" />
          </button>
          <div className="gallery__dots" role="tablist">
            {list.map((img, i) => (
              <button
                key={img.id}
                type="button"
                role="tab"
                aria-selected={i === index}
                aria-label={`${t('photo')} ${i + 1}`}
                className={`dot${i === index ? ' is-active' : ''}`}
                onClick={() => go(i)}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

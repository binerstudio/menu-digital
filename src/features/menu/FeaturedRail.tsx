import { useEffect, useRef, useState } from 'react';
import type { Product } from '@/domain/types';
import { useLocale } from '@/i18n';
import { IconBack } from '@/ui/icons';
import { FeaturedCard } from './ProductCard';

/**
 * Carrusel de destacados con desplazamiento automático continuo y suave.
 *
 * - Avanza a velocidad constante (≈ 28 px/s) con requestAnimationFrame, sin saltos.
 * - Es un scroll real: se puede deslizar con el dedo, con el trackpad o con las flechas.
 * - Al tocar, arrastrar, usar la rueda o pasar el mouse por encima se pausa; retoma solo
 *   unos segundos después, desde donde lo dejó el visitante (no "pelea" con él).
 * - Bucle infinito: la lista se repite una vez y al terminar la primera vuelta vuelve al
 *   inicio en el mismo punto visual (imperceptible).
 * - Se detiene si no está en pantalla, si la pestaña no está visible o si el visitante
 *   pidió reducir animaciones en su dispositivo. Funciona igual en RTL.
 */
const SPEED = 28; // px por segundo
const RESUME_AFTER = 3500; // ms sin interacción

export function FeaturedRail({ products }: { products: Product[] }) {
  const { t } = useLocale();
  const track = useRef<HTMLDivElement>(null);
  const [auto, setAuto] = useState(false);
  const loop = products.length >= 3; // con pocos productos no hace falta moverlos

  useEffect(() => {
    const el = track.current;
    if (!el || !loop) return;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return;

    const rtl = getComputedStyle(el).direction === 'rtl';
    let pos = Math.abs(el.scrollLeft); // distancia recorrida desde el inicio
    let last = 0;
    let raf = 0;
    let pausedUntil = 0;
    let visible = false;
    let hovering = false;
    let touching = false;

    const setWidth = () => el.scrollWidth / 2; // ancho de una vuelta (la lista está duplicada)
    const apply = () => {
      el.scrollLeft = rtl ? -pos : pos;
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = last ? Math.min(64, now - last) : 16;
      last = now;
      const running = visible && !hovering && !touching && now > pausedUntil && !document.hidden;
      setAuto(running);
      if (!running) {
        pos = Math.abs(el.scrollLeft); // seguir desde donde lo dejó el visitante
        return;
      }
      pos += (SPEED * dt) / 1000;
      const w = setWidth();
      if (w > 0 && pos >= w) pos -= w;
      apply();
    };

    const pause = () => (pausedUntil = performance.now() + RESUME_AFTER);
    const onScrollByUser = () => {
      // Si el visitante pasó a la copia, volver a la vuelta original sin que se note.
      const w = setWidth();
      const p = Math.abs(el.scrollLeft);
      if (w > 0 && p >= w) {
        pos = p - w;
        apply();
      }
    };
    const onTouchStart = () => ((touching = true), pause());
    const onTouchEnd = () => ((touching = false), pause());
    const onEnter = () => (hovering = true);
    const onLeave = () => ((hovering = false), pause());

    el.addEventListener('pointerdown', pause);
    el.addEventListener('wheel', pause, { passive: true });
    el.addEventListener('touchstart', onTouchStart, { passive: true });
    el.addEventListener('touchend', onTouchEnd, { passive: true });
    el.addEventListener('mouseenter', onEnter);
    el.addEventListener('mouseleave', onLeave);
    el.addEventListener('focusin', pause);
    el.addEventListener('scroll', onScrollByUser, { passive: true });
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting), { threshold: 0.2 });
    io.observe(el);
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      el.removeEventListener('pointerdown', pause);
      el.removeEventListener('wheel', pause);
      el.removeEventListener('touchstart', onTouchStart);
      el.removeEventListener('touchend', onTouchEnd);
      el.removeEventListener('mouseenter', onEnter);
      el.removeEventListener('mouseleave', onLeave);
      el.removeEventListener('focusin', pause);
      el.removeEventListener('scroll', onScrollByUser);
    };
  }, [loop, products.length]);

  /** Flechas para computadora: avanzan una tarjeta con desplazamiento suave. */
  const step = (dir: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>('.fcard');
    const amount = (card?.offsetWidth ?? 280) + 12;
    const rtl = getComputedStyle(el).direction === 'rtl';
    el.dispatchEvent(new Event('pointerdown'));
    el.scrollBy({ left: dir * amount * (rtl ? -1 : 1), behavior: 'smooth' });
  };

  const items = loop ? [...products, ...products] : products;
  return (
    <div className={`frail${auto ? ' is-auto' : ''}`}>
      <div className="rail rail--featured" ref={track}>
        {items.map((p, i) => (
          <FeaturedCard key={`${p.id}-${i}`} product={p} clone={i >= products.length} />
        ))}
      </div>
      {loop && (
        <>
          <button type="button" className="frail__arrow frail__arrow--prev" onClick={() => step(-1)} aria-label="prev">
            <IconBack size={18} className="flip-rtl" />
          </button>
          <button type="button" className="frail__arrow frail__arrow--next" onClick={() => step(1)} aria-label={t('featured')}>
            <IconBack size={18} className="flip-rtl rot" />
          </button>
        </>
      )}
    </div>
  );
}

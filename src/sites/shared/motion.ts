/**
 * Motor de movimiento compartido (sin librerías): todo con IntersectionObserver,
 * un solo bucle de scroll con requestAnimationFrame y variables CSS. Las plantillas
 * deciden CÓMO se ve cada efecto en su CSS; acá solo se calcula CUÁNDO.
 * Si el visitante pidió reducir movimiento, nada se anima.
 */
import { useEffect, useRef, useState, type RefObject } from 'react';

export const reducedMotion = () =>
  typeof window !== 'undefined' &&
  (document.documentElement.dataset.wsMotion === 'off' || !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
export const finePointer = () => typeof window !== 'undefined' && !!window.matchMedia?.('(hover: hover) and (pointer: fine)').matches;

/** Agrega la clase `in` a los elementos [data-r] cuando entran en pantalla (una sola vez). */
export function useReveal(root: RefObject<HTMLElement | null>, deps: unknown[] = []) {
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const items = [...el.querySelectorAll<HTMLElement>('[data-r]:not(.in)')];
    if (reducedMotion() || !('IntersectionObserver' in window)) {
      items.forEach((i) => i.classList.add('in'));
      return;
    }
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('in');
            io.unobserve(e.target);
          }
        }),
      { rootMargin: '0px 0px -10% 0px', threshold: 0 },
    );
    items.forEach((i) => io.observe(i));
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

/**
 * Escribe --p (0→1) en los elementos [data-p] cercanos a la pantalla:
 *  - data-p=""    → avance del elemento al cruzar la pantalla (para parallax y revelados).
 *  - data-p="pin" → avance dentro de un bloque alto con contenido fijo (scroll horizontal, historias).
 * Además escribe --sp (avance de toda la página) en el elemento raíz.
 */
export function useScrollProgress(root: RefObject<HTMLElement | null>, deps: unknown[] = []) {
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const reduce = reducedMotion();
    const items = [...el.querySelectorAll<HTMLElement>('[data-p]')];
    let raf = 0;
    const update = () => {
      raf = 0;
      const vh = window.innerHeight;
      const max = document.documentElement.scrollHeight - vh;
      el.style.setProperty('--sp', max > 0 ? (window.scrollY / max).toFixed(4) : '0');
      if (reduce) return;
      for (const it of items) {
        const r = it.getBoundingClientRect();
        if (r.bottom < -vh || r.top > vh * 2) continue;
        let p: number;
        if (it.dataset.p === 'pin') {
          const total = r.height - vh;
          p = total > 0 ? -r.top / total : 0;
        } else p = (vh - r.top) / (vh + r.height);
        it.style.setProperty('--p', Math.min(1, Math.max(0, p)).toFixed(4));
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

/** true si la página bajó más de `px`; `dir` = última dirección de scroll. */
export function useScrollState(px = 40) {
  const [s, setS] = useState({ scrolled: false, down: false });
  useEffect(() => {
    let last = window.scrollY;
    let raf = 0;
    const run = () => {
      raf = 0;
      const y = window.scrollY;
      const down = y > last + 4 ? true : y < last - 4 ? false : undefined;
      last = y;
      setS((prev) => {
        const next = { scrolled: y > px, down: down ?? prev.down };
        return next.scrolled === prev.scrolled && next.down === prev.down ? prev : next;
      });
    };
    const on = () => {
      if (!raf) raf = requestAnimationFrame(run);
    };
    run();
    window.addEventListener('scroll', on, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', on);
    };
  }, [px]);
  return s;
}

/** Sección activa para los indicadores de navegación. */
export function useActiveSection(ids: string[]) {
  const [active, setActive] = useState(ids[0] ?? '');
  const key = ids.join('|');
  useEffect(() => {
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    if (!els.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (vis[0]) setActive(vis[0].target.id);
      },
      { rootMargin: '-45% 0px -50% 0px', threshold: 0 },
    );
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return active;
}

export function useInView<T extends HTMLElement>(once = true, margin = '0px 0px -15% 0px') {
  const ref = useRef<T>(null);
  const [inView, setIn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!('IntersectionObserver' in window)) return setIn(true);
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        setIn(true);
        if (once) io.disconnect();
      } else if (!once) setIn(false);
    }, { rootMargin: margin });
    io.observe(el);
    return () => io.disconnect();
  }, [once, margin]);
  return [ref, inView] as const;
}

/** Número que cuenta hasta `target` cuando `run` pasa a true. */
export function useCountUp(target: number, run: boolean, decimals = 0, ms = 1600, locale = 'es-AR') {
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!run) return;
    if (reducedMotion()) return setV(target);
    let raf = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      const k = Math.min(1, (now - t0) / ms);
      setV(target * (1 - Math.pow(1 - k, 4)));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, run, ms]);
  return v.toLocaleString(locale, { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
}

/**
 * Posición del puntero dentro de un elemento: --mx/--my (0→1) y --tx/--ty (-1→1).
 * Solo en dispositivos con mouse; en pantallas táctiles no hace nada (cada plantilla
 * reemplaza ese efecto por uno de scroll o de toque).
 */
export function usePointerVars(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current;
    if (!el || !finePointer() || reducedMotion()) return;
    let raf = 0;
    let ev: PointerEvent | null = null;
    const apply = () => {
      raf = 0;
      if (!ev) return;
      const r = el.getBoundingClientRect();
      const x = (ev.clientX - r.left) / r.width;
      const y = (ev.clientY - r.top) / r.height;
      el.style.setProperty('--mx', x.toFixed(3));
      el.style.setProperty('--my', y.toFixed(3));
      el.style.setProperty('--tx', (x * 2 - 1).toFixed(3));
      el.style.setProperty('--ty', (y * 2 - 1).toFixed(3));
    };
    const move = (e: PointerEvent) => {
      ev = e;
      if (!raf) raf = requestAnimationFrame(apply);
    };
    const leave = () => {
      el.style.setProperty('--tx', '0');
      el.style.setProperty('--ty', '0');
    };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerleave', leave);
    };
  }, [ref]);
}

/**
 * Transición de página: muestra una cortina (`.wt.wt--<kind>`, cada plantilla la dibuja
 * a su manera), ejecuta `cb` cuando cubre la pantalla y la retira.
 */
export function playTransition(kind: string, cb: () => void, cover = 620) {
  if (reducedMotion()) return cb();
  const el = document.createElement('div');
  el.className = `wt wt--${kind}`;
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = '<i></i><i></i><i></i><i></i><i></i>';
  // La cortina vive fuera del sitio: copia los colores de la marca.
  const site = document.querySelector<HTMLElement>('.ws');
  if (site) {
    const cs = getComputedStyle(site);
    for (const k of ['--c1', '--c2', '--bg', '--ink']) el.style.setProperty(k, cs.getPropertyValue(k));
  }
  document.body.appendChild(el);
  requestAnimationFrame(() => el.classList.add('is-in'));
  window.setTimeout(() => {
    cb();
    el.classList.add('is-out');
    window.setTimeout(() => el.remove(), cover + 200);
  }, cover);
}

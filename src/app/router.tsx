import { createContext, useContext, useSyncExternalStore, type AnchorHTMLAttributes, type MouseEvent } from 'react';
import { flushSync } from 'react-dom';

/** Router mínimo sobre la History API, con restauración de scroll y View Transitions. */

const listeners = new Set<() => void>();
const scrollPositions = new Map<string, number>();

function emit() {
  listeners.forEach((l) => l());
}

if (typeof window !== 'undefined') {
  history.scrollRestoration = 'manual';
  window.addEventListener('popstate', () => {
    const y = scrollPositions.get(location.pathname) ?? 0;
    withTransition(emit, () => window.scrollTo(0, y));
  });
}

/** Aplica el cambio de ruta con View Transitions si el navegador lo soporta. */
function withTransition(update: () => void, after?: () => void) {
  const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown };
  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const run = () => {
    flushSync(update);
    after?.();
  };
  if (doc.startViewTransition && !reduce) doc.startViewTransition(run);
  else run();
}

function currentIdx(): number {
  return typeof history.state?.idx === 'number' ? history.state.idx : 0;
}

export function navigate(to: string, opts: { replace?: boolean } = {}) {
  scrollPositions.set(location.pathname, window.scrollY);
  if (opts.replace) history.replaceState({ idx: currentIdx() }, '', to);
  else history.pushState({ idx: currentIdx() + 1 }, '', to);
  withTransition(emit, () => window.scrollTo(0, 0));
}

/** Vuelve a la pantalla anterior si vino desde la app; si entró directo, navega a `fallback`. */
export function goBack(fallback: string) {
  if (currentIdx() > 0) history.back();
  else navigate(fallback, { replace: true });
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export function useLocation() {
  const path = useSyncExternalStore(subscribe, () => location.pathname + location.search);
  const url = new URL(path, 'http://x');
  return { pathname: url.pathname, search: url.searchParams };
}

/** Base de rutas del negocio actual ("" o "/m/<slug>"). */
export const BaseContext = createContext('');
export function useBase() {
  return useContext(BaseContext);
}

export function Link({ to, onClick, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement> & { to: string }) {
  function handle(e: MouseEvent<HTMLAnchorElement>) {
    onClick?.(e);
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    navigate(to);
  }
  return <a href={to} onClick={handle} {...rest} />;
}

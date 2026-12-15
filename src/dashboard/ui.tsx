/** Piezas comunes del dashboard: hoja deslizable, flechas e íconos del menú. */
import { useEffect, useRef, type ReactNode } from 'react';

/* ───────── Hojas ───────── */
export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const prevO = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const key = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', key);
    ref.current?.focus();
    return () => {
      document.body.style.overflow = prevO;
      window.removeEventListener('keydown', key);
    };
  }, [onClose]);
  return (
    <div className="dz-sheet" role="dialog" aria-modal="true" aria-label={title}>
      <button type="button" className="dz-sheet__bg" onClick={onClose} aria-label="×" tabIndex={-1} />
      <div className="dz-sheet__panel" ref={ref} tabIndex={-1}>
        <div className="dz-sheet__head">
          <h2>{title}</h2>
          <button type="button" className="dz-icon" onClick={onClose} aria-label="×">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}


export function Chevron({ back }: { back?: boolean }) {
  return <svg className={back ? 'dz-flip' : ''} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>;
}


type IconName = 'home' | 'sales' | 'expenses' | 'employees' | 'stats' | 'history' | 'settings' | 'plus' | 'users' | 'ticket' | 'wallet' | 'trend' | 'alert' | 'clock' | 'edit' | 'trash' | 'pay';
const PATHS: Record<IconName, string> = {
  home: 'M4 11l8-7 8 7v9a1 1 0 0 1-1 1h-5v-6h-4v6H5a1 1 0 0 1-1-1z',
  sales: 'M4 19V9m6 10V5m6 14v-7m4 7H3',
  expenses: 'M3 7h18v12H3zM3 11h18M7 15h4',
  employees: 'M16 19v-1a4 4 0 0 0-8 0v1M12 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM20 19v-1a3.5 3.5 0 0 0-3-3.4M17 5.2a3 3 0 0 1 0 5.6M4 19v-1a3.5 3.5 0 0 1 3-3.4M7 5.2a3 3 0 0 0 0 5.6',
  stats: 'M12 3a9 9 0 1 0 9 9h-9zM15 3.5A9 9 0 0 1 20.5 9H15z',
  history: 'M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5M12 7v5l3 2',
  settings: 'M4 7h10M18 7h2M4 17h4M12 17h8M16 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM10 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
  plus: 'M12 5v14M5 12h14',
  users: 'M17 20v-1.5a4.5 4.5 0 0 0-9 0V20M12.5 10a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z',
  ticket: 'M4 7h16v3a2 2 0 0 0 0 4v3H4v-3a2 2 0 0 0 0-4zM14 7v10',
  wallet: 'M4 7a2 2 0 0 1 2-2h12v4M4 7v10a2 2 0 0 0 2 2h14V9H6a2 2 0 0 1-2-2zM16 14h.01',
  trend: 'M3 17l6-6 4 4 8-8M15 7h6v6',
  alert: 'M12 9v4M12 17h.01M10.3 3.9L2.4 17.5A2 2 0 0 0 4.1 20.5h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',
  edit: 'M4 20h4L19 9l-4-4L4 16zM14 6l4 4',
  trash: 'M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3',
  pay: 'M3 7h18v10H3zM12 14.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM6 10v.01M18 14v.01',
};
export function Ico({ n, size = 20 }: { n: IconName; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={PATHS[n]} />
    </svg>
  );
}
export type { IconName };

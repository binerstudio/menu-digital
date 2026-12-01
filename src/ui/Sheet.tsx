import { useEffect, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { IconX } from './icons';

/** Hoja inferior (celular) / panel centrado (computadora). Cierra con Escape, fondo o botón. */
export function Sheet({ open, onClose, title, children, className = '', closeLabel = 'Close' }: {
  open: boolean; onClose: () => void; title?: ReactNode; children: ReactNode; className?: string; closeLabel?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    ref.current?.focus();
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open) return null;
  // Se monta dentro del contenedor del tema para heredar sus colores.
  const host = document.querySelector('.theme') ?? document.body;
  return createPortal(
    <div className="sheet" role="dialog" aria-modal="true" aria-label={typeof title === 'string' ? title : undefined}>
      <div className="sheet__backdrop" onClick={onClose} />
      <div className={`sheet__panel ${className}`} ref={ref} tabIndex={-1}>
        <div className="sheet__grip" aria-hidden />
        {(title || closeLabel) && (
          <div className="sheet__head">
            {title && <h2 className="sheet__title">{title}</h2>}
            <button type="button" className="icon-btn" onClick={onClose} aria-label={closeLabel}>
              <IconX size={18} />
            </button>
          </div>
        )}
        {children}
      </div>
    </div>,
    host,
  );
}

/** Aviso breve en la parte inferior. */
export function Toast({ text }: { text: string | null }) {
  if (!text) return null;
  return <div className="toast" role="status">{text}</div>;
}

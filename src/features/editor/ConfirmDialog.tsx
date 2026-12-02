import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

/** Ventana de confirmación para acciones que borran algo. */
export function ConfirmDialog({ open, title, message, confirmLabel, cancelLabel, onConfirm, onCancel }: {
  open: boolean; title: string; message: string; confirmLabel: string; cancelLabel: string; onConfirm: () => void; onCancel: () => void;
}) {
  const cancelRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    cancelRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onCancel();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onCancel]);
  if (!open) return null;
  return createPortal(
    <div className="ed-confirm" role="alertdialog" aria-modal="true" aria-labelledby="ed-confirm-t">
      <div className="ed-confirm__backdrop" onClick={onCancel} />
      <div className="ed-confirm__box">
        <h2 id="ed-confirm-t">{title}</h2>
        <p>{message}</p>
        <div className="ed-confirm__actions">
          <button ref={cancelRef} type="button" className="ed-btn ed-btn--ghost" onClick={onCancel}>{cancelLabel}</button>
          <button type="button" className="ed-btn ed-btn--danger" onClick={onConfirm}>{confirmLabel}</button>
        </div>
      </div>
    </div>,
    document.querySelector('.ed') ?? document.body,
  );
}

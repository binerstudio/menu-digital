import { useRef, useState, type ReactNode, type PointerEvent as RPointerEvent } from 'react';
import { useT } from '@/features/editor/i18n';
import { IconGrip } from '@/ui/icons';

/**
 * Lista reordenable con arrastrar y soltar. Usa Pointer Events, así que
 * funciona con dedo (celular) y con mouse. Se arrastra desde la manija.
 */
export function SortableList<T extends { id: string }>({
  items, onReorder, renderItem, className = '',
}: {
  items: T[];
  onReorder: (from: number, to: number) => void;
  renderItem: (item: T, handle: ReactNode) => ReactNode;
  className?: string;
}) {
  const t = useT();
  const listRef = useRef<HTMLUListElement>(null);
  const drag = useRef<{ from: number; startY: number; rects: DOMRect[]; pointerId: number } | null>(null);
  const [state, setState] = useState<{ from: number; to: number; dy: number } | null>(null);

  function onPointerDown(e: RPointerEvent, index: number) {
    if (e.button !== 0) return;
    const els = Array.from(listRef.current?.children ?? []) as HTMLElement[];
    drag.current = { from: index, startY: e.clientY, rects: els.map((el) => el.getBoundingClientRect()), pointerId: e.pointerId };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    setState({ from: index, to: index, dy: 0 });
    navigator.vibrate?.(8);
  }

  function onPointerMove(e: RPointerEvent) {
    const d = drag.current;
    if (!d || e.pointerId !== d.pointerId) return;
    const dy = e.clientY - d.startY;
    const r = d.rects[d.from];
    const center = r.top + r.height / 2 + dy;
    // Nueva posición = cuántos de los otros elementos quedan por encima del centro arrastrado.
    const to = d.rects.reduce((n, rect, i) => (i !== d.from && rect.top + rect.height / 2 < center ? n + 1 : n), 0);
    setState({ from: d.from, to, dy });
  }

  function onPointerUp() {
    const d = drag.current;
    drag.current = null;
    if (d && state && state.to !== d.from) onReorder(d.from, state.to);
    setState(null);
  }

  function offset(i: number) {
    if (!state || !drag.current) return 0;
    const { from, to } = state;
    const rects = drag.current.rects;
    const h = rects[from].height + gap(rects);
    if (i === from) return state.dy;
    if (from < to && i > from && i <= to) return -h;
    if (from > to && i < from && i >= to) return h;
    return 0;
  }

  return (
    <ul ref={listRef} className={`sortable ${state ? 'is-sorting' : ''} ${className}`}>
      {items.map((item, i) => {
        const handle = (
          <button
            type="button"
            className="drag-handle"
            aria-label={t("Arrastrar para reordenar")}
            onPointerDown={(e) => onPointerDown(e, i)}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            onKeyDown={(e) => {
              if (e.key === 'ArrowUp' && i > 0) { e.preventDefault(); onReorder(i, i - 1); }
              if (e.key === 'ArrowDown' && i < items.length - 1) { e.preventDefault(); onReorder(i, i + 1); }
            }}
          >
            <IconGrip size={18} />
          </button>
        );
        return (
          <li
            key={item.id}
            className={`sortable__item${state?.from === i ? ' is-dragging' : ''}`}
            style={{ transform: `translateY(${offset(i)}px)` }}
          >
            {renderItem(item, handle)}
          </li>
        );
      })}
    </ul>
  );
}

function gap(rects: DOMRect[]) {
  return rects.length > 1 ? Math.max(0, rects[1].top - rects[0].bottom) : 0;
}

export function move<T>(arr: T[], from: number, to: number): T[] {
  const next = [...arr];
  const [x] = next.splice(from, 1);
  next.splice(to, 0, x);
  return next;
}

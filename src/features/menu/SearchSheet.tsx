import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { MenuContent } from '@/domain/types';
import { TAG_LABELS, useLocale } from '@/i18n';
import { IconSearch, IconX } from '@/ui/icons';
import { ProductRow } from './ProductCard';

/** Normaliza para buscar sin importar mayúsculas, tildes ni niqud. */
const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-֑ͯ-ׇ]/g, '');

export function SearchSheet({ menu, open, onClose }: { menu: MenuContent; open: boolean; onClose: () => void }) {
  const { t, locale } = useLocale();
  const [q, setQ] = useState('');
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setTimeout(() => input.current?.focus(), 50);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  const results = useMemo(() => {
    const n = norm(q.trim());
    if (!n) return [];
    const cats = new Map(menu.categories.map((c) => [c.id, c.name]));
    return [...menu.products]
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .filter((p) =>
        norm([p.name, p.description, cats.get(p.categoryId ?? '') ?? '', ...(p.tags ?? []).map((x) => TAG_LABELS[x]?.[locale] ?? '')].join(' ')).includes(n),
      );
  }, [q, menu, locale]);

  if (!open) return null;
  const host = document.querySelector('.theme') ?? document.body;
  return createPortal(
    <div className="search" role="dialog" aria-modal="true" aria-label={t('search')}>
      <div className="search__bar">
        <IconSearch size={20} />
        <input
          ref={input}
          type="search"
          enterKeyHint="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={t('searchPlaceholder')}
          aria-label={t('search')}
        />
        <button type="button" className="icon-btn" onClick={onClose} aria-label={t('close')}>
          <IconX size={18} />
        </button>
      </div>
      <div className="search__body">
        {q.trim() && (
          <p className="search__count">
            {results.length ? `${results.length} ${t('results')}` : t('noResults')}
          </p>
        )}
        <div className="plist">
          {results.map((p) => (
            <div key={p.id} onClick={onClose}>
              <ProductRow product={p} vt={false} />
            </div>
          ))}
        </div>
      </div>
    </div>,
    host,
  );
}

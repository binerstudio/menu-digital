import { useState, type ReactNode } from 'react';
import { useT } from '@/features/editor/i18n';
import type { Product } from '@/domain/types';
import { useBase, navigate } from '@/app/router';
import { formatPrice } from '@/i18n';
import { SmartImage } from '@/ui/SmartImage';
import { IconChevron, IconPlus, IconSearch, IconStar, IconTrash } from '@/ui/icons';
import { ConfirmDialog } from '../ConfirmDialog';
import { useEditor } from '../useEditorStore';
import { SortableList, move } from '../SortableList';

export function ProductsPanel() {
  const t = useT();
  const base = useBase();
  const { draft, update } = useEditor();
  const [q, setQ] = useState('');
  const [cat, setCat] = useState<string>('all');
  const [toDelete, setToDelete] = useState<Product | null>(null);
  const catName = (id: string | null) => draft.categories.find((c) => c.id === id)?.name;

  const filtering = q.trim() !== '' || cat !== 'all';
  const visible = draft.products.filter((p) => {
    if (cat === 'none' && p.categoryId) return false;
    if (cat !== 'all' && cat !== 'none' && p.categoryId !== cat) return false;
    return !q.trim() || `${p.name} ${p.description}`.toLowerCase().includes(q.trim().toLowerCase());
  });

  const patch = (id: string, fields: Partial<Product>) =>
    update((d) => ({ ...d, products: d.products.map((x) => (x.id === id ? { ...x, ...fields } : x)) }));

  const row = (p: Product, handle: ReactNode) => (
    <div className={`ed-row${p.soldOut ? ' is-soldout' : ''}`}>
      {handle}
      <button type="button" className="ed-row__main" onClick={() => navigate(`${base}/admin/products/${encodeURIComponent(p.id)}`)}>
        <SmartImage src={p.images[0]?.url} alt="" className="ed-row__thumb" />
        <span className="ed-row__text">
          <strong dir="auto">{p.name || t('Sin nombre')}</strong>
          <span className="ed-muted">
            {formatPrice(p.priceAgorot, 'es')}
            {p.options?.length ? ` · ${t('{n} opciones', { n: p.options.length })}` : ''}
            {catName(p.categoryId) ? ` · ${catName(p.categoryId)}` : ''}
            {p.images.length < 2 ? ` · ${t('faltan fotos')}` : ''}
          </span>
        </span>
        <IconChevron size={18} className="ed-row__chev flip-rtl" />
      </button>
      <button
        type="button"
        className="trash-btn"
        aria-label={`${t('Eliminar')} ${p.name}`}
        title={t('Eliminar')}
        onClick={() => setToDelete(p)}
      >
        <IconTrash size={18} />
      </button>
      <button
        type="button"
        className={`star-btn${p.featured ? ' is-on' : ''}`}
        aria-pressed={!!p.featured}
        aria-label={p.featured ? t('Quitar de destacados') : t('Destacar')}
        title={t("Destacado")}
        onClick={() => patch(p.id, { featured: !p.featured })}
      >
        <IconStar size={18} />
      </button>
      <label className="switch" title={t("Agotado")}>
        <input type="checkbox" checked={p.soldOut} onChange={(e) => patch(p.id, { soldOut: e.target.checked })} />
        <span className="switch__label">{t("Agotado")}</span>
      </label>
    </div>
  );

  return (
    <section className="ed-panel">
      <div className="ed-panel__head">
        <div>
          <h2>{t("Productos")}</h2>
          <p className="ed-muted">{t('{n} en total · ★ destaca · el interruptor marca agotado', { n: draft.products.length })}</p>
        </div>
        <button type="button" className="ed-btn ed-btn--primary" onClick={() => navigate(`${base}/admin/products/new`)}>
          <IconPlus size={18} /> {t("Agregar")}
        </button>
      </div>

      {draft.products.length > 0 && (
        <div className="ed-filters">
          <div className="ed-search">
            <IconSearch size={17} />
            <input type="search" placeholder={t("Buscar producto")} value={q} onChange={(e) => setQ(e.target.value)} dir="auto" />
          </div>
          {draft.categories.length > 0 && (
            <div className="ed-chips">
              {[{ id: 'all', name: t('Todos') }, ...draft.categories, { id: 'none', name: t('Sin categoría') }].map((c) => (
                <button key={c.id} type="button" className={`ed-chip${cat === c.id ? ' is-active' : ''}`} onClick={() => setCat(c.id)} dir="auto">
                  {c.name}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {draft.products.length === 0 ? (
        <div className="ed-empty">{t("Todavía no hay productos. Tocá “Agregar” para crear el primero.")}</div>
      ) : filtering ? (
        <>
          <ul className="sortable">
            {visible.map((p) => (
              <li key={p.id} className="sortable__item">{row(p, <span className="drag-handle is-disabled" />)}</li>
            ))}
          </ul>
          {!visible.length && <div className="ed-empty">{t("No hay productos con ese filtro.")}</div>}
          <p className="ed-muted ed-foot">{t("Para ordenar arrastrando, quitá la búsqueda y elegí “Todos”.")}</p>
        </>
      ) : (
        <SortableList
          items={draft.products}
          onReorder={(from, to) => update((d) => ({ ...d, products: move(d.products, from, to) }))}
          renderItem={row}
        />
      )}
      <ConfirmDialog
        open={!!toDelete}
        title={t('¿Eliminar este producto?')}
        message={t('Se va a borrar «{name}». Hasta que publiques, el cambio queda solo en el borrador.', { name: toDelete?.name ?? '' })}
        confirmLabel={t('Sí, eliminar')}
        cancelLabel={t('Cancelar')}
        onCancel={() => setToDelete(null)}
        onConfirm={() => {
          const id = toDelete?.id;
          update((d) => ({ ...d, products: d.products.filter((x) => x.id !== id) }));
          setToDelete(null);
        }}
      />
    </section>
  );
}

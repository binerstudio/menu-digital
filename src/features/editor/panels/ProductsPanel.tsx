import { useState, type ReactNode } from 'react';
import type { Product } from '@/domain/types';
import { useBase, navigate } from '@/app/router';
import { formatPrice } from '@/i18n';
import { SmartImage } from '@/ui/SmartImage';
import { IconChevron, IconPlus, IconSearch, IconStar } from '@/ui/icons';
import { useEditor } from '../useEditorStore';
import { SortableList, move } from '../SortableList';

export function ProductsPanel() {
  const base = useBase();
  const { draft, update } = useEditor();
  const [q, setQ] = useState('');
  const [cat, setCat] = useState<string>('all');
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
          <strong dir="auto">{p.name || 'Sin nombre'}</strong>
          <span className="ed-muted">
            {formatPrice(p.priceAgorot, 'es')}
            {p.options?.length ? ` · ${p.options.length} opciones` : ''}
            {catName(p.categoryId) ? ` · ${catName(p.categoryId)}` : ''}
            {p.images.length < 2 ? ' · faltan fotos' : ''}
          </span>
        </span>
        <IconChevron size={18} className="ed-row__chev" />
      </button>
      <button
        type="button"
        className={`star-btn${p.featured ? ' is-on' : ''}`}
        aria-pressed={!!p.featured}
        aria-label={p.featured ? 'Quitar de destacados' : 'Destacar'}
        title="Destacado"
        onClick={() => patch(p.id, { featured: !p.featured })}
      >
        <IconStar size={18} />
      </button>
      <label className="switch" title="Agotado">
        <input type="checkbox" checked={p.soldOut} onChange={(e) => patch(p.id, { soldOut: e.target.checked })} />
        <span className="switch__label">Agotado</span>
      </label>
    </div>
  );

  return (
    <section className="ed-panel">
      <div className="ed-panel__head">
        <div>
          <h2>Productos</h2>
          <p className="ed-muted">{draft.products.length} en total · ★ destaca · el interruptor marca agotado</p>
        </div>
        <button type="button" className="ed-btn ed-btn--primary" onClick={() => navigate(`${base}/admin/products/new`)}>
          <IconPlus size={18} /> Agregar
        </button>
      </div>

      {draft.products.length > 0 && (
        <div className="ed-filters">
          <div className="ed-search">
            <IconSearch size={17} />
            <input type="search" placeholder="Buscar producto" value={q} onChange={(e) => setQ(e.target.value)} dir="auto" />
          </div>
          {draft.categories.length > 0 && (
            <div className="ed-chips">
              {[{ id: 'all', name: 'Todos' }, ...draft.categories, { id: 'none', name: 'Sin categoría' }].map((c) => (
                <button key={c.id} type="button" className={`ed-chip${cat === c.id ? ' is-active' : ''}`} onClick={() => setCat(c.id)} dir="auto">
                  {c.name}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {draft.products.length === 0 ? (
        <div className="ed-empty">Todavía no hay productos. Tocá “Agregar” para crear el primero.</div>
      ) : filtering ? (
        <>
          <ul className="sortable">
            {visible.map((p) => (
              <li key={p.id} className="sortable__item">{row(p, <span className="drag-handle is-disabled" />)}</li>
            ))}
          </ul>
          {!visible.length && <div className="ed-empty">No hay productos con ese filtro.</div>}
          <p className="ed-muted ed-foot">Para ordenar arrastrando, quitá la búsqueda y elegí “Todos”.</p>
        </>
      ) : (
        <SortableList
          items={draft.products}
          onReorder={(from, to) => update((d) => ({ ...d, products: move(d.products, from, to) }))}
          renderItem={row}
        />
      )}
    </section>
  );
}

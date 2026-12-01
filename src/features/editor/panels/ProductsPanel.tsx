import { useBase, navigate } from '@/app/router';
import { formatPrice } from '@/i18n';
import { SmartImage } from '@/ui/SmartImage';
import { IconChevron, IconPlus } from '@/ui/icons';
import { useEditor } from '../useEditorStore';
import { SortableList, move } from '../SortableList';

export function ProductsPanel() {
  const base = useBase();
  const { draft, update, business } = useEditor();
  const catName = (id: string | null) => draft.categories.find((c) => c.id === id)?.name;

  return (
    <section className="ed-panel">
      <div className="ed-panel__head">
        <div>
          <h2>Productos</h2>
          <p className="ed-muted">{draft.products.length} en total · arrastrá ⠿ para ordenar</p>
        </div>
        <button type="button" className="ed-btn ed-btn--primary" onClick={() => navigate(`${base}/admin/products/new`)}>
          <IconPlus size={18} /> Agregar
        </button>
      </div>

      {draft.products.length === 0 ? (
        <div className="ed-empty">Todavía no hay productos. Tocá “Agregar” para crear el primero.</div>
      ) : (
        <SortableList
          items={draft.products}
          onReorder={(from, to) => update((d) => ({ ...d, products: move(d.products, from, to) }))}
          renderItem={(p, handle) => (
            <div className={`ed-row${p.soldOut ? ' is-soldout' : ''}`}>
              {handle}
              <button type="button" className="ed-row__main" onClick={() => navigate(`${base}/admin/products/${encodeURIComponent(p.id)}`)}>
                <SmartImage src={p.images[0]?.url} alt="" className="ed-row__thumb" />
                <span className="ed-row__text">
                  <strong dir="auto">{p.name || 'Sin nombre'}</strong>
                  <span className="ed-muted">
                    {formatPrice(p.priceAgorot, 'es')}
                    {catName(p.categoryId) ? ` · ${catName(p.categoryId)}` : ''}
                    {p.images.length < 2 ? ' · faltan fotos' : ''}
                  </span>
                </span>
                <IconChevron size={18} className="ed-row__chev" />
              </button>
              <label className="switch" title="Agotado">
                <input
                  type="checkbox"
                  checked={p.soldOut}
                  onChange={(e) => update((d) => ({ ...d, products: d.products.map((x) => (x.id === p.id ? { ...x, soldOut: e.target.checked } : x)) }))}
                />
                <span className="switch__label">Agotado</span>
              </label>
            </div>
          )}
        />
      )}
      <p className="ed-muted ed-foot">Idioma de los productos: {business.sourceLocale.toUpperCase()}. Las traducciones se generan al publicar.</p>
    </section>
  );
}

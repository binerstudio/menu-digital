import { useState, type FormEvent } from 'react';
import { useT } from '@/features/editor/i18n';
import { newId } from '@/lib/id';
import { IconTrash } from '@/ui/icons';
import { useEditor } from '../useEditorStore';
import { SortableList, move } from '../SortableList';

export function CategoriesPanel() {
  const t = useT();
  const { draft, update } = useEditor();
  const [name, setName] = useState('');
  const [confirm, setConfirm] = useState<string | null>(null);

  function add(e: FormEvent) {
    e.preventDefault();
    const n = name.trim();
    if (!n) return;
    update((d) => ({ ...d, categories: [...d.categories, { id: newId('cat'), name: n, sortOrder: d.categories.length }] }));
    setName('');
  }

  const count = (id: string) => draft.products.filter((p) => p.categoryId === id).length;

  return (
    <section className="ed-panel">
      <div className="ed-panel__head">
        <div>
          <h2>{t("Categorías")}</h2>
          <p className="ed-muted">{t("Opcionales. Sin categorías, todos los productos aparecen juntos en el menú.")}</p>
        </div>
      </div>

      <form className="ed-inline-form" onSubmit={add}>
        <input placeholder={t("Nueva categoría (ej. Bebidas)")} value={name} onChange={(e) => setName(e.target.value)} aria-label={t("Nombre de la nueva categoría")} />
        <button className="ed-btn ed-btn--primary" disabled={!name.trim()}>{t("Crear")}</button>
      </form>

      {draft.categories.length === 0 ? (
        <div className="ed-empty">{t("No hay categorías.")}</div>
      ) : (
        <SortableList
          items={draft.categories}
          onReorder={(from, to) => update((d) => ({ ...d, categories: move(d.categories, from, to) }))}
          renderItem={(c, handle) => (
            <div className="ed-row">
              {handle}
              <input
                className="ed-row__input"
                dir="auto"
                value={c.name}
                aria-label={t("Nombre de la categoría")}
                onChange={(e) =>
                  update((d) => ({
                    ...d,
                    // Al renombrar se invalidan las traducciones guardadas.
                    categories: d.categories.map((x) => (x.id === c.id ? { ...x, name: e.target.value, translations: undefined } : x)),
                  }))
                }
              />
              <span className="ed-muted ed-row__count">{count(c.id)}</span>
              {confirm === c.id ? (
                <button
                  type="button"
                  className="ed-btn ed-btn--danger ed-btn--sm"
                  onClick={() => {
                    update((d) => ({
                      ...d,
                      categories: d.categories.filter((x) => x.id !== c.id),
                      products: d.products.map((p) => (p.categoryId === c.id ? { ...p, categoryId: null } : p)),
                    }));
                    setConfirm(null);
                  }}
                >
                  {t("Eliminar")}
                </button>
              ) : (
                <button type="button" className="ed-icon-btn" aria-label={`${t('Eliminar')} ${c.name}`} onClick={() => setConfirm(c.id)}>
                  <IconTrash size={18} />
                </button>
              )}
            </div>
          )}
        />
      )}
      {confirm && <p className="ed-muted ed-foot">{t("Los productos de esa categoría quedarán sin categoría (no se borran).")}</p>}
    </section>
  );
}

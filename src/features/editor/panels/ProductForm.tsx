import { useState, type FormEvent } from 'react';
import type { ImageAsset, Product } from '@/domain/types';
import { goBack, useBase } from '@/app/router';
import { newId } from '@/lib/id';
import { SmartImage } from '@/ui/SmartImage';
import { IconBack, IconPlus, IconTrash, IconX } from '@/ui/icons';
import { useEditor } from '../useEditorStore';
import { useImageUpload } from '../ImagePicker';

const MAX_PHOTOS = 3;
const DESC_MAX = 160;

export function ProductForm({ productId }: { productId: string }) {
  const base = useBase();
  const { draft, update, business } = useEditor();
  const isNew = productId === 'new';
  const existing = draft.products.find((p) => p.id === productId);
  const listHref = `${base}/admin`;

  const [name, setName] = useState(existing?.name ?? '');
  const [price, setPrice] = useState(existing ? String(existing.priceAgorot / 100) : '');
  const [description, setDescription] = useState(existing?.description ?? '');
  const [categoryId, setCategoryId] = useState<string | null>(existing?.categoryId ?? null);
  const [images, setImages] = useState<ImageAsset[]>(existing?.images ?? []);
  const [soldOut, setSoldOut] = useState(existing?.soldOut ?? false);
  const [error, setError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const upload = useImageUpload(business.id, 'product');

  if (!isNew && !existing) {
    return (
      <main className="ed-main">
        <div className="ed-empty">Este producto ya no existe.</div>
      </main>
    );
  }

  function save(e: FormEvent) {
    e.preventDefault();
    const agorot = Math.round(parseFloat(price.replace(',', '.')) * 100);
    if (!name.trim()) return setError('Escribí el nombre del producto.');
    if (!Number.isFinite(agorot) || agorot < 0) return setError('Escribí un precio válido.');
    const textChanged = existing && (existing.name !== name.trim() || existing.description !== description.trim());
    const product: Product = {
      id: existing?.id ?? newId('prod'),
      sortOrder: existing?.sortOrder ?? draft.products.length,
      name: name.trim(),
      description: description.trim(),
      priceAgorot: agorot,
      categoryId,
      images,
      soldOut,
      // Si cambió el texto, las traducciones viejas dejan de valer.
      translations: textChanged || !existing ? undefined : existing.translations,
    };
    update((d) => ({
      ...d,
      products: existing ? d.products.map((p) => (p.id === product.id ? product : p)) : [...d.products, product],
    }));
    goBack(listHref);
  }

  async function addPhoto(replaceIndex?: number) {
    const asset = await upload.pick();
    if (!asset) return;
    setImages((imgs) => {
      if (replaceIndex !== undefined) return imgs.map((x, i) => (i === replaceIndex ? asset : x));
      return [...imgs, asset].slice(0, MAX_PHOTOS);
    });
  }

  return (
    <main className="ed-main ed-form-page">
      <div className="ed-form-head">
        <button type="button" className="ed-icon-btn" onClick={() => goBack(listHref)} aria-label="Volver">
          <IconBack size={20} />
        </button>
        <h2>{isNew ? 'Nuevo producto' : 'Editar producto'}</h2>
      </div>

      <form className="form" onSubmit={save}>
        <div className="field">
          <span>Fotos <em className="ed-muted">· 2 a 3 recomendadas, la primera es la principal</em></span>
          <div className="photos">
            {images.map((img, i) => (
              <div key={img.id} className="photo">
                <button type="button" className="photo__img" onClick={() => addPhoto(i)} aria-label={`Cambiar foto ${i + 1}`}>
                  <SmartImage src={img.url} alt="" />
                  {i === 0 && <span className="photo__tag">Principal</span>}
                </button>
                <button type="button" className="photo__remove" aria-label={`Eliminar foto ${i + 1}`} onClick={() => setImages((imgs) => imgs.filter((_, j) => j !== i))}>
                  <IconX size={14} />
                </button>
                {i > 0 && (
                  <button
                    type="button"
                    className="photo__main"
                    onClick={() => setImages((imgs) => [imgs[i], ...imgs.filter((_, j) => j !== i)])}
                  >
                    Hacer principal
                  </button>
                )}
              </div>
            ))}
            {images.length < MAX_PHOTOS && (
              <button type="button" className="photo photo--add" onClick={() => addPhoto()} disabled={upload.busy}>
                {upload.busy ? <span className="spinner" /> : <IconPlus size={22} />}
                <span>{upload.busy ? 'Subiendo…' : 'Agregar foto'}</span>
              </button>
            )}
          </div>
          {upload.error && <p className="form__error">{upload.error}</p>}
          {upload.input}
        </div>

        <label className="field">
          <span>Nombre</span>
          <input dir="auto" value={name} onChange={(e) => setName(e.target.value)} required maxLength={80} />
        </label>

        <label className="field">
          <span>Precio (₪)</span>
          <div className="input-affix">
            <span>₪</span>
            <input inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value.replace(/[^\d.,]/g, ''))} required placeholder="0" />
          </div>
        </label>

        <label className="field">
          <span>Descripción corta</span>
          <textarea dir="auto" value={description} onChange={(e) => setDescription(e.target.value.slice(0, DESC_MAX))} rows={3} />
          <span className="field__hint">{description.length}/{DESC_MAX}</span>
        </label>

        <label className="field">
          <span>Categoría</span>
          <select value={categoryId ?? ''} onChange={(e) => setCategoryId(e.target.value || null)}>
            <option value="">Sin categoría</option>
            {draft.categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </label>

        <label className="switch switch--row">
          <input type="checkbox" checked={soldOut} onChange={(e) => setSoldOut(e.target.checked)} />
          <span className="switch__label">Marcar como agotado</span>
        </label>

        {error && <p className="form__error" role="alert">{error}</p>}

        <div className="ed-form-actions">
          <button className="ed-btn ed-btn--primary ed-btn--block">Guardar en borrador</button>
          {!isNew &&
            (confirmDelete ? (
              <button
                type="button"
                className="ed-btn ed-btn--danger ed-btn--block"
                onClick={() => {
                  update((d) => ({ ...d, products: d.products.filter((p) => p.id !== productId) }));
                  goBack(listHref);
                }}
              >
                Confirmar: eliminar producto
              </button>
            ) : (
              <button type="button" className="ed-btn ed-btn--ghost ed-btn--block" onClick={() => setConfirmDelete(true)}>
                <IconTrash size={17} /> Eliminar producto
              </button>
            ))}
        </div>
        <p className="ed-muted ed-foot">Los cambios quedan en el borrador. Aparecen en el menú cuando tocás “Guardar y publicar”.</p>
      </form>
    </main>
  );
}

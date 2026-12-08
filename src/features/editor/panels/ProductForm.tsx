import { useState, type FormEvent } from 'react';
import { useT, useEdLocale } from '@/features/editor/i18n';
import type { ImageAsset, Product, ProductActions, ProductOption, ProductTag } from '@/domain/types';
import { actionsOf } from '@/features/actions/templates';
import { actionText } from '@/i18n/actions';
import { PRODUCT_TAGS } from '@/domain/types';
import { goBack, navigate, useBase } from '@/app/router';
import { TAG_LABELS } from '@/i18n';
import { newId } from '@/lib/id';
import { SmartImage } from '@/ui/SmartImage';
import { IconBack, IconCopy, IconPlus, IconTrash, IconX } from '@/ui/icons';
import { useEditor } from '../useEditorStore';
import { useImageUpload } from '../ImagePicker';

const MAX_PHOTOS = 3;
const DESC_MAX = 180;

const toAgorot = (v: string) => Math.round(parseFloat(v.replace(',', '.')) * 100);
const fromAgorot = (a?: number | null) => (a || a === 0 ? String(a / 100) : '');

export function ProductForm({ productId }: { productId: string }) {
  const t = useT();
  const base = useBase();
  const { draft, update, business } = useEditor();
  const isNew = productId === 'new';
  const existing = draft.products.find((p) => p.id === productId);
  const listHref = `${base}/admin`;

  const [name, setName] = useState(existing?.name ?? '');
  const [price, setPrice] = useState(fromAgorot(existing?.priceAgorot));
  const [compareAt, setCompareAt] = useState(fromAgorot(existing?.compareAtAgorot));
  const [description, setDescription] = useState(existing?.description ?? '');
  const [categoryId, setCategoryId] = useState<string | null>(existing?.categoryId ?? null);
  const [images, setImages] = useState<ImageAsset[]>(existing?.images ?? []);
  const [soldOut, setSoldOut] = useState(existing?.soldOut ?? false);
  const [featured, setFeatured] = useState(existing?.featured ?? false);
  const [tags, setTags] = useState<ProductTag[]>(existing?.tags ?? []);
  const [prodActions, setProdActions] = useState<ProductActions>(existing?.actions ?? { mode: 'inherit' });
  const [options, setOptions] = useState<{ id: string; label: string; price: string }[]>(
    existing?.options?.map((o) => ({ id: o.id, label: o.label, price: fromAgorot(o.priceAgorot) })) ?? [],
  );
  const [error, setError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const upload = useImageUpload(business.id, 'product');
  const { locale: edLocale } = useEdLocale();

  if (!isNew && !existing) {
    return (
      <main className="ed-main">
        <div className="ed-empty">{t("Este producto ya no existe.")}</div>
      </main>
    );
  }

  function build(): Product | null {
    const agorot = toAgorot(price);
    if (!name.trim()) return setError(t('Escribí el nombre del producto.')), null;
    if (!Number.isFinite(agorot) || agorot < 0) return setError(t('Escribí un precio válido.')), null;
    const cmp = compareAt.trim() ? toAgorot(compareAt) : null;
    if (cmp !== null && (!Number.isFinite(cmp) || cmp <= agorot)) return setError(t('El precio anterior tiene que ser mayor al precio actual.')), null;
    const opts: ProductOption[] = [];
    for (const o of options) {
      if (!o.label.trim() && !o.price.trim()) continue;
      const a = toAgorot(o.price);
      if (!o.label.trim() || !Number.isFinite(a)) return setError(t('Completá nombre y precio de cada opción.')), null;
      opts.push({ id: o.id, label: o.label.trim(), priceAgorot: a });
    }
    return {
      id: existing?.id ?? newId('prod'),
      sortOrder: existing?.sortOrder ?? draft.products.length,
      name: name.trim(),
      description: description.trim(),
      priceAgorot: agorot,
      compareAtAgorot: cmp,
      options: opts.length ? opts : undefined,
      tags: tags.length ? tags : undefined,
      actions: prodActions.mode === 'inherit' ? undefined : prodActions,
      featured,
      categoryId,
      images,
      soldOut,
      // Las traducciones guardan el texto original: si cambió, se traducen de nuevo al publicar.
      translations: existing?.translations,
    };
  }

  function save(e: FormEvent) {
    e.preventDefault();
    const product = build();
    if (!product) return;
    update((d) => ({
      ...d,
      products: existing ? d.products.map((p) => (p.id === product.id ? product : p)) : [...d.products, product],
    }));
    goBack(listHref);
  }

  function duplicate() {
    const product = build();
    if (!product) return;
    const copy: Product = { ...product, id: newId('prod'), name: `${product.name} (${t('copia')})`, translations: undefined };
    update((d) => {
      const i = d.products.findIndex((p) => p.id === product.id);
      const list = d.products.map((p) => (p.id === product.id ? product : p));
      list.splice(i + 1, 0, copy);
      return { ...d, products: list };
    });
    navigate(`${base}/admin/products/${copy.id}`, { replace: true });
  }

  async function addPhoto(replaceIndex?: number) {
    const asset = await upload.pick();
    if (!asset) return;
    setImages((imgs) => (replaceIndex !== undefined ? imgs.map((x, i) => (i === replaceIndex ? asset : x)) : [...imgs, asset].slice(0, MAX_PHOTOS)));
  }

  const toggleTag = (tag: ProductTag) => setTags((ts) => (ts.includes(tag) ? ts.filter((x) => x !== tag) : [...ts, tag]));

  return (
    <main className="ed-main ed-form-page">
      <div className="ed-form-head">
        <button type="button" className="ed-icon-btn" onClick={() => goBack(listHref)} aria-label={t("Volver")}>
          <IconBack size={20} className="flip-rtl" />
        </button>
        <h2>{isNew ? t('Nuevo producto') : t('Editar producto')}</h2>
        {!isNew && (
          <button type="button" className="ed-btn ed-btn--ghost ed-btn--sm ed-form-head__end" onClick={duplicate}>
            <IconCopy size={16} /> {t("Duplicar")}
          </button>
        )}
      </div>

      <form className="form" onSubmit={save}>
        <div className="ed-card">
          <div className="field">
            <span>{t("Fotos")} <em className="ed-muted">{t("· 2 a 3 recomendadas, la primera es la principal")}</em></span>
            <div className="photos">
              {images.map((img, i) => (
                <div key={img.id} className="photo">
                  <button type="button" className="photo__img" onClick={() => addPhoto(i)} aria-label={t('Cambiar foto {n}', { n: i + 1 })}>
                    <SmartImage src={img.url} alt="" />
                    {i === 0 && <span className="photo__tag">{t("Principal")}</span>}
                  </button>
                  <button type="button" className="photo__remove" aria-label={t('Eliminar foto {n}', { n: i + 1 })} onClick={() => setImages((imgs) => imgs.filter((_, j) => j !== i))}>
                    <IconX size={14} />
                  </button>
                  {i > 0 && (
                    <button type="button" className="photo__main" onClick={() => setImages((imgs) => [imgs[i], ...imgs.filter((_, j) => j !== i)])}>
                      {t("Hacer principal")}
                    </button>
                  )}
                </div>
              ))}
              {images.length < MAX_PHOTOS && (
                <button type="button" className="photo photo--add" onClick={() => addPhoto()} disabled={upload.busy}>
                  {upload.busy ? <span className="spinner" /> : <IconPlus size={22} />}
                  <span>{upload.busy ? t('Subiendo…') : t('Agregar foto')}</span>
                </button>
              )}
            </div>
            {upload.error && <p className="form__error">{upload.error}</p>}
            {upload.input}
          </div>

          <label className="field">
            <span>{t("Nombre")}</span>
            <input dir="auto" value={name} onChange={(e) => setName(e.target.value)} required maxLength={80} />
          </label>

          <label className="field">
            <span>{t("Descripción corta")}</span>
            <textarea dir="auto" value={description} onChange={(e) => setDescription(e.target.value.slice(0, DESC_MAX))} rows={3} />
            <span className="field__hint">{description.length}/{DESC_MAX}</span>
          </label>

          <label className="field">
            <span>{t("Categoría")}</span>
            <select value={categoryId ?? ''} onChange={(e) => setCategoryId(e.target.value || null)}>
              <option value="">{t("Sin categoría")}</option>
              {draft.categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </label>
        </div>

        <div className="ed-card">
          <h3 className="ed-card__title">{t("Precio")}</h3>
          <div className="field-row">
            <label className="field">
              <span>{t("Precio (₪)")}</span>
              <div className="input-affix">
                <span>₪</span>
                <input inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value.replace(/[^\d.,]/g, ''))} required placeholder="0" />
              </div>
            </label>
            <label className="field">
              <span>{t("Precio anterior")} <em className="ed-muted">{t("· oferta")}</em></span>
              <div className="input-affix">
                <span>₪</span>
                <input inputMode="decimal" value={compareAt} onChange={(e) => setCompareAt(e.target.value.replace(/[^\d.,]/g, ''))} placeholder={t("Opcional")} />
              </div>
            </label>
          </div>

          <div className="field">
            <span>{t("Opciones con precio propio")} <em className="ed-muted">{t("· tamaños, cantidades, presentaciones")}</em></span>
            {options.map((o, i) => (
              <div key={o.id} className="opt-row">
                <input dir="auto" placeholder={t("Ej. Grande")} value={o.label} onChange={(e) => setOptions((os) => os.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)))} aria-label={t("Nombre de la opción")} />
                <div className="input-affix opt-row__price">
                  <span>₪</span>
                  <input inputMode="decimal" placeholder="0" value={o.price} onChange={(e) => setOptions((os) => os.map((x, j) => (j === i ? { ...x, price: e.target.value.replace(/[^\d.,]/g, '') } : x)))} aria-label={t("Precio de la opción")} />
                </div>
                <button type="button" className="ed-icon-btn" aria-label={t("Quitar opción")} onClick={() => setOptions((os) => os.filter((_, j) => j !== i))}>
                  <IconX size={16} />
                </button>
              </div>
            ))}
            <button type="button" className="ed-btn ed-btn--ghost ed-btn--sm" onClick={() => setOptions((os) => [...os, { id: newId('opt').slice(4, 12), label: '', price: '' }])}>
              <IconPlus size={16} /> {t("Agregar opción")}
            </button>
          </div>
        </div>

        <ProductActionsCard value={prodActions} onChange={setProdActions} />

        <div className="ed-card">
          <h3 className="ed-card__title">{t("Etiquetas")}</h3>
          <div className="ed-chips ed-chips--wrap">
            {PRODUCT_TAGS.map((tag) => (
              <button key={tag} type="button" className={`ed-chip${tags.includes(tag) ? ' is-active' : ''}`} aria-pressed={tags.includes(tag)} onClick={() => toggleTag(tag)}>
                {TAG_LABELS[tag][edLocale]}
              </button>
            ))}
          </div>
          <p className="ed-muted">{t("Se muestran traducidas automáticamente en cada idioma.")}</p>

          <label className="switch switch--row">
            <input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} />
            <span className="switch__label">{t("Mostrar en “Destacados”")}</span>
          </label>
          <label className="switch switch--row switch--danger">
            <input type="checkbox" checked={soldOut} onChange={(e) => setSoldOut(e.target.checked)} />
            <span className="switch__label">{t("Marcar como agotado")}</span>
          </label>
        </div>

        {error && <p className="form__error" role="alert">{error}</p>}

        <div className="ed-form-actions">
          <button className="ed-btn ed-btn--primary ed-btn--block">{t("Guardar en borrador")}</button>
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
                {t("Confirmar: eliminar producto")}
              </button>
            ) : (
              <button type="button" className="ed-btn ed-btn--ghost ed-btn--block" onClick={() => setConfirmDelete(true)}>
                <IconTrash size={17} /> {t("Eliminar producto")}
              </button>
            ))}
        </div>
        <p className="ed-muted ed-foot">{t("Los cambios quedan en el borrador. Aparecen en el menú, ya traducidos, cuando tocás “Guardar y publicar”.")}</p>
      </form>
    </main>
  );
}

/** Qué botones de acción tiene este producto: los generales, unos elegidos, o ninguno. */
function ProductActionsCard({ value, onChange }: { value: ProductActions; onChange: (v: ProductActions) => void }) {
  const t = useT();
  const { locale } = useEdLocale();
  const { draft } = useEditor();
  const cfg = actionsOf(draft);
  const active = cfg.actions.filter((a) => a.enabled);
  const general = active.filter((a) => a.allProducts);
  const name = (a: (typeof active)[number]) => a.label?.trim() || actionText(locale).label[a.type];
  const ids = value.ids ?? general.map((a) => a.id);

  return (
    <div className="ed-card">
      <h3 className="ed-card__title">{t("Botones de este producto")}</h3>
      {!cfg.enabled || !active.length ? (
        <p className="ed-muted">{t("No hay botones activos. Activalos en la pestaña Acciones.")}</p>
      ) : (
        <>
          <div className="ed-radio">
            <label>
              <input type="radio" checked={value.mode === 'inherit'} onChange={() => onChange({ mode: 'inherit' })} />
              <span>{t("Los generales del negocio")}<em className="ed-muted">{general.length ? general.map(name).join(' · ') : t("ninguno")}</em></span>
            </label>
            <label>
              <input type="radio" checked={value.mode === 'custom'} onChange={() => onChange({ mode: 'custom', ids })} />
              <span>{t("Elegir para este producto")}</span>
            </label>
            <label>
              <input type="radio" checked={value.mode === 'none'} onChange={() => onChange({ mode: 'none' })} />
              <span>{t("Sin botones")}</span>
            </label>
          </div>
          {value.mode === 'custom' && (
            <div className="ed-chips ed-chips--wrap">
              {active.map((a) => {
                const on = ids.includes(a.id);
                return (
                  <button key={a.id} type="button" className={`ed-chip${on ? ' is-active' : ''}`} aria-pressed={on}
                    onClick={() => onChange({ mode: 'custom', ids: on ? ids.filter((x) => x !== a.id) : [...ids, a.id] })}>
                    {name(a)}
                  </button>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}

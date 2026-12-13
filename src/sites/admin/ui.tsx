/** Controles del panel: simples, grandes y con explicaciones cortas. */
import { useRef, useState, type ReactNode } from 'react';
import { SortableList, move } from '@/features/editor/SortableList';
import { ConfirmDialog } from '@/features/editor/ConfirmDialog';
import { Icon } from '../shared/Icon';
import { img } from '../shared/helpers';
import type { ButtonAction, SiteButton, SiteImage } from '../types';
import { useAT } from './i18n';
import { IMAGE_ERRORS, uploadSiteImage } from './images';
import { useSiteEditor } from './store';

export function Card({ title, hint, children, icon }: { title?: string; hint?: string; children: ReactNode; icon?: Parameters<typeof Icon>[0]['n'] }) {
  return (
    <div className="ed-card sa-card">
      {title && <h3 className="ed-card__title">{icon && <Icon n={icon} size={17} />}{title}</h3>}
      {hint && <p className="ed-muted sa-hint">{hint}</p>}
      {children}
    </div>
  );
}

export function Text({ label, value, onChange, multiline, hint, placeholder, type = 'text', rows = 3, maxLength, dir = 'auto' }: {
  label: string; value: string | undefined; onChange: (v: string) => void; multiline?: boolean; hint?: string; placeholder?: string; type?: string; rows?: number; maxLength?: number; dir?: 'auto' | 'ltr';
}) {
  return (
    <label className="field">
      <span>{label}</span>
      {multiline ? (
        <textarea dir={dir} rows={rows} value={value ?? ''} placeholder={placeholder} maxLength={maxLength} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input dir={dir} type={type} value={value ?? ''} placeholder={placeholder} maxLength={maxLength} onChange={(e) => onChange(e.target.value)} />
      )}
      {hint && <small className="field__hint">{hint}</small>}
    </label>
  );
}

export function Num({ label, value, onChange, min, max, step = 1 }: { label: string; value: number | undefined; onChange: (v: number) => void; min?: number; max?: number; step?: number }) {
  return (
    <label className="field">
      <span>{label}</span>
      <input type="number" inputMode="decimal" dir="ltr" value={value ?? ''} min={min} max={max} step={step} onChange={(e) => onChange(Number(e.target.value))} />
    </label>
  );
}

export function Toggle({ label, checked, onChange, hint }: { label: string; checked: boolean; onChange: (v: boolean) => void; hint?: string }) {
  return (
    <div className="sa-toggle">
      <label className="switch switch--row">
        <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
        <span className="switch__label">{label}</span>
      </label>
      {hint && <small className="field__hint">{hint}</small>}
    </div>
  );
}

export function Choice<T extends string>({ label, value, options, onChange, hint }: { label: string; value: T; options: { value: T; label: string; preview?: ReactNode }[]; onChange: (v: T) => void; hint?: string }) {
  return (
    <div className="field">
      <span>{label}</span>
      <div className="sa-choice" role="radiogroup" aria-label={label}>
        {options.map((o) => (
          <button key={o.value} type="button" role="radio" aria-checked={o.value === value} className={o.value === value ? 'is-on' : ''} onClick={() => onChange(o.value)}>
            {o.preview}
            <span>{o.label}</span>
          </button>
        ))}
      </div>
      {hint && <small className="field__hint">{hint}</small>}
    </div>
  );
}

export function Select({ label, value, options, onChange }: { label: string; value: string; options: { value: string; label: string }[]; onChange: (v: string) => void }) {
  return (
    <label className="field">
      <span>{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </label>
  );
}

/** Contraste aproximado (para avisar si un texto no se va a leer bien). */
function luminance(hex: string) {
  const m = hex.replace('#', '').match(/.{2}/g);
  if (!m) return 0;
  const [r, g, b] = m.map((x) => parseInt(x, 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export const contrast = (a: string, b: string) => {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};

export function Color({ label, value, onChange, presets, hint }: { label: string; value: string; onChange: (v: string) => void; presets?: string[]; hint?: string }) {
  return (
    <div className="field">
      <span>{label}</span>
      <div className="color-row">
        <label className="color-pick" style={{ background: value }}>
          <input type="color" value={/^#[0-9a-f]{6}$/i.test(value) ? value : '#000000'} onChange={(e) => onChange(e.target.value)} aria-label={label} />
        </label>
        <input className="color-hex" dir="ltr" value={value} onChange={(e) => /^#[0-9a-f]{0,6}$/i.test(e.target.value) && onChange(e.target.value)} maxLength={7} />
        {presets && (
          <div className="sa-swatches">
            {presets.map((c) => <button key={c} type="button" style={{ background: c }} onClick={() => onChange(c)} aria-label={c} />)}
          </div>
        )}
      </div>
      {hint && <small className="field__hint">{hint}</small>}
    </div>
  );
}

/** Una foto: subir (se comprime sola), reemplazar, quitar y texto alternativo. */
export function ImageField({ label, value, onChange, hint, removable = true }: { label: string; value: SiteImage | undefined; onChange: (v: SiteImage | undefined) => void; hint?: string; removable?: boolean }) {
  const t = useAT();
  const { record } = useSiteEditor();
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const pick = () => input.current?.click();
  return (
    <div className="field sa-image">
      <span>{label}</span>
      <div className="sa-image__row">
        <button type="button" className="sa-image__thumb" onClick={pick} aria-label={value ? t('Reemplazar foto') : t('Subir foto')}>
          {value?.src ? <img src={img(value.src, 240, 240)} alt="" /> : <Icon n="image" size={26} />}
          {busy && <i className="spinner" />}
        </button>
        <div className="sa-image__actions">
          <button type="button" className="ed-btn ed-btn--ghost ed-btn--sm" onClick={pick} disabled={busy}>
            <Icon n="upload" size={15} /> {value?.src ? t('Reemplazar') : t('Subir foto')}
          </button>
          {value?.src && removable && (
            <button type="button" className="ed-btn ed-btn--ghost ed-btn--sm" onClick={() => onChange(undefined)}><Icon n="trash" size={15} /> {t('Quitar')}</button>
          )}
          {value?.src && (
            <input className="sa-alt" dir="auto" value={value.alt} placeholder={t('Descripción de la foto (para accesibilidad)')} onChange={(e) => onChange({ ...value, alt: e.target.value })} />
          )}
        </div>
      </div>
      {hint && <small className="field__hint">{hint}</small>}
      {error && <p className="form__error">{t(error)}</p>}
      <input
        ref={input}
        type="file"
        accept="image/*"
        hidden
        onChange={async (e) => {
          const file = e.target.files?.[0];
          e.target.value = '';
          if (!file) return;
          setBusy(true);
          setError('');
          try {
            const up = await uploadSiteImage(file, record.businessId);
            onChange({ ...up, alt: value?.alt || up.alt });
          } catch (err) {
            setError(err instanceof Error && Object.values(IMAGE_ERRORS).includes(err.message) ? err.message : IMAGE_ERRORS.failed);
          } finally {
            setBusy(false);
          }
        }}
      />
    </div>
  );
}

/** Varias fotos con subida múltiple, orden por arrastre y borrar. */
export function Images({ label, value, onChange, hint, max = 12 }: { label: string; value: SiteImage[]; onChange: (v: SiteImage[]) => void; hint?: string; max?: number }) {
  const t = useAT();
  const { record } = useSiteEditor();
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const items = value.map((v, k) => ({ ...v, id: `${k}-${v.src.slice(-24)}` }));
  return (
    <div className="field">
      <span>{label}</span>
      {hint && <small className="field__hint">{hint}</small>}
      <SortableList
        items={items}
        className="sa-imglist"
        onReorder={(a, b) => onChange(move(value, a, b))}
        renderItem={(it, handle) => {
          const k = items.indexOf(it);
          return (
            <div className="sa-imgrow">
              {handle}
              <img src={img(it.src, 160, 120)} alt="" />
              <input dir="auto" value={it.alt} placeholder={t('Descripción de la foto')} onChange={(e) => onChange(value.map((x, j) => (j === k ? { ...x, alt: e.target.value } : x)))} />
              <button type="button" className="ed-icon-btn" onClick={() => onChange(value.filter((_, j) => j !== k))} aria-label={t('Quitar')}><Icon n="trash" size={16} /></button>
            </div>
          );
        }}
      />
      {value.length < max && (
        <button type="button" className="ed-btn ed-btn--ghost sa-add" onClick={() => input.current?.click()} disabled={busy}>
          {busy ? <i className="spinner" /> : <Icon n="upload" size={16} />} {t('Subir fotos')}
        </button>
      )}
      {error && <p className="form__error">{t(error)}</p>}
      <input
        ref={input}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={async (e) => {
          const files = [...(e.target.files ?? [])].slice(0, max - value.length);
          e.target.value = '';
          if (!files.length) return;
          setBusy(true);
          setError('');
          const added: SiteImage[] = [];
          for (const f of files) {
            try {
              added.push(await uploadSiteImage(f, record.businessId));
            } catch (err) {
              setError(err instanceof Error && Object.values(IMAGE_ERRORS).includes(err.message) ? err.message : IMAGE_ERRORS.failed);
            }
          }
          setBusy(false);
          if (added.length) onChange([...value, ...added]);
        }}
      />
    </div>
  );
}

/** Lista de frases cortas (palabras de la portada, destacados, etiquetas…). */
export function Strings({ label, value, onChange, hint, addLabel, multiline }: { label: string; value: string[]; onChange: (v: string[]) => void; hint?: string; addLabel?: string; multiline?: boolean }) {
  const t = useAT();
  const items = value.map((v, k) => ({ id: String(k), v }));
  return (
    <div className="field">
      <span>{label}</span>
      {hint && <small className="field__hint">{hint}</small>}
      <SortableList
        items={items}
        className="sa-strings"
        onReorder={(a, b) => onChange(move(value, a, b))}
        renderItem={(it, handle) => {
          const k = Number(it.id);
          return (
            <div className="sa-strow">
              {handle}
              {multiline ? (
                <textarea dir="auto" rows={3} value={it.v} onChange={(e) => onChange(value.map((x, j) => (j === k ? e.target.value : x)))} />
              ) : (
                <input dir="auto" value={it.v} onChange={(e) => onChange(value.map((x, j) => (j === k ? e.target.value : x)))} />
              )}
              <button type="button" className="ed-icon-btn" onClick={() => onChange(value.filter((_, j) => j !== k))} aria-label={t('Quitar')}><Icon n="trash" size={16} /></button>
            </div>
          );
        }}
      />
      <button type="button" className="ed-btn ed-btn--ghost ed-btn--sm sa-add" onClick={() => onChange([...value, ''])}><Icon n="plus" size={15} /> {addLabel ?? t('Agregar')}</button>
    </div>
  );
}

/** Botón con destino configurable. */
export function ButtonEditor({ label, value, onChange, sections, allowHide = true }: { label: string; value: SiteButton | undefined; onChange: (v: SiteButton | undefined) => void; sections: { id: string; label: string }[]; allowHide?: boolean }) {
  const t = useAT();
  const b: SiteButton = value ?? { label: '', action: 'whatsapp', visible: false };
  const set = (p: Partial<SiteButton>) => onChange({ ...b, ...p });
  const actions: { value: ButtonAction; label: string }[] = [
    { value: 'whatsapp', label: t('Abrir WhatsApp') },
    { value: 'section', label: t('Ir a una sección de la página') },
    { value: 'url', label: t('Abrir un enlace') },
    { value: 'phone', label: t('Llamar por teléfono') },
    { value: 'email', label: t('Enviar un email') },
    { value: 'catalog', label: t('Abrir el catálogo / menú') },
  ];
  const visible = b.visible !== false;
  return (
    <div className={`sa-btned${visible ? '' : ' is-off'}`}>
      <div className="sa-btned__head">
        <strong>{label}</strong>
        {allowHide && (
          <label className="switch" title={t('Mostrar')}>
            <input type="checkbox" checked={visible} onChange={(e) => set({ visible: e.target.checked })} />
          </label>
        )}
      </div>
      {visible && (
        <div className="sa-btned__body">
          <Text label={t('Texto del botón')} value={b.label} onChange={(v) => set({ label: v })} maxLength={40} />
          <Select label={t('Qué hace al tocarlo')} value={b.action} options={actions} onChange={(v) => set({ action: v as ButtonAction, target: undefined })} />
          {b.action === 'section' && (
            <Select label={t('Sección')} value={b.target ?? ''} options={[{ value: '', label: t('Elegí una sección') }, ...sections.map((s) => ({ value: s.id, label: s.label }))]} onChange={(v) => set({ target: v })} />
          )}
          {b.action === 'url' && <Text label={t('Dirección (https://…)')} value={b.target} onChange={(v) => set({ target: v })} dir="ltr" placeholder="https://" />}
          {b.action === 'phone' && <Text label={t('Teléfono (vacío = el del negocio)')} value={b.target} onChange={(v) => set({ target: v })} dir="ltr" type="tel" />}
          {b.action === 'email' && <Text label={t('Email (vacío = el del negocio)')} value={b.target} onChange={(v) => set({ target: v })} dir="ltr" type="email" />}
          {b.action === 'catalog' && <p className="ed-muted">{t('Usa el destino configurado en “Catálogo”. Si el catálogo está desactivado, el botón no se muestra.')}</p>}
          {b.action === 'whatsapp' && <p className="ed-muted">{t('Abre WhatsApp con el número y el mensaje de “Contacto”.')}</p>}
        </div>
      )}
    </div>
  );
}

/**
 * Lista de elementos (servicios, preguntas, fotos…): tarjetas que se abren para editar,
 * se reordenan arrastrando, se duplican y se borran (con confirmación).
 */
export function Items<T extends { id: string }>({ items, onChange, title, thumb, render, create, addLabel, badge, max = 40 }: {
  items: T[];
  onChange: (v: T[]) => void;
  title: (it: T) => string;
  thumb?: (it: T) => string | undefined;
  badge?: (it: T) => ReactNode;
  render: (it: T, set: (p: Partial<T>) => void) => ReactNode;
  create: () => T;
  addLabel: string;
  max?: number;
}) {
  const t = useAT();
  const [open, setOpen] = useState<string | null>(null);
  const [del, setDel] = useState<T | null>(null);
  const set = (id: string) => (p: Partial<T>) => onChange(items.map((x) => (x.id === id ? { ...x, ...p } : x)));
  const uid = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;
  return (
    <div className="sa-items">
      <SortableList
        items={items}
        className="sa-itemlist"
        onReorder={(a, b) => onChange(move(items, a, b))}
        renderItem={(it, handle) => {
          const isOpen = open === it.id;
          const th = thumb?.(it);
          return (
            <div className={`sa-item${isOpen ? ' is-open' : ''}`}>
              <div className="sa-item__head">
                {handle}
                <button type="button" className="sa-item__title" onClick={() => setOpen(isOpen ? null : it.id)} aria-expanded={isOpen}>
                  {th !== undefined && <span className="sa-item__thumb">{th ? <img src={img(th, 96, 96)} alt="" /> : <Icon n="image" size={16} />}</span>}
                  <span className="sa-item__name" dir="auto">{title(it) || t('(sin título)')}</span>
                  {badge?.(it)}
                  <Icon n="chevronDown" size={16} className="sa-item__chev" />
                </button>
              </div>
              {isOpen && (
                <div className="sa-item__body">
                  {render(it, set(it.id))}
                  <div className="sa-item__tools">
                    <button type="button" className="ed-btn ed-btn--ghost ed-btn--sm" onClick={() => { const c = { ...structuredClone(it), id: uid() }; const k = items.indexOf(it); onChange([...items.slice(0, k + 1), c, ...items.slice(k + 1)]); setOpen(c.id); }} disabled={items.length >= max}>
                      <Icon n="copy" size={15} /> {t('Duplicar')}
                    </button>
                    <button type="button" className="ed-btn ed-btn--ghost ed-btn--sm sa-danger" onClick={() => setDel(it)}><Icon n="trash" size={15} /> {t('Eliminar')}</button>
                  </div>
                </div>
              )}
            </div>
          );
        }}
      />
      {items.length < max && (
        <button type="button" className="ed-btn ed-btn--ghost sa-add" onClick={() => { const c = { ...create(), id: uid() }; onChange([...items, c]); setOpen(c.id); }}>
          <Icon n="plus" size={16} /> {addLabel}
        </button>
      )}
      <ConfirmDialog
        open={!!del}
        title={t('¿Eliminar este elemento?')}
        message={del ? `“${title(del)}”` : ''}
        confirmLabel={t('Eliminar')}
        cancelLabel={t('Cancelar')}
        onConfirm={() => { if (del) onChange(items.filter((x) => x.id !== del.id)); setDel(null); }}
        onCancel={() => setDel(null)}
      />
    </div>
  );
}

import type { Branding } from '@/domain/types';
import { themeVars } from '@/theme/theme';
import { SmartImage } from '@/ui/SmartImage';
import { IconImage } from '@/ui/icons';
import { useEditor } from '../useEditorStore';
import { useImageUpload } from '../ImagePicker';

const SWATCHES = ['#1A1714', '#9A5B2E', '#B23A48', '#E8572A', '#C9A227', '#2F4A3A', '#2E5E8C', '#5B4B8A'];

export function DesignPanel() {
  const { draft, update, business } = useEditor();
  const b = draft.branding;
  const upload = useImageUpload(business.id, 'logo');
  const set = (patch: Partial<Branding>) => update((d) => ({ ...d, branding: { ...d.branding, ...patch } }));

  return (
    <section className="ed-panel">
      <div className="ed-panel__head">
        <div>
          <h2>Diseño</h2>
          <p className="ed-muted">La identidad visual de tu menú.</p>
        </div>
      </div>

      <div className="preview theme" style={themeVars(b)} data-mode={b.mode} aria-label="Vista previa">
        {b.logo ? <SmartImage src={b.logo.url} alt="" className="preview__logo" /> : <span className="preview__logo preview__logo--empty" />}
        <strong className="preview__name">{b.name || 'Nombre'}</strong>
        <div className="preview__chips">
          <span className="chip is-active">Categoría</span>
          <span className="chip">Otra</span>
        </div>
        <span className="preview__price">₪ 42</span>
      </div>

      <div className="form">
        <label className="field">
          <span>Nombre del negocio</span>
          <input dir="auto" value={b.name} maxLength={60} onChange={(e) => set({ name: e.target.value })} />
        </label>

        <div className="field">
          <span>Logo</span>
          <div className="logo-row">
            <div className="logo-row__img">
              {b.logo ? <SmartImage src={b.logo.url} alt="Logo" /> : <IconImage size={24} />}
            </div>
            <button type="button" className="ed-btn ed-btn--ghost" disabled={upload.busy} onClick={async () => { const a = await upload.pick(); if (a) set({ logo: a }); }}>
              {upload.busy ? 'Subiendo…' : b.logo ? 'Cambiar' : 'Subir logo'}
            </button>
            {b.logo && <button type="button" className="ed-btn ed-btn--ghost" onClick={() => set({ logo: null })}>Quitar</button>}
          </div>
          {upload.error && <p className="form__error">{upload.error}</p>}
          {upload.input}
        </div>

        <ColorField label="Color principal" value={b.primaryColor} onChange={(v) => set({ primaryColor: v })} />
        <ColorField label="Color secundario" value={b.secondaryColor} onChange={(v) => set({ secondaryColor: v })} />

        <div className="field">
          <span>Fondo</span>
          <div className="segmented" role="radiogroup">
            {(['light', 'dark'] as const).map((m) => (
              <button key={m} type="button" role="radio" aria-checked={b.mode === m} className={b.mode === m ? 'is-active' : ''} onClick={() => set({ mode: m })}>
                {m === 'light' ? 'Claro' : 'Oscuro'}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function ColorField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div className="field">
      <span>{label}</span>
      <div className="color-row">
        <label className="color-pick" style={{ background: value }}>
          <input type="color" value={value} onChange={(e) => onChange(e.target.value.toUpperCase())} aria-label={label} />
        </label>
        <div className="swatches">
          {SWATCHES.map((c) => (
            <button key={c} type="button" className={`swatch${c.toLowerCase() === value.toLowerCase() ? ' is-active' : ''}`} style={{ background: c }} aria-label={c} onClick={() => onChange(c)} />
          ))}
        </div>
      </div>
    </div>
  );
}

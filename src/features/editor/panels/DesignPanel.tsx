import type { Branding, TypeStyle } from '@/domain/types';
import { useT } from '@/features/editor/i18n';
import { themeVars } from '@/theme/theme';
import { PALETTES, getPalette } from '@/theme/palettes';
import { SmartImage } from '@/ui/SmartImage';
import { IconImage } from '@/ui/icons';
import { useEditor } from '../useEditorStore';
import { useImageUpload } from '../ImagePicker';

const TYPE_STYLES: { id: TypeStyle; name: string; hint: string }[] = [
  { id: 'editorial', name: 'Editorial', hint: 'Serif elegante · cafés, restaurantes, boutiques' },
  { id: 'modern', name: 'Moderno', hint: 'Limpio y geométrico · catálogos, tiendas' },
  { id: 'bold', name: 'Fuerte', hint: 'Condensado y con carácter · hamburgueserías, bares' },
];

export function DesignPanel() {
  const t = useT();
  const { draft, update, business } = useEditor();
  const b = draft.branding;
  const logoUp = useImageUpload(business.id, 'logo');
  const coverUp = useImageUpload(business.id, 'cover');
  const set = (patch: Partial<Branding>) => update((d) => ({ ...d, branding: { ...d.branding, ...patch } }));

  return (
    <section className="ed-panel">
      <div className="ed-panel__head">
        <div>
          <h2>{t("Diseño")}</h2>
          <p className="ed-muted">{t("La identidad visual de tu menú. La vista previa se actualiza al instante.")}</p>
        </div>
      </div>

      <div className="preview theme" style={themeVars(b)} data-mode={b.mode} data-type={b.typeStyle} aria-label={t("Vista previa")}>
        <div className={`preview__hero${b.cover ? ' has-cover' : ''}`}>
          {b.cover && <SmartImage src={b.cover.url} alt="" className="preview__cover" />}
          <div className="preview__content">
            {b.logo ? <SmartImage src={b.logo.url} alt="" className="preview__logo" /> : <span className="preview__logo preview__logo--empty" />}
            <strong className="preview__name" dir="auto">{b.name || 'Nombre'}</strong>
            {draft.info.tagline && <span className="preview__tagline" dir="auto">{draft.info.tagline}</span>}
          </div>
        </div>
        <div className="preview__body">
          <div className="preview__tabs"><span className="is-active">{t("Categoría")}</span><span>{t("Otra")}</span></div>
          <div className="preview__cards">
            {[0, 1].map((i) => (
              <div key={i} className="preview__card">
                <SmartImage src={draft.products[i]?.images[0]?.url} alt="" />
                <span className="tag">{t("Popular")}</span>
                <b className="price"><span className="price__now">₪ 42</span></b>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="form">
        <div className="ed-card">
          <h3 className="ed-card__title">{t("Identidad")}</h3>
          <label className="field">
            <span>{t("Nombre del negocio")}</span>
            <input dir="auto" value={b.name} maxLength={60} onChange={(e) => set({ name: e.target.value })} />
          </label>
          <div className="field">
            <span>{t("Logo")} <em className="ed-muted">{t("· cuadrado, idealmente")}</em></span>
            <div className="logo-row">
              <div className="logo-row__img">{b.logo ? <SmartImage src={b.logo.url} alt="Logo" /> : <IconImage size={24} />}</div>
              <button type="button" className="ed-btn ed-btn--ghost" disabled={logoUp.busy} onClick={async () => { const a = await logoUp.pick(); if (a) set({ logo: a }); }}>
                {logoUp.busy ? t('Subiendo…') : b.logo ? t('Cambiar') : t('Subir logo')}
              </button>
              {b.logo && <button type="button" className="ed-btn ed-btn--ghost" onClick={() => set({ logo: null })}>{t("Quitar")}</button>}
            </div>
            {logoUp.error && <p className="form__error">{logoUp.error}</p>}
            {logoUp.input}
          </div>
          <div className="field">
            <span>{t("Foto de portada")} <em className="ed-muted">{t("· horizontal, del local o de un plato estrella")}</em></span>
            <div className="cover-row">
              <div className="cover-row__img">{b.cover ? <SmartImage src={b.cover.url} alt="Portada" /> : <IconImage size={24} />}</div>
              <div className="cover-row__actions">
                <button type="button" className="ed-btn ed-btn--ghost" disabled={coverUp.busy} onClick={async () => { const a = await coverUp.pick(); if (a) set({ cover: a }); }}>
                  {coverUp.busy ? t('Subiendo…') : b.cover ? t('Cambiar') : t('Subir portada')}
                </button>
                {b.cover && <button type="button" className="ed-btn ed-btn--ghost" onClick={() => set({ cover: null })}>{t("Quitar")}</button>}
              </div>
            </div>
            {coverUp.error && <p className="form__error">{coverUp.error}</p>}
            {coverUp.input}
          </div>
        </div>

        <div className="ed-card">
          <h3 className="ed-card__title">{t("Paleta")}</h3>
          <div className="palettes">
            {PALETTES.map((p) => {
              const tones = b.mode === 'dark' ? p.dark : p.light;
              return (
                <button
                  key={p.id}
                  type="button"
                  className={`palette${b.paletteId === p.id ? ' is-active' : ''}`}
                  aria-pressed={b.paletteId === p.id}
                  onClick={() => set({ paletteId: p.id, primaryColor: p.accent, secondaryColor: p.accent2 })}
                >
                  <span className="palette__swatch" style={{ background: tones.bg }}>
                    <i style={{ background: tones.surface }} />
                    <i style={{ background: p.accent }} />
                    <i style={{ background: p.accent2 }} />
                    <i style={{ background: tones.ink }} />
                  </span>
                  <span className="palette__name">{t(p.name)}</span>
                </button>
              );
            })}
          </div>
          <div className="field">
            <span>{t("Fondo")}</span>
            <div className="segmented" role="radiogroup">
              {(['light', 'dark'] as const).map((m) => (
                <button key={m} type="button" role="radio" aria-checked={b.mode === m} className={b.mode === m ? 'is-active' : ''} onClick={() => set({ mode: m })}>
                  {m === 'light' ? t('Claro') : t('Oscuro')}
                </button>
              ))}
            </div>
          </div>
          <ColorField label="Color principal" value={b.primaryColor} onChange={(v) => set({ primaryColor: v })} />
          <ColorField label="Color secundario" value={b.secondaryColor} onChange={(v) => set({ secondaryColor: v })} />
          <button type="button" className="ed-btn ed-btn--ghost ed-btn--sm" onClick={() => { const p = getPalette(b.paletteId); set({ primaryColor: p.accent, secondaryColor: p.accent2 }); }}>
            {t("Restaurar colores de la paleta")}
          </button>
        </div>

        <div className="ed-card">
          <h3 className="ed-card__title">{t("Tipografía")}</h3>
          <div className="type-styles">
            {TYPE_STYLES.map((s) => (
              <button key={s.id} type="button" className={`type-style theme${b.typeStyle === s.id ? ' is-active' : ''}`} data-type={s.id} aria-pressed={b.typeStyle === s.id} onClick={() => set({ typeStyle: s.id })}>
                <span className="type-style__sample">{t("Aa")}</span>
                <span className="type-style__name">{t(s.name)}</span>
                <span className="type-style__hint">{t(s.hint)}</span>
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
    <label className="field">
      <span>{label}</span>
      <div className="color-row">
        <span className="color-pick" style={{ background: value }}>
          <input type="color" value={value} onChange={(e) => onChange(e.target.value.toUpperCase())} aria-label={label} />
        </span>
        <input className="color-hex" value={value} onChange={(e) => /^#[0-9a-f]{0,6}$/i.test(e.target.value) && onChange(e.target.value.toUpperCase())} maxLength={7} aria-label={`${label} (hex)`} />
      </div>
    </label>
  );
}

import type { Branding, MenuLayout, TypeStyle } from '@/domain/types';
import { useT } from '@/features/editor/i18n';
import { modeOf, themeVars } from '@/theme/theme';
import { FONT_PAIRS } from '@/sites/registry';
import type { SiteTemplateId } from '@/sites/types';
import { MenuPairAsk } from '@/features/pair/PairAsk';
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

const LAYOUTS: { id: MenuLayout; name: string; hint: string }[] = [
  { id: 'classic', name: 'Carta clásica', hint: 'Categorías en orden, cuadrícula o lista · cafés y restaurantes' },
  { id: 'store', name: 'Tienda', hint: 'Buscador, filtros, orden por precio y variantes · locales de venta' },
  { id: 'express', name: 'Delivery', hint: 'El cliente arma el pedido y lo envía a tu WhatsApp · comida rápida' },
];

/** Dibujo esquemático de cada estructura. */
function LayoutSketch({ id }: { id: MenuLayout }) {
  if (id === 'store')
    return (
      <svg viewBox="0 0 60 44" aria-hidden className="layout-sketch">
        <rect x="4" y="4" width="52" height="7" rx="3.5" className="ls-line" />
        <rect x="4" y="14" width="12" height="4" rx="2" className="ls-accent" /><rect x="18" y="14" width="12" height="4" rx="2" className="ls-line" /><rect x="32" y="14" width="12" height="4" rx="2" className="ls-line" />
        {[0, 1, 2, 3].map((i) => <rect key={i} x={4 + i * 13.5} y="22" width="11" height="11" rx="2" className="ls-fill" />)}
        {[0, 1, 2, 3].map((i) => <rect key={i} x={4 + i * 13.5} y="35" width="8" height="2.5" rx="1" className="ls-line" />)}
      </svg>
    );
  if (id === 'express')
    return (
      <svg viewBox="0 0 60 44" aria-hidden className="layout-sketch">
        <rect x="0" y="0" width="60" height="15" className="ls-fill" />
        <rect x="4" y="18" width="14" height="5" rx="2.5" className="ls-accent" /><rect x="20" y="18" width="14" height="5" rx="2.5" className="ls-line" />
        {[0, 1].map((i) => (
          <g key={i}>
            <rect x="4" y={26 + i * 9} width="30" height="3" rx="1.5" className="ls-line" />
            <rect x="44" y={25 + i * 9} width="8" height="7" rx="2" className="ls-fill" />
            <circle cx="54" cy={31 + i * 9} r="2.6" className="ls-accent" />
          </g>
        ))}
      </svg>
    );
  return (
    <svg viewBox="0 0 60 44" aria-hidden className="layout-sketch">
      <rect x="0" y="0" width="60" height="13" className="ls-fill" />
      <rect x="4" y="16" width="10" height="3" rx="1.5" className="ls-accent" /><rect x="16" y="16" width="10" height="3" rx="1.5" className="ls-line" />
      {[0, 1].map((i) => <rect key={i} x={4 + i * 27} y="23" width="25" height="15" rx="3" className="ls-fill" />)}
    </svg>
  );
}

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

      <div className="preview theme" style={themeVars(b)} data-mode={modeOf(b)} data-type={b.typeStyle} aria-label={t("Vista previa")}>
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
        {b.pair ? (
          <div className="ed-card">
            <h3 className="ed-card__title">{t("Menú combinado con tu página")}</h3>
            <p className="ed-muted">{t("Tiene los mismos colores y letras que tu página web, con su propio movimiento. Los productos, fotos y traducciones se editan igual que siempre.")}</p>
            <button
              type="button"
              className="ed-btn ed-btn--ghost ed-btn--sm"
              onClick={() => {
                if (confirm(t('¿Separar el menú de la página? Vas a poder elegir otra estructura y otra paleta. Los productos no cambian.'))) set({ layout: 'classic', pair: undefined, paletteId: 'lino' });
              }}
            >
              {t("Separar de la página y elegir otra estructura")}
            </button>
          </div>
        ) : (
        <div className="ed-card">
          <h3 className="ed-card__title">{t("Estructura del menú")}</h3>
          <p className="ed-muted">{t("Cambia cómo se recorre el menú. Los productos, fotos y traducciones son los mismos.")}</p>
          <div className="layouts">
            {LAYOUTS.map((l) => {
              const on = (b.layout ?? 'classic') === l.id;
              return (
                <button key={l.id} type="button" className={`layout-opt${on ? ' is-active' : ''}`} aria-pressed={on} onClick={() => set({ layout: l.id })}>
                  <LayoutSketch id={l.id} />
                  <span className="layout-opt__name">{t(l.name)}</span>
                  <span className="layout-opt__hint">{t(l.hint)}</span>
                </button>
              );
            })}
          </div>
          {b.layout === 'express' && !draft.info.whatsapp.trim() && (
            <p className="note note--warn">{t("Para recibir pedidos, cargá el número de WhatsApp en la pestaña “Local”.")}</p>
          )}
        </div>
        )}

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

        {b.pair ? <PairColorsCard /> : (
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
        )}

        {!b.pair && (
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
        )}
      </div>
    </section>
  );
}

/** Colores del menú combinado: los mismos cuatro de la página, y sus letras. */
function PairColorsCard() {
  const t = useT();
  const { draft, update, business } = useEditor();
  const b = draft.branding;
  const pair = b.pair!;
  const set = (patch: Partial<Branding>) => update((d) => ({ ...d, branding: { ...d.branding, ...patch } }));
  const setPair = (patch: Partial<NonNullable<Branding['pair']>>) => update((d) => ({ ...d, branding: { ...d.branding, pair: { ...d.branding.pair!, ...patch } } }));
  const fonts = FONT_PAIRS[pair.template as SiteTemplateId] ?? [];
  return (
    <div className="ed-card">
      <h3 className="ed-card__title">{t("Colores (los mismos de tu página)")}</h3>
      <MenuPairAsk
        menu={draft}
        businessId={business.id}
        slug={business.slug}
        t={t}
        revert={(c) => update((d) => ({ ...d, branding: { ...d.branding, primaryColor: c.primary, secondaryColor: c.secondary, pair: { ...d.branding.pair!, bg: c.background, ink: c.text, font: c.font ?? d.branding.pair!.font } } }))}
      />
      <ColorField label={t("Color principal")} value={b.primaryColor} onChange={(v) => set({ primaryColor: v })} />
      <ColorField label={t("Color secundario")} value={b.secondaryColor} onChange={(v) => set({ secondaryColor: v })} />
      <ColorField label={t("Fondo")} value={pair.bg} onChange={(v) => setPair({ bg: v })} />
      <ColorField label={t("Texto")} value={pair.ink} onChange={(v) => setPair({ ink: v })} />
      {fonts.length > 1 && (
        <label className="field">
          <span>{t("Tipografía")}</span>
          <select value={pair.font ?? fonts[0].id} onChange={(e) => setPair({ font: e.target.value })}>
            {fonts.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
          </select>
        </label>
      )}
    </div>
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

/** Partes de las pestañas Local, Acciones y Diseño, y la pantalla de traducciones. */
import { useMemo, useState } from 'react';
import type { DayHours, Locale } from '@/domain/types';
import { LOCALE_META } from '@/i18n';
import { useEdLocale } from '@/features/editor/i18n';
import { Icon } from '../shared/Icon';
import type { SiteContent, SiteDesign } from '../types';
import { SITE_LOCALES, siteDefaultLocale, siteLanguages } from '../types';
import { FONT_PAIRS } from '../registry';
import { activePreset, applyPreset, presetsFor } from '../presets';
import { siteFields, siteTranslation } from '../i18n/fields';
import { dayNames } from '../i18n/strings';
import { ButtonEditor, Card, Choice, Color, ImageField, Items, Select, Text, Toggle, contrast } from './ui';
import { SECTION_NAME } from './sections';
import { useAT } from './i18n';
import { useSiteEditor } from './store';

type Up = (fn: (d: SiteContent) => void) => void;

export function sectionOptions(c: SiteContent) {
  return c.sections.map((s) => ({ id: s.id, label: s.nav || s.title || SECTION_NAME[s.type] }));
}

/* ───────── Identidad (pestaña Local) ───────── */
export function IdentityCards({ c, up }: { c: SiteContent; up: Up }) {
  const t = useAT();
  return (
    <>
      <Card title={t('Presentación')}>
        <Text label={t('Nombre del negocio')} value={c.brand.name} onChange={(v) => up((d) => { d.brand.name = v; })} maxLength={40} hint={t('El nombre no se traduce.')} />
        <Text label={t('Frase corta')} value={c.brand.tagline} onChange={(v) => up((d) => { d.brand.tagline = v; })} maxLength={60} />
        <Text label={t('Descripción general')} value={c.brand.description} onChange={(v) => up((d) => { d.brand.description = v; })} multiline rows={3} hint={t('Aparece en el pie de página y en Google.')} />
      </Card>
      <Card title={t('Logo')} hint={t('Si no subís un logo, se usa el nombre escrito con la tipografía de la plantilla.')}>
        <ImageField label={t('Logo (PNG con fondo transparente recomendado)')} value={c.brand.logo ? { src: c.brand.logo, alt: c.brand.name, storageKey: c.brand.logoKey } : undefined} onChange={(v) => up((d) => { d.brand.logo = v?.src; d.brand.logoKey = v?.storageKey; })} />
      </Card>
    </>
  );
}

/* ───────── Estilos listos (pestaña Diseño) ───────── */
export function PresetsCard({ c, up }: { c: SiteContent; up: Up }) {
  const t = useAT();
  const list = presetsFor(c);
  const active = activePreset(c);
  if (!list.length) return null;
  return (
    <Card title={t('Estilos listos')} hint={t('Colores, letras y formas que combinan, en un toque. Después podés ajustar cualquier color.')}>
      <div className="sa-presets">
        {list.map((p) => (
          <button key={p.id} type="button" className={`sa-preset${active === p.id ? ' is-active' : ''}`} aria-pressed={active === p.id} onClick={() => up((d) => applyPreset(d, p))}>
            <span className="sa-preset__swatch" style={{ background: p.colors.background, color: p.colors.text, fontFamily: FONT_PAIRS[c.template].find((f) => f.id === p.design.font)?.display }}>
              <b>Aa</b>
              <i style={{ background: p.colors.primary }} />
              <i style={{ background: p.colors.secondary }} />
            </span>
            <span className="sa-preset__name">{t(p.name)}</span>
          </button>
        ))}
      </div>
    </Card>
  );
}

/* ───────── Colores (pestaña Diseño) ───────── */
export function ColorsCard({ c, up }: { c: SiteContent; up: Up }) {
  const t = useAT();
  const col = c.brand.colors;
  const low = contrast(col.text ?? '#111111', col.background ?? '#ffffff') < 4.5;
  return (
    <Card title={t('Colores')}>
      <Color label={t('Color principal (botones y detalles)')} value={col.primary} onChange={(v) => up((d) => { d.brand.colors.primary = v; })} />
      <Color label={t('Color secundario')} value={col.secondary} onChange={(v) => up((d) => { d.brand.colors.secondary = v; })} />
      <Color label={t('Fondo')} value={col.background ?? '#ffffff'} onChange={(v) => up((d) => { d.brand.colors.background = v; })} />
      <Color label={t('Texto')} value={col.text ?? '#111111'} onChange={(v) => up((d) => { d.brand.colors.text = v; })} />
      {low && <p className="note note--warn">{t('El texto y el fondo tienen poco contraste: puede costar leer la página.')}</p>}
      <Toggle label={t('Color propio para los botones')} checked={!!col.button} onChange={(v) => up((d) => { d.brand.colors.button = v ? d.brand.colors.primary : undefined; })} />
      {col.button && <Color label={t('Color de los botones')} value={col.button} onChange={(v) => up((d) => { d.brand.colors.button = v; })} />}
    </Card>
  );
}

/* ───────── Diseño ───────── */
const EFFECTS: Record<SiteContent['template'], { key: keyof NonNullable<SiteDesign['effects']>; label: string }[]> = {
  cinematic: [{ key: 'intro', label: 'Cortina de apertura con el nombre' }],
  futurist: [
    { key: 'intro', label: 'Pantalla de arranque con contador' },
    { key: 'cursor', label: 'Cursor propio (en computadoras)' },
    { key: 'marquee', label: 'Cintas en movimiento debajo de la portada' },
  ],
  editorial: [{ key: 'intro', label: 'Animación de entrada (el torno y la tapa de revista)' }, { key: 'tones', label: 'El fondo cambia de color entre capítulos' }],
  showcase: [{ key: 'intro', label: 'Animación de entrada (la vidriera que se enciende)' }, { key: 'marquee', label: 'Cinta en movimiento debajo de la portada' }],
  service: [{ key: 'intro', label: 'Animación de entrada (cortinas de terciopelo)' }, { key: 'marquee', label: 'Cinta en movimiento debajo de la portada' }],
  pizza: [{ key: 'intro', label: 'Animación de entrada (la pizza que se corta)' }, { key: 'marquee', label: 'Cinta en movimiento debajo de la portada' }],
  bakery: [{ key: 'intro', label: 'Animación de entrada (la caja que se abre)' }, { key: 'marquee', label: 'Cinta en movimiento debajo de la portada' }],
};

export function DesignPanel({ c, up }: { c: SiteContent; up: Up }) {
  const t = useAT();
  const d = c.design ?? {};
  const setD = (p: Partial<SiteDesign>) => up((x) => { x.design = { ...(x.design ?? {}), ...p }; });
  const pairs = FONT_PAIRS[c.template];
  return (
    <>
      <Card title={t('Tipografía')} hint={t('Combinaciones pensadas para esta plantilla. En hebreo, árabe y ruso se usan tipografías con las letras de cada idioma.')}>
        <Choice
          label={t('Combinación')}
          value={d.font ?? pairs[0].id}
          onChange={(v) => setD({ font: v })}
          options={pairs.map((p) => ({ value: p.id, label: p.name, preview: <b style={{ fontFamily: p.display }} className="sa-fontprev">Aa</b> }))}
        />
        <Choice label={t('Tamaño de los textos')} value={d.scale ?? 'm'} onChange={(v) => setD({ scale: v })} options={[{ value: 's', label: t('Chico') }, { value: 'm', label: t('Normal') }, { value: 'l', label: t('Grande') }]} />
      </Card>
      <Card title={t('Formas')}>
        <Choice label={t('Botones')} value={d.buttons ?? (c.template === 'service' ? 'square' : 'pill')} onChange={(v) => setD({ buttons: v })} options={[
          { value: 'pill', label: t('Redondos'), preview: <i className="sa-shape" style={{ borderRadius: 99 }} /> },
          { value: 'rounded', label: t('Suaves'), preview: <i className="sa-shape" style={{ borderRadius: 6 }} /> },
          { value: 'square', label: t('Rectos'), preview: <i className="sa-shape" style={{ borderRadius: 0 }} /> },
        ]} />
        <Choice label={t('Bordes de fotos y tarjetas')} value={d.radius ?? (c.template === 'futurist' || c.template === 'showcase' ? 'round' : 'square')} onChange={(v) => setD({ radius: v })} options={[
          { value: 'square', label: t('Rectos') }, { value: 'soft', label: t('Suaves') }, { value: 'round', label: t('Redondeados') },
        ]} />
        <Choice label={t('Espacio entre secciones')} value={d.spacing ?? 'normal'} onChange={(v) => setD({ spacing: v })} options={[
          { value: 'compact', label: t('Compacto') }, { value: 'normal', label: t('Normal') }, { value: 'airy', label: t('Amplio') },
        ]} />
      </Card>
      <Card title={t('Animaciones y efectos')}>
        <Toggle label={t('Animaciones activadas')} checked={d.motion !== 'off'} onChange={(v) => setD({ motion: v ? 'full' : 'off' })} hint={t('Si las apagás, la página se muestra sin movimiento. Los visitantes que piden “reducir movimiento” en su teléfono ya la ven así.')} />
        {d.motion !== 'off' && EFFECTS[c.template].map((e) => (
          <Toggle key={e.key} label={t(e.label)} checked={d.effects?.[e.key] !== false} onChange={(v) => setD({ effects: { ...(d.effects ?? {}), [e.key]: v } })} />
        ))}
      </Card>
    </>
  );
}

/* ───────── Acciones: botón del encabezado, menú y catálogo ───────── */
export function ActionsCards({ c, up, slug }: { c: SiteContent; up: Up; slug: string }) {
  const t = useAT();
  const h = c.header ?? {};
  return (
    <>
      <Card title={t('Encabezado')}>
        <ButtonEditor label={t('Botón del encabezado')} value={h.cta} onChange={(v) => up((d) => { d.header = { ...(d.header ?? {}), cta: v }; })} sections={sectionOptions(c)} />
        <Toggle label={t('Mostrar el menú de la página')} checked={h.showNav !== false} onChange={(v) => up((d) => { d.header = { ...(d.header ?? {}), showNav: v }; })} />
        <Toggle label={t('Mostrar el selector de idioma')} checked={h.showLanguages !== false} onChange={(v) => up((d) => { d.header = { ...(d.header ?? {}), showLanguages: v }; })} />
      </Card>
      <CatalogPanel c={c} up={up} slug={slug} />
    </>
  );
}

/* ───────── Contacto, redes y horarios ───────── */
export function ContactPanel({ c, up }: { c: SiteContent; up: Up }) {
  const t = useAT();
  const k = c.contact;
  const set = (p: Partial<SiteContent['contact']>) => up((d) => { d.contact = { ...d.contact, ...p }; });
  const waOk = k.whatsapp.replace(/\D/g, '').length >= 9;
  return (
    <>
      <Card title={t('WhatsApp y teléfono')} hint={t('Todos los botones de WhatsApp de la página usan este número y se actualizan solos.')}>
        <Text label={t('WhatsApp (con código de país)')} value={k.whatsapp} onChange={(v) => set({ whatsapp: v })} type="tel" dir="ltr" placeholder="+972 50 000 0000" />
        {!waOk && <p className="form__error">{t('Sin un número de WhatsApp válido, los botones de WhatsApp no se muestran.')}</p>}
        <Text label={t('Primera línea del mensaje de WhatsApp')} value={k.whatsappMessage} onChange={(v) => set({ whatsappMessage: v })} hint={t('Se traduce al idioma del visitante.')} />
        <Text label={t('Teléfono')} value={k.phone} onChange={(v) => set({ phone: v })} type="tel" dir="ltr" />
        <Text label={t('Email')} value={k.email} onChange={(v) => set({ email: v })} type="email" dir="ltr" />
      </Card>
      <Card title={t('Redes sociales')}>
        <Text label="Instagram" value={k.instagram} onChange={(v) => set({ instagram: v.replace(/^@/, '') })} dir="ltr" placeholder={t('usuario (sin @)')} />
        <Text label="Facebook" value={k.facebook} onChange={(v) => set({ facebook: v })} dir="ltr" placeholder={t('usuario o página')} />
        <Text label="TikTok" value={k.tiktok} onChange={(v) => set({ tiktok: v.replace(/^@/, '') })} dir="ltr" placeholder={t('usuario (sin @)')} />
        <span className="sa-sub">{t('Otras redes')}</span>
        <Items
          items={k.others ?? []}
          onChange={(v) => set({ others: v })}
          title={(o) => o.name}
          create={() => ({ id: '', name: 'YouTube', url: 'https://' })}
          addLabel={t('Agregar red')}
          max={6}
          render={(o, u) => (
            <>
              <Text label={t('Nombre')} value={o.name} onChange={(v) => u({ name: v })} />
              <Text label={t('Enlace')} value={o.url} onChange={(v) => u({ url: v })} dir="ltr" />
            </>
          )}
        />
      </Card>
      <Card title={t('Dirección y mapa')}>
        <Text label={t('Dirección')} value={k.address} onChange={(v) => set({ address: v })} />
        <Text label={t('Ciudad')} value={k.city} onChange={(v) => set({ city: v })} />
        <Text label={t('Ubicación en Google Maps (opcional)')} value={k.mapQuery} onChange={(v) => set({ mapQuery: v })} dir="ltr" hint={t('Pegá el enlace de Google Maps o escribí cómo buscar el lugar. Si lo dejás vacío se usa la dirección.')} />
      </Card>
      <Card title={t('Reseñas de Google')}>
        <Text label={t('Enlace de reseñas de Google')} value={k.reviewsUrl} onChange={(v) => set({ reviewsUrl: v })} dir="ltr" placeholder="https://g.page/r/…/review" hint={t('Sin enlace, el botón “Dejanos tu reseña” no aparece.')} />
        <div className="sa-grid2">
          <label className="field"><span>{t('Puntaje (opcional)')}</span><input type="number" step="0.1" min="1" max="5" dir="ltr" value={k.rating ?? ''} onChange={(e) => set({ rating: e.target.value ? Math.min(5, Math.max(1, Number(e.target.value))) : undefined })} /></label>
          <label className="field"><span>{t('Cantidad de reseñas')}</span><input type="number" min="0" dir="ltr" value={k.reviewCount ?? ''} onChange={(e) => set({ reviewCount: e.target.value ? Math.max(0, Number(e.target.value)) : undefined })} /></label>
        </div>
      </Card>
      <HoursCard c={c} up={up} />
    </>
  );
}

function HoursCard({ c, up }: { c: SiteContent; up: Up }) {
  const t = useAT();
  const { locale } = useEdLocale();
  const names = dayNames(locale);
  const setDay = (i: number, v: DayHours) => up((d) => { const h = [...d.hours]; h[i] = v; d.hours = h; });
  return (
    <Card title={t('Horarios de atención')} hint={t('Se muestran con el aviso “Abierto ahora / Cerrado” y los nombres de los días en el idioma del visitante.')}>
      <div className="sa-hours">
        {names.map((n, i) => {
          const h = c.hours[i] ?? null;
          return (
            <div key={i} className={`sa-hours__row${h ? '' : ' is-closed'}`}>
              <label className="switch">
                <input type="checkbox" checked={!!h} onChange={(e) => setDay(i, e.target.checked ? { open: '09:00', close: '18:00' } : null)} />
                <span className="switch__label">{n.charAt(0).toUpperCase() + n.slice(1)}</span>
              </label>
              {h ? (
                <span className="sa-hours__times" dir="ltr">
                  <input type="time" value={h.open} onChange={(e) => setDay(i, { ...h, open: e.target.value })} aria-label={t('Abre')} />
                  <span>–</span>
                  <input type="time" value={h.close} onChange={(e) => setDay(i, { ...h, close: e.target.value })} aria-label={t('Cierra')} />
                </span>
              ) : <em className="ed-muted">{t('Cerrado')}</em>}
            </div>
          );
        })}
      </div>
    </Card>
  );
}

/* ───────── Pie de página ───────── */
export function FooterPanel({ c, up }: { c: SiteContent; up: Up }) {
  const t = useAT();
  const f = c.footer ?? {};
  return (
    <>
      <Card title={t('Pie de página')} hint={t('El nombre, la descripción, el contacto y las redes se toman de esta misma pestaña.')}>
        <Text label={t('Texto adicional')} value={f.text} onChange={(v) => up((d) => { d.footer = { ...(d.footer ?? {}), text: v }; })} multiline rows={2} />
        <Toggle label={t('Mostrar el horario de hoy')} checked={f.showHours !== false} onChange={(v) => up((d) => { d.footer = { ...(d.footer ?? {}), showHours: v }; })} />
      </Card>
      <Card title={t('Enlaces del pie')}>
        <Items
          items={f.links ?? []}
          onChange={(v) => up((d) => { d.footer = { ...(d.footer ?? {}), links: v }; })}
          title={(l) => l.label}
          create={() => ({ id: '', label: 'Nuevo enlace', url: 'https://' })}
          addLabel={t('Agregar enlace')}
          max={8}
          render={(l, u) => (
            <>
              <Text label={t('Texto')} value={l.label} onChange={(v) => u({ label: v })} />
              <Text label={t('Enlace')} value={l.url} onChange={(v) => u({ url: v })} dir="ltr" />
            </>
          )}
        />
      </Card>
    </>
  );
}

/* ───────── Catálogo ───────── */
export function CatalogPanel({ c, up, slug }: { c: SiteContent; up: Up; slug: string }) {
  const t = useAT();
  const k = c.catalog;
  const set = (p: Partial<SiteContent['catalog']>) => up((d) => { d.catalog = { ...d.catalog, ...p }; });
  const [mode, setMode] = useState<'own' | 'other' | 'url'>(k.url ? 'url' : k.menuSlug && k.menuSlug !== slug ? 'other' : 'own');
  return (
    <Card title={t('Botón de catálogo / menú digital')} hint={t('Lleva al menú o catálogo digital del negocio. Si está desactivado, no aparece en la página.')}>
      <Toggle label={t('Mostrar el botón de catálogo')} checked={k.enabled} onChange={(v) => set({ enabled: v, menuSlug: k.menuSlug || (k.url ? undefined : slug) })} />
      {k.enabled && (
        <>
          <Text label={t('Texto del botón')} value={k.label} onChange={(v) => set({ label: v })} placeholder={t('Ver catálogo')} maxLength={30} />
          <Choice
            label={t('Destino')}
            value={mode}
            onChange={(v) => { setMode(v); set(v === 'own' ? { menuSlug: slug, url: undefined } : v === 'other' ? { menuSlug: k.menuSlug && k.menuSlug !== slug ? k.menuSlug : '', url: undefined } : { url: k.url || 'https://', menuSlug: undefined }); }}
            options={[
              { value: 'own', label: t('El menú de este negocio') },
              { value: 'other', label: t('Otro menú de la plataforma') },
              { value: 'url', label: t('Otra dirección web') },
            ]}
          />
          {mode === 'own' && <p className="ed-muted">/m/{slug}</p>}
          {mode === 'other' && <Text label={t('Dirección del menú (lo que va después de /m/)')} value={k.menuSlug} onChange={(v) => set({ menuSlug: v.replace(/[^a-z0-9-]/gi, '').toLowerCase() })} dir="ltr" placeholder="cafe-luna" />}
          {mode === 'url' && <Text label={t('Dirección web')} value={k.url} onChange={(v) => set({ url: v })} dir="ltr" />}
          <p className="ed-muted">{t('Aparece en la página, en el menú y en el pie.')}</p>
        </>
      )}
    </Card>
  );
}

/* ───────── Idiomas (pestaña Local, igual que en los menús) ───────── */
export function LanguagesCard({ c, up, onReview }: { c: SiteContent; up: Up; onReview: () => void }) {
  const t = useAT();
  const st = useSiteEditor();
  const langs = siteLanguages(c);
  const toggle = (l: Locale) => up((d) => {
    const cur = siteLanguages(d).enabled;
    const next = cur.includes(l) ? cur.filter((x) => x !== l) : SITE_LOCALES.filter((x) => cur.includes(x) || x === l);
    if (!next.length) return;
    d.languages = { enabled: next, primary: next.includes(langs.primary) ? langs.primary : next[0] };
  });
  return (
    <Card title={t('Idiomas de la página')} hint={t('Elegí en qué idiomas se puede ver tu página. Todo se traduce automáticamente al publicar.')}>
      <div className="lang-grid">
        {SITE_LOCALES.map((l) => (
          <button key={l} type="button" className={`lang-chip${langs.enabled.includes(l) ? ' is-on' : ''}`} aria-pressed={langs.enabled.includes(l)} onClick={() => toggle(l)}>
            {LOCALE_META[l].native}{LOCALE_META[l].dir === 'rtl' && <small>RTL</small>}
          </button>
        ))}
      </div>
      <Select label={t('Idioma principal del negocio')} value={langs.primary} options={langs.enabled.map((l) => ({ value: l, label: LOCALE_META[l].native }))} onChange={(v) => up((d) => { d.languages = { enabled: langs.enabled, primary: v as Locale }; })} />
      <p className="ed-muted">{t('Es el idioma en el que escribís normalmente. Igual podés escribir cada texto en el idioma que quieras: se detecta solo.')}</p>
      <p className="ed-muted">{t('Los visitantes ven la página en {lang} al entrar; cada uno puede cambiarlo con el selector.', { lang: LOCALE_META[siteDefaultLocale(langs.enabled)].native })}</p>
      <button type="button" className="ed-btn ed-btn--ghost" onClick={onReview}>
        {t('Revisar y corregir traducciones')}{st.pending > 0 ? ` · ${t('{n} pendientes', { n: st.pending })}` : ''}
      </button>
    </Card>
  );
}

export function TranslationsCards({ c, up }: { c: SiteContent; up: Up }) {
  const t = useAT();
  const st = useSiteEditor();
  const langs = siteLanguages(c);
  const [tab, setTab] = useState<Locale>(langs.enabled.find((l) => l !== langs.primary) ?? 'he');
  const [q, setQ] = useState('');
  const fields = useMemo(() => siteFields(structuredClone(c)), [c]);
  const shown = fields.filter((f) => !q.trim() || f.source.toLowerCase().includes(q.toLowerCase()));
  return (
    <>
      <Card title={t('Traducción automática')}>
        <p className={`sa-trstatus${st.pending ? '' : ' is-ok'}`}>
          {st.translating ? <><i className="spinner" /> {t('Traduciendo…')}</> : st.pending ? t('{n} textos esperando traducción', { n: st.pending }) : <><Icon n="check" size={16} /> {t('Todo traducido')}</>}
        </p>
        {st.translateError && <p className="form__error">{t('No se pudo traducir ahora. Se vuelve a intentar al publicar.')}</p>}
        <button type="button" className="ed-btn ed-btn--ghost" onClick={() => st.translateNow()} disabled={st.translating || !st.pending}>{t('Traducir ahora')}</button>
      </Card>
      <Card title={t('Revisar y corregir traducciones')} hint={t('Si corregís una traducción a mano, queda fija: no se vuelve a generar sola salvo que toques “Volver a automática”.')}>
        <div className="segmented sa-trtabs" role="tablist">
          {langs.enabled.map((l) => (
            <button key={l} type="button" role="tab" aria-selected={tab === l} className={tab === l ? 'is-active' : ''} onClick={() => setTab(l)}>{LOCALE_META[l].native}</button>
          ))}
        </div>
        <input className="sa-search" placeholder={t('Buscar texto…')} value={q} onChange={(e) => setQ(e.target.value)} />
        <ul className="sa-trlist">
          {shown.slice(0, 120).map((f) => {
            const manual = c.manual?.[f.id]?.[tab];
            const value = siteTranslation(c, f, tab) ?? '';
            const isSource = !value && !manual;
            return (
              <li key={f.id} className={manual ? 'is-manual' : ''}>
                <p className="sa-trlist__src" dir="auto">{f.source}</p>
                <textarea
                  dir={LOCALE_META[tab].dir}
                  lang={tab}
                  rows={Math.min(4, Math.ceil(f.source.length / 60) + 1)}
                  value={value}
                  placeholder={isSource ? t('(todavía sin traducción)') : ''}
                  onChange={(e) => up((d) => { d.manual = { ...(d.manual ?? {}), [f.id]: { ...(d.manual?.[f.id] ?? {}), [tab]: e.target.value } }; })}
                />
                <div className="sa-trlist__meta">
                  {manual ? <em className="sa-badge">{t('Corregida a mano')}</em> : value ? <em className="sa-badge sa-badge--auto">{t('Automática')}</em> : <em className="sa-badge sa-badge--off">{t('Pendiente')}</em>}
                  {manual !== undefined && (
                    <button type="button" className="link-btn" onClick={() => up((d) => { if (d.manual?.[f.id]) { const m = { ...d.manual[f.id] }; delete m[tab]; d.manual = { ...d.manual, [f.id]: m }; } })}>
                      <Icon n="undo" size={13} /> {t('Volver a automática')}
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
        {shown.length > 120 && <p className="ed-muted">{t('Mostrando 120 de {n}. Usá el buscador.', { n: shown.length })}</p>}
      </Card>
    </>
  );
}

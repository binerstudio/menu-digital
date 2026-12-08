import type { BusinessInfo, DayHours, Locale } from '@/domain/types';
import { LOCALES, displayDefault, menuLanguages } from '@/domain/types';
import { LOCALE_META } from '@/i18n';
import { useT } from '@/features/editor/i18n';
import { useEditor } from '../useEditorStore';
import { mapEmbedUrl } from '@/features/menu/LocationReviews';

const DAYS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];

/** Datos del local que se muestran en el menú: frase, aviso, contacto y horarios. */
export function InfoPanel() {
  const t = useT();
  const { draft, update, business } = useEditor();
  const langs = menuLanguages(draft, business);
  const setLangs = (enabled: Locale[], primary: Locale) => update((d) => ({ ...d, languages: { enabled, primary } }));
  const toggleLang = (l: Locale) => {
    const on = langs.enabled.includes(l);
    if (on && langs.enabled.length === 1) return; // al menos un idioma
    const enabled = on ? langs.enabled.filter((x) => x !== l) : LOCALES.filter((x) => x === l || langs.enabled.includes(x));
    setLangs(enabled, langs.primary);
  };
  const info = draft.info;
  const set = (patch: Partial<BusinessInfo>) => update((d) => ({ ...d, info: { ...d.info, ...patch } }));
  const setDay = (i: number, h: DayHours) => set({ hours: info.hours.map((x, j) => (j === i ? h : x)) });

  return (
    <section className="ed-panel">
      <div className="ed-panel__head">
        <div>
          <h2>{t("Información del local")}</h2>
          <p className="ed-muted">{t("Lo que completes aparece en el menú. Lo que dejes vacío no se muestra.")}</p>
        </div>
      </div>

      <div className="form">
        <div className="ed-card">
          <h3 className="ed-card__title">{t("Presentación")}</h3>
          <label className="field">
            <span>{t("Frase corta")}</span>
            <input dir="auto" maxLength={90} value={info.tagline} onChange={(e) => set({ tagline: e.target.value })} placeholder={t("Ej. Café de especialidad y brunch todo el día")} />
          </label>
          <label className="field">
            <span>{t("Aviso destacado")} <em className="ed-muted">{t("· promociones, novedades, horarios especiales")}</em></span>
            <input dir="auto" maxLength={120} value={info.announcement} onChange={(e) => set({ announcement: e.target.value })} placeholder={t("Ej. Happy hour de 17 a 19 hs")} />
          </label>
        </div>

        <div className="ed-card">
          <h3 className="ed-card__title">{t("Idiomas del menú")}</h3>
          <p className="ed-muted">{t("Elegí en qué idiomas se puede ver tu menú. Todo se traduce automáticamente al publicar.")}</p>
          <div className="lang-grid">
            {LOCALES.map((l) => (
              <label key={l} className={`lang-chip${langs.enabled.includes(l) ? ' is-on' : ''}`}>
                <input type="checkbox" checked={langs.enabled.includes(l)} onChange={() => toggleLang(l)} />
                <span lang={l} dir={LOCALE_META[l].dir}>{LOCALE_META[l].native}</span>
                {LOCALE_META[l].dir === 'rtl' && <em>RTL</em>}
              </label>
            ))}
          </div>
          <label className="field">
            <span>{t("Idioma principal del negocio")}</span>
            <select value={langs.primary} onChange={(e) => setLangs(langs.enabled, e.target.value as Locale)}>
              {LOCALES.map((l) => (
                <option key={l} value={l}>{LOCALE_META[l].native}</option>
              ))}
            </select>
          </label>
          <p className="ed-muted">{t("Es el idioma en el que escribís normalmente. Igual podés escribir cada producto en el idioma que quieras: se detecta solo.")}</p>
          <p className="ed-muted">{t("Los visitantes nuevos ven el menú en {lang}; cada uno puede cambiarlo con el selector.", { lang: LOCALE_META[displayDefault(langs.enabled)].native })}</p>
        </div>

        <div className="ed-card">
          <h3 className="ed-card__title">{t("Contacto")}</h3>
          <label className="field">
            <span>{t("WhatsApp")}</span>
            <input type="tel" inputMode="tel" value={info.whatsapp} onChange={(e) => set({ whatsapp: e.target.value })} placeholder="050-000-0000" />
          </label>
          <label className="field">
            <span>{t("Teléfono")}</span>
            <input type="tel" inputMode="tel" value={info.phone} onChange={(e) => set({ phone: e.target.value })} placeholder="03-000-0000" />
          </label>
          <label className="field">
            <span>{t("Instagram")}</span>
            <div className="input-affix"><span>@</span><input value={info.instagram} onChange={(e) => set({ instagram: e.target.value.replace(/^@/, '') })} placeholder={t("minegocio")} /></div>
          </label>
        </div>

        <div className="ed-card">
          <h3 className="ed-card__title">{t("Ubicación y mapa")}</h3>
          <label className="field">
            <span>{t("Dirección")}</span>
            <input dir="auto" value={info.address} onChange={(e) => set({ address: e.target.value })} placeholder={t("Calle 123, Ciudad")} />
          </label>
          <p className="ed-muted">{t("El mapa del menú se ubica con esta dirección. Escribila completa, con número y ciudad.")}</p>
          {info.address.trim() && (
            <div className="ed-map">
              <iframe key={info.address} src={mapEmbedUrl(info.address, 'es')} title={t("Vista previa del mapa")} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
            </div>
          )}
          <label className="field">
            <span>{t("Enlace de Google Maps o Waze")} <em className="ed-muted">{t("· opcional")}</em></span>
            <input type="url" value={info.mapsUrl} onChange={(e) => set({ mapsUrl: e.target.value })} placeholder={t("https://maps.app.goo.gl/…")} />
          </label>
          <p className="ed-muted">{t("Si lo completás, al tocar el mapa se abre este enlace (por ejemplo, la ficha de tu negocio en Google).")}</p>
        </div>

        <div className="ed-card">
          <h3 className="ed-card__title">{t("Reseñas de Google")}</h3>
          <label className="field">
            <span>{t("Enlace de reseñas de Google")}</span>
            <input type="url" inputMode="url" value={info.reviewsUrl} onChange={(e) => set({ reviewsUrl: e.target.value.trim() })} placeholder="https://g.page/r/…/review" />
          </label>
          {info.reviewsUrl && !/^https?:\/\//i.test(info.reviewsUrl) && (
            <p className="form__error">{t("El enlace tiene que empezar con https://")}</p>
          )}
          <p className="ed-muted">{t("Dónde encontrarlo: en Google, buscá tu negocio → “Pedir reseñas” (o en tu Perfil de Empresa → “Compartir formulario de reseñas”) → copiar enlace. Si lo dejás vacío, la sección no se muestra.")}</p>
          {/^https?:\/\//i.test(info.reviewsUrl) && (
            <a className="ed-btn ed-btn--ghost ed-btn--sm" href={info.reviewsUrl} target="_blank" rel="noopener noreferrer">{t("Probar enlace")}</a>
          )}
        </div>

        <div className="ed-card">
          <h3 className="ed-card__title">{t("Horarios")}</h3>
          <p className="ed-muted">{t("Con los horarios, el menú muestra “Abierto ahora” o “Cerrado”. Si cierra después de medianoche, poné por ejemplo 20:00 a 02:00.")}</p>
          <ul className="hours-ed">
            {DAYS.map((name, i) => {
              const h = info.hours[i];
              return (
                <li key={name}>
                  <label className="switch">
                    <input type="checkbox" checked={!!h} onChange={(e) => setDay(i, e.target.checked ? { open: '09:00', close: '18:00' } : null)} />
                  </label>
                  <span className="hours-ed__day">{t(name)}</span>
                  {h ? (
                    <span className="hours-ed__times">
                      <input type="time" value={h.open} onChange={(e) => setDay(i, { ...h, open: e.target.value })} aria-label={`${t(name)} ${t('abre')}`} />
                      <span>–</span>
                      <input type="time" value={h.close} onChange={(e) => setDay(i, { ...h, close: e.target.value })} aria-label={`${t(name)} ${t('cierra')}`} />
                    </span>
                  ) : (
                    <span className="ed-muted">{t("Cerrado")}</span>
                  )}
                </li>
              );
            })}
          </ul>
          <button type="button" className="ed-btn ed-btn--ghost ed-btn--sm" onClick={() => {
            const first = info.hours.find(Boolean);
            if (first) set({ hours: info.hours.map((h) => (h ? { ...first } : h)) });
          }}>
            {t("Copiar el primer horario a todos los días abiertos")}
          </button>
        </div>
      </div>
    </section>
  );
}

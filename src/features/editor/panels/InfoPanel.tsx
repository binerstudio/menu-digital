import type { BusinessInfo, DayHours } from '@/domain/types';
import { useT } from '@/features/editor/i18n';
import { useEditor } from '../useEditorStore';

const DAYS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];

/** Datos del local que se muestran en el menú: frase, aviso, contacto y horarios. */
export function InfoPanel() {
  const t = useT();
  const { draft, update } = useEditor();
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
          <label className="field">
            <span>{t("Dirección")}</span>
            <input dir="auto" value={info.address} onChange={(e) => set({ address: e.target.value })} placeholder={t("Calle 123, Ciudad")} />
          </label>
          <label className="field">
            <span>{t("Enlace de Google Maps o Waze")} <em className="ed-muted">{t("· opcional")}</em></span>
            <input type="url" value={info.mapsUrl} onChange={(e) => set({ mapsUrl: e.target.value })} placeholder={t("https://maps.app.goo.gl/…")} />
          </label>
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

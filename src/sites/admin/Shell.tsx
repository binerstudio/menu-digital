/**
 * Panel de la página web: barra superior (estado, ver página, descartar, publicar),
 * índice de lo que se puede editar (generales + cada sección), el formulario y la
 * vista previa en vivo de la página real con el borrador.
 */
import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import type { Locale, Session } from '@/domain/types';
import { LOCALE_META } from '@/i18n';
import { EdLangSwitch, useEdLocale } from '@/features/editor/i18n';
import { ConfirmDialog } from '@/features/editor/ConfirmDialog';
import { services } from '@/services';
import { Icon } from '../shared/Icon';
import { SITE_TEMPLATES, siteLanguages, siteDefaultLocale, type SiteSection, type SiteSectionType } from '../types';
import { useSiteEditor } from './store';
import { useAT } from './i18n';
import { BrandPanel, CatalogPanel, ContactPanel, DesignPanel, FooterPanel, HeaderPanel, LanguagesPanel, sectionOptions } from './panels';
import { SECTION_HELP, SECTION_ICON, SECTION_NAME, SectionEditor, newSection } from './sections';
import { Toggle, Text } from './ui';

type IconName = Parameters<typeof Icon>[0]['n'];
const GENERAL: { id: string; label: string; icon: IconName; help: string }[] = [
  { id: 'brand', label: 'Identidad y colores', icon: 'sparkle', help: 'Nombre, logo, descripción y colores de tu marca.' },
  { id: 'design', label: 'Diseño', icon: 'palette', help: 'Tipografía, formas, espacios y animaciones, dentro de lo que permite la plantilla.' },
  { id: 'header', label: 'Encabezado y menú', icon: 'layout', help: 'Botón superior, enlaces del menú y orden de las secciones.' },
  { id: 'contact', label: 'Contacto y horarios', icon: 'phone', help: 'WhatsApp, teléfono, redes, dirección, mapa, reseñas y horarios.' },
  { id: 'footer', label: 'Pie de página', icon: 'footer', help: 'Texto y enlaces del final de la página.' },
  { id: 'catalog', label: 'Catálogo', icon: 'grid', help: 'Botón que lleva a tu menú o catálogo digital.' },
  { id: 'languages', label: 'Idiomas y traducciones', icon: 'globe', help: 'Idiomas activos, traducción automática y correcciones.' },
];
const ADDABLE: SiteSectionType[] = ['about', 'services', 'features', 'process', 'gallery', 'team', 'testimonials', 'faq', 'stats', 'pricing', 'reviews', 'location', 'contact'];

export function SiteEditorShell({ session }: { session: Session }) {
  const t = useAT();
  const st = useSiteEditor();
  const c = st.draft;
  const [panel, setPanel] = useState('brand');
  const [mobilePreview, setMobilePreview] = useState(false);
  const [confirm, setConfirm] = useState<null | 'discard' | { del: SiteSection }>(null);
  const mainRef = useRef<HTMLElement>(null);
  const previewRef = useRef<PreviewHandle>(null);
  const go = (p: string) => {
    setPanel(p);
    mainRef.current?.scrollTo({ top: 0 });
    window.scrollTo({ top: 0 });
    if (p.startsWith('sec:')) previewRef.current?.scrollTo(p.slice(4));
  };
  const up = st.update;
  const sec = panel.startsWith('sec:') ? c.sections.find((s) => s.id === panel.slice(4)) : undefined;
  const gen = GENERAL.find((g) => g.id === panel);

  // Avisar si se intenta cerrar con cambios guardándose.
  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (st.saveState === 'saving' || st.translating || st.publishing) e.preventDefault();
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [st.saveState, st.translating, st.publishing]);

  const status =
    st.saveState === 'error' ? { cls: 'is-err', text: t('No se pudo guardar') }
    : st.saveState === 'saving' ? { cls: 'is-busy', text: t('Guardando borrador…') }
    : st.justPublished ? { cls: 'is-ok', text: t('¡Publicado! Ya se ve en la página.') }
    : st.dirty ? { cls: 'is-warn', text: t('Cambios sin publicar') }
    : { cls: 'is-ok', text: t('Todo publicado') };

  return (
    <div className={`ed sa sa--${c.template}`}>
      <header className="sa-top">
        <div className="sa-top__brand">
          <span className="sa-top__kicker">{t('Panel')} · {t(SITE_TEMPLATES[c.template].name)}</span>
          <strong>{c.brand.name}</strong>
        </div>
        <p className={`sa-status ${status.cls}`} role="status" aria-live="polite"><i />{status.text}{st.translating && <span className="sa-status__tr"> · {t('traduciendo…')}</span>}</p>
        <div className="sa-top__actions">
          <a className="ed-btn ed-btn--ghost ed-btn--sm" href={`/w/${st.record.slug}`} target="_blank" rel="noopener noreferrer"><Icon n="external" size={15} /> <span className="sa-hide-sm">{t('Ver página')}</span></a>
          {st.dirty && st.published && (
            <button type="button" className="ed-btn ed-btn--ghost ed-btn--sm" onClick={() => setConfirm('discard')}><Icon n="undo" size={15} /> <span className="sa-hide-sm">{t('Descartar cambios')}</span></button>
          )}
          <button type="button" className="ed-btn ed-btn--primary ed-btn--sm sa-publish" onClick={() => st.publish()} disabled={st.publishing || (!st.dirty && !st.pending)}>
            {st.publishing ? <><i className="spinner" /> {t('Publicando…')}</> : <><Icon n="check" size={15} /> {t('Publicar')}</>}
          </button>
          <EdLangSwitch />
          <button type="button" className="ed-icon-btn" onClick={() => services.auth.signOut()} title={t('Cerrar sesión')} aria-label={t('Cerrar sesión')}><Icon n="logout" size={17} /></button>
        </div>
      </header>
      {(st.publishError || st.saveError || !st.inDatabase) && (
        <div className="sa-alerts">
          {!st.inDatabase && <p className="note note--warn">{t('Esta página todavía no está creada en la base de datos, así que los cambios no se pueden guardar. RosenStudio tiene que crearla con supabase/sites.sql.')}</p>}
          {st.saveError && <p className="note note--warn">{t('No se pudo guardar el borrador. Revisá tu conexión; los cambios siguen en esta pantalla.')} <small>({st.saveError})</small></p>}
          {st.publishError && <p className="note note--warn">{t('No se pudo publicar.')} <small>({st.publishError})</small></p>}
        </div>
      )}
      <div className="sa-layout">
        <nav className="sa-nav" aria-label={t('Qué querés editar')}>
          <p className="sa-nav__h">{t('General')}</p>
          {GENERAL.map((g) => (
            <button key={g.id} type="button" className={panel === g.id ? 'is-on' : ''} onClick={() => go(g.id)} aria-current={panel === g.id}>
              <Icon n={g.icon} size={17} /><span>{t(g.label)}</span>
              {g.id === 'languages' && st.pending > 0 && <em className="sa-count">{st.pending}</em>}
            </button>
          ))}
          <p className="sa-nav__h">{t('Secciones de la página')}</p>
          {c.sections.map((s) => (
            <button key={s.id} type="button" className={`${panel === `sec:${s.id}` ? 'is-on' : ''}${s.visible === false ? ' is-hidden' : ''}`} onClick={() => go(`sec:${s.id}`)} aria-current={panel === `sec:${s.id}`}>
              <Icon n={SECTION_ICON[s.type]} size={17} />
              <span dir="auto">{s.nav || s.title || t(SECTION_NAME[s.type])}</span>
              <i className="sa-dot" title={s.visible === false ? t('Oculta') : t('Visible')} />
            </button>
          ))}
          <button type="button" className={`sa-nav__add${panel === 'add' ? ' is-on' : ''}`} onClick={() => go('add')}><Icon n="plus" size={17} /><span>{t('Agregar sección')}</span></button>
        </nav>

        <main ref={mainRef} className="sa-main">
          {gen && <PanelHead icon={gen.icon} title={t(gen.label)} help={t(gen.help)} />}
          {panel === 'brand' && <BrandPanel c={c} up={up} />}
          {panel === 'design' && <DesignPanel c={c} up={up} />}
          {panel === 'header' && <HeaderPanel c={c} up={up} />}
          {panel === 'contact' && <ContactPanel c={c} up={up} />}
          {panel === 'footer' && <FooterPanel c={c} up={up} go={go} />}
          {panel === 'catalog' && <CatalogPanel c={c} up={up} slug={st.record.slug} />}
          {panel === 'languages' && <LanguagesPanel c={c} up={up} />}
          {sec && (
            <>
              <PanelHead icon={SECTION_ICON[sec.type]} title={sec.title || t(SECTION_NAME[sec.type])} help={t(SECTION_HELP[sec.type])} kicker={t(SECTION_NAME[sec.type])} />
              <div className="ed-card sa-card sa-secbar">
                <Toggle label={t('Sección visible en la página')} checked={sec.visible !== false} onChange={(v) => up((d) => { const x = d.sections.find((y) => y.id === sec.id); if (x) x.visible = v; })} />
                <Text label={t('Nombre en el menú (vacío = no aparece)')} value={sec.nav} onChange={(v) => up((d) => { const x = d.sections.find((y) => y.id === sec.id); if (x) x.nav = v || undefined; })} maxLength={30} />
              </div>
              <SectionEditor
                key={sec.id}
                s={sec}
                site={c}
                sections={sectionOptions(c)}
                set={(p) => up((d) => { const k = d.sections.findIndex((y) => y.id === sec.id); if (k >= 0) d.sections[k] = { ...d.sections[k], ...p } as SiteSection; })}
              />
              {sec.type !== 'hero' && (
                <button type="button" className="ed-btn ed-btn--ghost sa-danger sa-delsec" onClick={() => setConfirm({ del: sec })}><Icon n="trash" size={16} /> {t('Eliminar esta sección')}</button>
              )}
            </>
          )}
          {panel === 'add' && (
            <>
              <PanelHead icon="plus" title={t('Agregar sección')} help={t('Elegí qué querés sumar. Se agrega al final con un texto de ejemplo que podés cambiar; después la podés mover desde “Encabezado y menú”.')} />
              <div className="sa-addgrid">
                {ADDABLE.map((type) => (
                  <button key={type} type="button" className="sa-addcard" onClick={() => { const s = newSection(type); up((d) => { const k = d.sections.findIndex((x) => x.type === 'contact'); d.sections.splice(k >= 0 && type !== 'contact' ? k : d.sections.length, 0, s); }); go(`sec:${s.id}`); }}>
                    <Icon n={SECTION_ICON[type]} size={22} />
                    <strong>{t(SECTION_NAME[type])}</strong>
                    <span>{t(SECTION_HELP[type])}</span>
                  </button>
                ))}
              </div>
            </>
          )}
          <p className="sa-account">{t('Sesión:')} {session.email}</p>
        </main>

        <aside className={`sa-preview${mobilePreview ? ' is-open' : ''}`} aria-label={t('Vista previa')}>
          <Preview ref={previewRef} onClose={() => setMobilePreview(false)} />
        </aside>
      </div>

      <button type="button" className="sa-fab" onClick={() => setMobilePreview(true)}><Icon n="eye" size={18} /> {t('Vista previa')}</button>

      <ConfirmDialog
        open={confirm === 'discard'}
        title={t('¿Descartar los cambios sin publicar?')}
        message={t('La página vuelve a quedar como está publicada ahora.')}
        confirmLabel={t('Descartar')}
        cancelLabel={t('Cancelar')}
        onConfirm={() => { st.discard(); setConfirm(null); }}
        onCancel={() => setConfirm(null)}
      />
      <ConfirmDialog
        open={!!confirm && typeof confirm === 'object'}
        title={t('¿Eliminar esta sección?')}
        message={confirm && typeof confirm === 'object' ? `“${confirm.del.title || t(SECTION_NAME[confirm.del.type])}” · ${t('Si solo querés ocultarla, usá “Sección visible”.')}` : ''}
        confirmLabel={t('Eliminar')}
        cancelLabel={t('Cancelar')}
        onConfirm={() => { if (confirm && typeof confirm === 'object') { const id = confirm.del.id; up((d) => { d.sections = d.sections.filter((x) => x.id !== id); }); go('header'); } setConfirm(null); }}
        onCancel={() => setConfirm(null)}
      />
    </div>
  );
}

function PanelHead({ icon, title, help, kicker }: { icon: IconName; title: string; help: string; kicker?: string }) {
  return (
    <div className="sa-head">
      <span className="sa-head__icon"><Icon n={icon} size={22} /></span>
      <div>
        {kicker && <p className="sa-head__kicker">{kicker}</p>}
        <h2 dir="auto">{title}</h2>
        <p className="ed-muted">{help}</p>
      </div>
    </div>
  );
}

/* ───────── Vista previa en vivo ───────── */
interface PreviewHandle { scrollTo: (id: string) => void }


const Preview = forwardRef<PreviewHandle, { onClose: () => void }>(function Preview({ onClose }, ref) {
  const t = useAT();
  const { locale: panelLocale } = useEdLocale();
  const st = useSiteEditor();
  const langs = siteLanguages(st.draft);
  const [device, setDevice] = useState<'mobile' | 'desktop'>(() => (window.innerWidth < 900 ? 'mobile' : 'desktop'));
  const [lang, setLang] = useState<Locale>(() => (langs.enabled.includes(panelLocale) ? panelLocale : siteDefaultLocale(langs.enabled)));
  const frame = useRef<HTMLIFrameElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.5);
  const ready = useRef(false);
  const src = useMemo(() => `/w/${st.record.slug}?preview=1`, [st.record.slug]);
  const W = device === 'mobile' ? 390 : 1280;
  const H = device === 'mobile' ? 844 : 860;

  const send = () => frame.current?.contentWindow?.postMessage({ type: 'ws-preview', content: st.draft, locale: lang }, location.origin);
  useImperativeHandle(ref, () => ({ scrollTo: (id: string) => frame.current?.contentWindow?.postMessage({ type: 'ws-scroll', id }, location.origin) }), []);

  useEffect(() => {
    const on = (e: MessageEvent) => {
      if (e.origin !== location.origin || e.source !== frame.current?.contentWindow || e.data?.type !== 'ws-preview-ready') return;
      ready.current = true;
      send();
    };
    window.addEventListener('message', on);
    return () => window.removeEventListener('message', on);
  });
  useEffect(() => {
    if (!ready.current) return;
    const id = window.setTimeout(send, 250);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [st.draft, lang]);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const fit = () => setScale(Math.min(1, (el.clientWidth - 2) / W, device === 'mobile' ? (el.clientHeight - 2) / H : 1));
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [W, H, device]);

  return (
    <div className="sa-pv">
      <div className="sa-pv__bar">
        <strong>{t('Vista previa')}</strong>
        <div className="sa-pv__seg" role="group" aria-label={t('Dispositivo')}>
          <button type="button" className={device === 'mobile' ? 'is-on' : ''} onClick={() => setDevice('mobile')}>{t('Celular')}</button>
          <button type="button" className={device === 'desktop' ? 'is-on' : ''} onClick={() => setDevice('desktop')}>{t('Computadora')}</button>
        </div>
        <select value={lang} onChange={(e) => setLang(e.target.value as Locale)} aria-label={t('Idioma de la vista previa')}>
          {langs.enabled.map((l) => <option key={l} value={l}>{LOCALE_META[l].native}</option>)}
        </select>
        <button type="button" className="ed-icon-btn sa-pv__close" onClick={onClose} aria-label={t('Cerrar vista previa')}><Icon n="close" size={18} /></button>
      </div>
      <div ref={box} className={`sa-pv__stage is-${device}`}>
        <div className="sa-pv__frame" style={{ width: W * scale, height: (device === 'mobile' ? H : Math.max(H, (box.current?.clientHeight ?? H) / scale)) * scale }}>
          <iframe
            ref={frame}
            key={device}
            src={src}
            title={t('Vista previa de la página')}
            style={{ width: W, height: device === 'mobile' ? H : Math.max(H, (box.current?.clientHeight ?? H) / scale), transform: `scale(${scale})` }}
            onLoad={() => { ready.current = false; }}
          />
        </div>
      </div>
      <p className="sa-pv__note">{t('Muestra el borrador: los visitantes lo ven recién cuando publicás.')}</p>
    </div>
  );
});

/**
 * Panel de la página web, armado igual que el panel de los menús:
 * barra superior (nombre, idioma, ver página, salir), pestañas
 * (Secciones · Local · Acciones · Diseño), formulario de cada sección en su propia
 * pantalla y la barra de abajo "Guardar y publicar". En pantallas anchas se suma la
 * vista previa en vivo al costado; en el celular se abre con el botón "Vista previa".
 */
import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState, type ReactNode } from 'react';
import type { Locale, Session } from '@/domain/types';
import { LOCALE_META } from '@/i18n';
import { Link, goBack, navigate, useBase } from '@/app/router';
import { EdLangSwitch, useEdLocale } from '@/features/editor/i18n';
import { ConfirmDialog } from '@/features/editor/ConfirmDialog';
import { SortableList, move } from '@/features/editor/SortableList';
import { services } from '@/services';
import { IconBack, IconChevron, IconEye, IconLogout, IconPlus, IconTrash } from '@/ui/icons';
import { Icon } from '../shared/Icon';
import { siteLanguages, siteDefaultLocale, type SiteSection, type SiteSectionType } from '../types';
import { useSiteEditor } from './store';
import { siteBase } from '../hostBase';
import { useAT } from './i18n';
import { SitePairAsk } from '@/features/pair/PairAsk';
import { ActionsCards, ColorsCard, PresetsCard, ContactPanel, DesignPanel, FooterPanel, IdentityCards, LanguagesCard, TranslationsCards, sectionOptions } from './panels';
import { SECTION_HELP, SECTION_ICON, SECTION_NAME, SectionEditor, newSection } from './sections';
import { Card, Text, Toggle } from './ui';

const ADDABLE: SiteSectionType[] = ['about', 'services', 'features', 'process', 'gallery', 'team', 'testimonials', 'faq', 'stats', 'pricing', 'reviews', 'location', 'contact'];

type Route = { tab: 'sections' | 'local' | 'actions' | 'design' } | { page: 'section'; id: string } | { page: 'add' } | { page: 'translations' };
function parse(subpath: string): Route {
  const m = subpath.match(/^\/sections\/(.+)$/);
  if (m) return { page: 'section', id: decodeURIComponent(m[1]) };
  if (subpath.startsWith('/add')) return { page: 'add' };
  if (subpath.startsWith('/translations')) return { page: 'translations' };
  if (subpath.startsWith('/local')) return { tab: 'local' };
  if (subpath.startsWith('/actions')) return { tab: 'actions' };
  if (subpath.startsWith('/design')) return { tab: 'design' };
  return { tab: 'sections' };
}

export function SiteEditorShell({ session, subpath }: { session: Session; subpath: string }) {
  const t = useAT();
  const st = useSiteEditor();
  const base = useBase();
  const admin = `${base}/admin`;
  const route = parse(subpath);
  const [preview, setPreview] = useState(false);
  const previewRef = useRef<PreviewHandle>(null);

  // Al abrir una sección, la vista previa va a esa parte de la página.
  const openId = 'page' in route && route.page === 'section' ? route.id : null;
  useEffect(() => {
    window.scrollTo({ top: 0 });
    if (openId) previewRef.current?.scrollTo(openId);
  }, [subpath, openId]);

  // Avisar si se intenta cerrar mientras se guarda.
  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (st.saveState === 'saving' || st.translating || st.publishing) e.preventDefault();
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [st.saveState, st.translating, st.publishing]);

  const tab = 'tab' in route ? route.tab : null;
  const tabs: [NonNullable<typeof tab>, string, string][] = [
    ['sections', admin, t('Secciones')],
    ['local', `${admin}/local`, t('Local')],
    ['actions', `${admin}/actions`, t('Acciones')],
    ['design', `${admin}/design`, t('Diseño')],
  ];

  return (
    <div className="ed sa">
      <div className="sa-edit">
        <header className="ed-top">
          <div className="ed-top__title">
            <span className="ed-top__eyebrow">{t('Editor')}</span>
            <strong dir="auto">{st.draft.brand.name}</strong>
          </div>
          <div className="ed-top__actions">
            <EdLangSwitch />
            <a href={siteBase(st.record.slug) || '/'} target="_blank" rel="noopener noreferrer" className="ed-icon-btn" aria-label={t('Ver página publicada')} title={t('Ver página publicada')}>
              <IconEye size={19} />
            </a>
            <button type="button" className="ed-icon-btn" aria-label={t('Cerrar sesión')} title={`${t('Cerrar sesión')} (${session.email})`} onClick={() => services.auth.signOut()}>
              <IconLogout size={19} />
            </button>
          </div>
        </header>

        {services.auth.mode === 'demo' && <p className="ed-demo">{t('Modo demostración: sin base de datos conectada, los cambios se pierden al recargar la página.')}</p>}
        {!st.inDatabase && services.auth.mode !== 'demo' && <p className="ed-demo">{t('Esta página todavía no está creada en la base de datos, así que los cambios no se pueden guardar.')}</p>}
        {st.saveError && <p className="ed-demo">{t('No se pudo guardar el borrador. Revisá tu conexión; los cambios siguen en esta pantalla.')}</p>}

        {tab ? (
          <>
            <nav className="ed-tabs" aria-label={t('Secciones')}>
              {tabs.map(([id, to, label]) => (
                <Link key={id} to={to} className={tab === id ? 'is-active' : ''} aria-current={tab === id}>{label}</Link>
              ))}
            </nav>
            <main className="ed-main">
              {tab === 'sections' && <SectionsPanel admin={admin} />}
              {tab === 'local' && <LocalPanel admin={admin} />}
              {tab === 'actions' && <ActionsPanel />}
              {tab === 'design' && <DesignTab />}
            </main>
          </>
        ) : 'page' in route && route.page === 'section' ? (
          <SectionPage key={route.id} id={route.id} admin={admin} />
        ) : 'page' in route && route.page === 'add' ? (
          <AddPage admin={admin} />
        ) : (
          <TranslationsPage admin={admin} />
        )}

        <PublishBar onPreview={() => setPreview(true)} />
      </div>

      <aside className={`sa-preview${preview ? ' is-open' : ''}`} aria-label={t('Vista previa')}>
        <Preview ref={previewRef} onClose={() => setPreview(false)} />
      </aside>
    </div>
  );
}

/* ───────── Barra de abajo: igual que en los menús ───────── */
function PublishBar({ onPreview }: { onPreview: () => void }) {
  const t = useAT();
  const st = useSiteEditor();
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const status = st.publishing
    ? t('Publicando…')
    : st.justPublished && !st.dirty
      ? t('Publicado ✓')
      : st.dirty
        ? st.saveState === 'saving' ? t('Guardando borrador…') : st.saveState === 'error' ? t('Error al guardar') : t('Cambios sin publicar')
        : st.publishedAt ? t('Todo publicado') : t('Sin publicar');
  return (
    <div className={`ed-publish${st.dirty ? ' has-changes' : ''}`}>
      <span className="ed-publish__status" aria-live="polite">
        <i className="ed-publish__dot" />
        <span>
          {status}
          {st.publishError ? <small className="ed-publish__err">{t('No se pudo publicar.')}</small>
            : st.pending > 0 && !st.publishing && <small>{t('Se traducirán {n} textos al publicar', { n: st.pending })}</small>}
        </span>
      </span>
      <div className="ed-publish__actions">
        <button type="button" className="ed-btn ed-btn--ghost sa-pvbtn" onClick={onPreview}>
          <IconEye size={17} /> <span className="sa-hide-sm">{t('Vista previa')}</span>
        </button>
        {st.dirty && st.published && !st.publishing && (
          confirmDiscard ? (
            <button type="button" className="ed-btn ed-btn--ghost" onClick={() => { st.discard(); setConfirmDiscard(false); }}>{t('¿Descartar?')}</button>
          ) : (
            <button type="button" className="ed-btn ed-btn--ghost" onClick={() => { setConfirmDiscard(true); setTimeout(() => setConfirmDiscard(false), 3000); }}>{t('Descartar')}</button>
          )
        )}
        <button type="button" className="ed-btn ed-btn--primary" disabled={(!st.dirty && st.pending === 0) || st.publishing} onClick={() => st.publish()}>
          {t('Guardar y publicar')}
        </button>
      </div>
    </div>
  );
}

/* ───────── Secciones: lista como la de productos ───────── */
function thumbOf(s: SiteSection) {
  return JSON.stringify(s).match(/"src":"([^"]+)"/)?.[1];
}

function SectionsPanel({ admin }: { admin: string }) {
  const t = useAT();
  const st = useSiteEditor();
  const [toDelete, setToDelete] = useState<SiteSection | null>(null);
  const setVisible = (id: string, v: boolean) => st.update((d) => { const x = d.sections.find((y) => y.id === id); if (x) x.visible = v; });
  const name = (s: SiteSection) => s.title || t(SECTION_NAME[s.type]);
  return (
    <section className="ed-panel">
      <div className="ed-panel__head">
        <div>
          <h2>{t('Secciones')}</h2>
          <p className="ed-muted">{t('Las partes de tu página, en orden. Arrastrá para ordenar · el interruptor la muestra u oculta.')}</p>
        </div>
        <button type="button" className="ed-btn ed-btn--primary" onClick={() => navigate(`${admin}/add`)}>
          <IconPlus size={18} /> {t('Agregar')}
        </button>
      </div>
      <SortableList
        items={st.draft.sections}
        onReorder={(a, b) => st.update((d) => { d.sections = move(d.sections, a, b); })}
        renderItem={(s: SiteSection, handle: ReactNode) => {
          const src = thumbOf(s);
          return (
            <div className={`ed-row${s.visible === false ? ' is-soldout' : ''}`}>
              {handle}
              <button type="button" className="ed-row__main" onClick={() => navigate(`${admin}/sections/${encodeURIComponent(s.id)}`)}>
                {src ? <img src={src} alt="" className="ed-row__thumb sa-thumb" loading="lazy" /> : <span className="ed-row__thumb sa-thumb sa-thumb--icon"><Icon n={SECTION_ICON[s.type]} size={22} /></span>}
                <span className="ed-row__text">
                  <strong dir="auto">{name(s)}</strong>
                  <span className="ed-muted">{t(SECTION_NAME[s.type])}{s.nav ? ` · ${t('en el menú')}` : ''}</span>
                </span>
                <IconChevron size={18} className="ed-row__chev flip-rtl" />
              </button>
              {s.type !== 'hero' && (
                <button type="button" className="trash-btn" aria-label={`${t('Eliminar')} ${name(s)}`} title={t('Eliminar')} onClick={() => setToDelete(s)}>
                  <IconTrash size={18} />
                </button>
              )}
              <label className="switch" title={t('Visible')}>
                <input type="checkbox" checked={s.visible !== false} onChange={(e) => setVisible(s.id, e.target.checked)} />
                <span className="switch__label">{t('Visible')}</span>
              </label>
            </div>
          );
        }}
      />
      <DeleteSection section={toDelete} onDone={() => setToDelete(null)} />
    </section>
  );
}

function DeleteSection({ section, onDone, after }: { section: SiteSection | null; onDone: () => void; after?: () => void }) {
  const t = useAT();
  const st = useSiteEditor();
  return (
    <ConfirmDialog
      open={!!section}
      title={t('¿Eliminar esta sección?')}
      message={t('Se va a borrar «{name}». Si solo querés ocultarla, usá el interruptor “Visible”. Hasta que publiques, el cambio queda solo en el borrador.', { name: section ? section.title || t(SECTION_NAME[section.type]) : '' })}
      confirmLabel={t('Sí, eliminar')}
      cancelLabel={t('Cancelar')}
      onCancel={onDone}
      onConfirm={() => {
        const id = section?.id;
        st.update((d) => { d.sections = d.sections.filter((x) => x.id !== id); });
        onDone();
        after?.();
      }}
    />
  );
}

/* ───────── Pantalla de una sección (como el formulario de producto) ───────── */
function SectionPage({ id, admin }: { id: string; admin: string }) {
  const t = useAT();
  const st = useSiteEditor();
  const s = st.draft.sections.find((x) => x.id === id);
  const [del, setDel] = useState(false);
  if (!s) return <main className="ed-main ed-form-page"><div className="ed-empty">{t('Esta sección ya no existe.')}</div></main>;
  const edit = (fn: (x: SiteSection) => void) => st.update((d) => { const x = d.sections.find((y) => y.id === id); if (x) fn(x); });
  return (
    <main className="ed-main ed-form-page">
      <div className="ed-form-head">
        <button type="button" className="ed-icon-btn" onClick={() => goBack(admin)} aria-label={t('Volver')}>
          <IconBack size={20} className="flip-rtl" />
        </button>
        <div className="sa-formtitle">
          <h2 dir="auto">{s.title || t(SECTION_NAME[s.type])}</h2>
          <p className="ed-muted">{t(SECTION_NAME[s.type])} · {t(SECTION_HELP[s.type])}</p>
        </div>
      </div>
      <div className="sa-form">
        <Card title={t('En la página')}>
          <Toggle label={t('Visible')} checked={s.visible !== false} onChange={(v) => edit((x) => { x.visible = v; })} />
          <Text label={t('Nombre en el menú de la página')} hint={t('Si lo dejás vacío, no aparece en el menú.')} value={s.nav} onChange={(v) => edit((x) => { x.nav = v || undefined; })} maxLength={30} />
        </Card>
        <SectionEditor s={s} site={st.draft} sections={sectionOptions(st.draft)} set={(p) => st.update((d) => { const k = d.sections.findIndex((y) => y.id === id); if (k >= 0) d.sections[k] = { ...d.sections[k], ...p } as SiteSection; })} />
        <div className="ed-form-actions">
          <button type="button" className="ed-btn ed-btn--primary ed-btn--block" onClick={() => goBack(admin)}>{t('Listo')}</button>
          {s.type !== 'hero' && (
            <button type="button" className="ed-btn ed-btn--ghost ed-btn--block" onClick={() => setDel(true)}>
              <IconTrash size={17} /> {t('Eliminar sección')}
            </button>
          )}
        </div>
        <p className="ed-muted ed-foot">{t('Los cambios se guardan solos en el borrador. Aparecen en la página, ya traducidos, cuando tocás “Guardar y publicar”.')}</p>
      </div>
      <DeleteSection section={del ? s : null} onDone={() => setDel(false)} after={() => navigate(admin, { replace: true })} />
    </main>
  );
}

/* ───────── Agregar sección ───────── */
function AddPage({ admin }: { admin: string }) {
  const t = useAT();
  const st = useSiteEditor();
  const add = (type: SiteSectionType) => {
    const s = newSection(type, t);
    st.update((d) => { const k = d.sections.findIndex((x) => x.type === 'contact'); d.sections.splice(k >= 0 && type !== 'contact' ? k : d.sections.length, 0, s); });
    navigate(`${admin}/sections/${encodeURIComponent(s.id)}`, { replace: true });
  };
  return (
    <main className="ed-main ed-form-page">
      <div className="ed-form-head">
        <button type="button" className="ed-icon-btn" onClick={() => goBack(admin)} aria-label={t('Volver')}>
          <IconBack size={20} className="flip-rtl" />
        </button>
        <div className="sa-formtitle">
          <h2>{t('Agregar sección')}</h2>
          <p className="ed-muted">{t('Se agrega con un texto de ejemplo que después cambiás.')}</p>
        </div>
      </div>
      <ul className="sortable">
        {ADDABLE.map((type) => (
          <li key={type} className="sortable__item">
            <div className="ed-row">
              <button type="button" className="ed-row__main" onClick={() => add(type)}>
                <span className="ed-row__thumb sa-thumb sa-thumb--icon"><Icon n={SECTION_ICON[type]} size={22} /></span>
                <span className="ed-row__text">
                  <strong>{t(SECTION_NAME[type])}</strong>
                  <span className="ed-muted sa-wrap">{t(SECTION_HELP[type])}</span>
                </span>
                <IconPlus size={18} className="ed-row__chev" />
              </button>
            </div>
          </li>
        ))}
      </ul>
    </main>
  );
}

/* ───────── Local: como la pestaña Local de los menús ───────── */
function LocalPanel({ admin }: { admin: string }) {
  const t = useAT();
  const st = useSiteEditor();
  return (
    <section className="ed-panel">
      <div className="ed-panel__head">
        <div>
          <h2>{t('Información del local')}</h2>
          <p className="ed-muted">{t('Lo que completes aparece en la página. Lo que dejes vacío no se muestra.')}</p>
        </div>
      </div>
      <div className="sa-form">
        <IdentityCards c={st.draft} up={st.update} />
        <LanguagesCard c={st.draft} up={st.update} onReview={() => navigate(`${admin}/translations`)} />
        <ContactPanel c={st.draft} up={st.update} />
        <FooterPanel c={st.draft} up={st.update} />
      </div>
    </section>
  );
}

function ActionsPanel() {
  const t = useAT();
  const st = useSiteEditor();
  return (
    <section className="ed-panel">
      <div className="ed-panel__head">
        <div>
          <h2>{t('Acciones')}</h2>
          <p className="ed-muted">{t('Los botones generales de la página. Los botones de cada sección se editan dentro de esa sección.')}</p>
        </div>
      </div>
      <div className="sa-form">
        <ActionsCards c={st.draft} up={st.update} slug={st.record.slug} />
      </div>
    </section>
  );
}

function DesignTab() {
  const t = useAT();
  const st = useSiteEditor();
  return (
    <section className="ed-panel">
      <div className="ed-panel__head">
        <div>
          <h2>{t('Diseño')}</h2>
          <p className="ed-muted">{t('Colores, letras y movimiento, dentro de lo que permite la plantilla.')}</p>
        </div>
      </div>
      <div className="sa-form">
        <SitePairAsk c={st.draft} businessId={st.record.businessId} t={t} revert={(cols) => st.update((d) => {
          d.brand.colors.primary = cols.primary;
          d.brand.colors.secondary = cols.secondary;
          d.brand.colors.background = cols.background;
          d.brand.colors.text = cols.text;
          if (cols.font) d.design = { ...(d.design ?? {}), font: cols.font };
        })} />
        <PresetsCard c={st.draft} up={st.update} />
        <ColorsCard c={st.draft} up={st.update} />
        <DesignPanel c={st.draft} up={st.update} />
      </div>
    </section>
  );
}

function TranslationsPage({ admin }: { admin: string }) {
  const t = useAT();
  const st = useSiteEditor();
  return (
    <main className="ed-main ed-form-page">
      <div className="ed-form-head">
        <button type="button" className="ed-icon-btn" onClick={() => goBack(`${admin}/local`)} aria-label={t('Volver')}>
          <IconBack size={20} className="flip-rtl" />
        </button>
        <div className="sa-formtitle">
          <h2>{t('Traducciones')}</h2>
          <p className="ed-muted">{t('Todo se traduce solo. Acá podés revisar y corregir.')}</p>
        </div>
      </div>
      <div className="sa-form">
        <TranslationsCards c={st.draft} up={st.update} />
      </div>
    </main>
  );
}

/* ───────── Vista previa en vivo ───────── */
interface PreviewHandle { scrollTo: (id: string) => void }

const Preview = forwardRef<PreviewHandle, { onClose: () => void }>(function Preview({ onClose }, ref) {
  const t = useAT();
  const { locale: panelLocale } = useEdLocale();
  const st = useSiteEditor();
  const langs = siteLanguages(st.draft);
  const [device, setDevice] = useState<'mobile' | 'desktop'>(() => (window.innerWidth < 1600 ? 'mobile' : 'desktop'));
  const [lang, setLang] = useState<Locale>(() => (langs.enabled.includes(panelLocale) ? panelLocale : siteDefaultLocale(langs.enabled)));
  const frame = useRef<HTMLIFrameElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.5);
  const ready = useRef(false);
  const src = useMemo(() => `${siteBase(st.record.slug) || '/'}?preview=1`, [st.record.slug]);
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
        <div className="segmented sa-pv__seg" role="group" aria-label={t('Dispositivo')}>
          <button type="button" className={device === 'mobile' ? 'is-active' : ''} onClick={() => setDevice('mobile')}>{t('Celular')}</button>
          <button type="button" className={device === 'desktop' ? 'is-active' : ''} onClick={() => setDevice('desktop')}>{t('Computadora')}</button>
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

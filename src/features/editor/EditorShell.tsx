import { useState } from 'react';
import { useT, EdLangSwitch } from '@/features/editor/i18n';
import type { Session } from '@/domain/types';
import { Link, useBase } from '@/app/router';
import { services } from '@/services';
import { IconEye, IconLogout } from '@/ui/icons';
import { useEditor } from './useEditorStore';
import { ProductsPanel } from './panels/ProductsPanel';
import { CategoriesPanel } from './panels/CategoriesPanel';
import { DesignPanel } from './panels/DesignPanel';
import { InfoPanel } from './panels/InfoPanel';
import { ActionsPanel } from './panels/ActionsPanel';
import { ProductForm } from './panels/ProductForm';

export function EditorShell({ subpath, session }: { subpath: string; session: Session }) {
  const t = useT();
  const base = useBase();
  const { draft } = useEditor();
  const admin = `${base}/admin`;

  const productMatch = subpath.match(/^\/products\/(.+)$/);
  const tab = subpath.startsWith('/categories') ? 'categories' : subpath.startsWith('/design') ? 'design' : subpath.startsWith('/info') ? 'info' : subpath.startsWith('/actions') ? 'actions' : 'products';

  return (
    <div className="ed">
      <header className="ed-top">
        <div className="ed-top__title">
          <span className="ed-top__eyebrow">{t("Editor")}</span>
          <strong dir="auto">{draft.branding.name}</strong>
        </div>
        <div className="ed-top__actions">
          <EdLangSwitch />
          <Link to={base || '/'} className="ed-icon-btn" aria-label={t("Ver menú público")} title={t("Ver menú público")}>
            <IconEye size={19} />
          </Link>
          <button type="button" className="ed-icon-btn" aria-label={t("Cerrar sesión")} title={`${t('Cerrar sesión')} (${session.email})`} onClick={() => services.auth.signOut()}>
            <IconLogout size={19} />
          </button>
        </div>
      </header>

      {services.auth.mode === 'demo' && (
        <p className="ed-demo">{t("Modo demostración: sin base de datos conectada, los cambios se pierden al recargar la página.")}</p>
      )}

      {productMatch ? (
        <ProductForm key={productMatch[1]} productId={decodeURIComponent(productMatch[1])} />
      ) : (
        <>
          <nav className="ed-tabs" aria-label={t("Secciones")}>
            <Link to={admin} className={tab === 'products' ? 'is-active' : ''} aria-current={tab === 'products'}>{t("Productos")}</Link>
            <Link to={`${admin}/categories`} className={tab === 'categories' ? 'is-active' : ''} aria-current={tab === 'categories'}>{t("Categorías")}</Link>
            <Link to={`${admin}/info`} className={tab === 'info' ? 'is-active' : ''} aria-current={tab === 'info'}>{t("Local")}</Link>
            <Link to={`${admin}/actions`} className={tab === 'actions' ? 'is-active' : ''} aria-current={tab === 'actions'}>{t("Acciones")}</Link>
            <Link to={`${admin}/design`} className={tab === 'design' ? 'is-active' : ''} aria-current={tab === 'design'}>{t("Diseño")}</Link>
          </nav>
          <main className="ed-main">
            {tab === 'products' && <ProductsPanel />}
            {tab === 'categories' && <CategoriesPanel />}
            {tab === 'info' && <InfoPanel />}
            {tab === 'actions' && <ActionsPanel />}
            {tab === 'design' && <DesignPanel />}
          </main>
          <PublishBar />
        </>
      )}
    </div>
  );
}

function PublishBar() {
  const t = useT();
  const { hasUnpublished, saveState, publishing, publish, discard, publishedAt, pendingTranslations, publishError } = useEditor();
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const [justPublished, setJustPublished] = useState(false);

  const status = publishing
    ? t('Publicando…')
    : justPublished && !hasUnpublished
      ? t('Publicado ✓')
      : hasUnpublished
        ? saveState === 'saving' ? t('Guardando borrador…') : saveState === 'error' ? t('Error al guardar') : t('Cambios sin publicar')
        : publishedAt ? t('Todo publicado') : t('Sin publicar');

  return (
    <div className={`ed-publish${hasUnpublished ? ' has-changes' : ''}`}>
      <span className="ed-publish__status" aria-live="polite">
        <i className="ed-publish__dot" />
        <span>
          {status}
          {publishError ? <small className="ed-publish__err">{t(publishError)}</small>
            : pendingTranslations > 0 && !publishing && <small>{t('Se traducirán {n} textos al publicar', { n: pendingTranslations })}</small>}
        </span>
      </span>
      <div className="ed-publish__actions">
        {hasUnpublished && !publishing && (
          confirmDiscard ? (
            <button type="button" className="ed-btn ed-btn--ghost" onClick={async () => { await discard(); setConfirmDiscard(false); }}>
              {t("¿Descartar?")}
            </button>
          ) : (
            <button type="button" className="ed-btn ed-btn--ghost" onClick={() => { setConfirmDiscard(true); setTimeout(() => setConfirmDiscard(false), 3000); }}>
              {t("Descartar")}
            </button>
          )
        )}
        <button
          type="button"
          className="ed-btn ed-btn--primary"
          disabled={(!hasUnpublished && pendingTranslations === 0) || publishing}
          onClick={async () => {
            await publish();
            setJustPublished(true);
          }}
        >
          {t("Guardar y publicar")}
        </button>
      </div>
    </div>
  );
}

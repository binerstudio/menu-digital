import { useState } from 'react';
import type { Session } from '@/domain/types';
import { Link, useBase } from '@/app/router';
import { services } from '@/services';
import { IconEye, IconLogout } from '@/ui/icons';
import { useEditor } from './useEditorStore';
import { ProductsPanel } from './panels/ProductsPanel';
import { CategoriesPanel } from './panels/CategoriesPanel';
import { DesignPanel } from './panels/DesignPanel';
import { InfoPanel } from './panels/InfoPanel';
import { ProductForm } from './panels/ProductForm';

export function EditorShell({ subpath, session }: { subpath: string; session: Session }) {
  const base = useBase();
  const { draft } = useEditor();
  const admin = `${base}/admin`;

  const productMatch = subpath.match(/^\/products\/(.+)$/);
  const tab = subpath.startsWith('/categories') ? 'categories' : subpath.startsWith('/design') ? 'design' : subpath.startsWith('/info') ? 'info' : 'products';

  return (
    <div className="ed">
      <header className="ed-top">
        <div className="ed-top__title">
          <span className="ed-top__eyebrow">Editor</span>
          <strong dir="auto">{draft.branding.name}</strong>
        </div>
        <div className="ed-top__actions">
          <Link to={base || '/'} className="ed-icon-btn" aria-label="Ver menú público" title="Ver menú público">
            <IconEye size={19} />
          </Link>
          <button type="button" className="ed-icon-btn" aria-label="Cerrar sesión" title={`Cerrar sesión (${session.email})`} onClick={() => services.auth.signOut()}>
            <IconLogout size={19} />
          </button>
        </div>
      </header>

      {services.auth.mode === 'demo' && (
        <p className="ed-demo">Modo demostración: sin base de datos conectada, los cambios se pierden al recargar la página.</p>
      )}

      {productMatch ? (
        <ProductForm key={productMatch[1]} productId={decodeURIComponent(productMatch[1])} />
      ) : (
        <>
          <nav className="ed-tabs" aria-label="Secciones">
            <Link to={admin} className={tab === 'products' ? 'is-active' : ''} aria-current={tab === 'products'}>Productos</Link>
            <Link to={`${admin}/categories`} className={tab === 'categories' ? 'is-active' : ''} aria-current={tab === 'categories'}>Categorías</Link>
            <Link to={`${admin}/info`} className={tab === 'info' ? 'is-active' : ''} aria-current={tab === 'info'}>Local</Link>
            <Link to={`${admin}/design`} className={tab === 'design' ? 'is-active' : ''} aria-current={tab === 'design'}>Diseño</Link>
          </nav>
          <main className="ed-main">
            {tab === 'products' && <ProductsPanel />}
            {tab === 'categories' && <CategoriesPanel />}
            {tab === 'info' && <InfoPanel />}
            {tab === 'design' && <DesignPanel />}
          </main>
          <PublishBar />
        </>
      )}
    </div>
  );
}

function PublishBar() {
  const { hasUnpublished, saveState, publishing, publish, discard, publishedAt, pendingTranslations, publishError } = useEditor();
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const [justPublished, setJustPublished] = useState(false);

  const status = publishing
    ? 'Publicando…'
    : justPublished && !hasUnpublished
      ? 'Publicado ✓'
      : hasUnpublished
        ? saveState === 'saving' ? 'Guardando borrador…' : saveState === 'error' ? 'Error al guardar' : 'Cambios sin publicar'
        : publishedAt ? 'Todo publicado' : 'Sin publicar';

  return (
    <div className={`ed-publish${hasUnpublished ? ' has-changes' : ''}`}>
      <span className="ed-publish__status" aria-live="polite">
        <i className="ed-publish__dot" />
        <span>
          {status}
          {publishError ? <small className="ed-publish__err">{publishError}</small>
            : hasUnpublished && pendingTranslations > 0 && !publishing && <small>Se traducirán {pendingTranslations} textos al publicar</small>}
        </span>
      </span>
      <div className="ed-publish__actions">
        {hasUnpublished && !publishing && (
          confirmDiscard ? (
            <button type="button" className="ed-btn ed-btn--ghost" onClick={async () => { await discard(); setConfirmDiscard(false); }}>
              ¿Descartar?
            </button>
          ) : (
            <button type="button" className="ed-btn ed-btn--ghost" onClick={() => { setConfirmDiscard(true); setTimeout(() => setConfirmDiscard(false), 3000); }}>
              Descartar
            </button>
          )
        )}
        <button
          type="button"
          className="ed-btn ed-btn--primary"
          disabled={!hasUnpublished || publishing}
          onClick={async () => {
            await publish();
            setJustPublished(true);
          }}
        >
          Guardar y publicar
        </button>
      </div>
    </div>
  );
}

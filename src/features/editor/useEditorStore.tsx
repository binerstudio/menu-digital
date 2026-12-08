import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import type { Business, MenuContent } from '@/domain/types';
import { emptyInfo, menuLanguages, upgradeContent } from '@/domain/types';
import { config } from '@/config/env';
import { getAccessToken } from '@/services/supabase/client';
import { services } from '@/services';
import { invalidatePublicMenu } from '@/features/menu/usePublicMenu';

export type SaveState = 'idle' | 'saving' | 'saved' | 'error';

export interface EditorStore {
  business: Business;
  draft: MenuContent;
  /** true si el borrador difiere de lo publicado. */
  hasUnpublished: boolean;
  saveState: SaveState;
  publishing: boolean;
  publishedAt: string | null;
  /** Textos que se van a traducir al publicar. */
  pendingTranslations: number;
  publishError: string | null;
  update: (fn: (d: MenuContent) => MenuContent) => void;
  publish: () => Promise<void>;
  discard: () => Promise<void>;
}

const Ctx = createContext<EditorStore | null>(null);
export const useEditor = () => {
  const v = useContext(Ctx);
  if (!v) throw new Error('useEditor fuera de EditorProvider');
  return v;
};

/**
 * Estado del borrador. Cada cambio se guarda como borrador (con una pequeña
 * espera) a través del repositorio; el público solo ve los cambios al publicar.
 */
export function EditorProvider({ business, children }: { business: Business; children: React.ReactNode }) {
  const [draft, setDraft] = useState<MenuContent | null>(null);
  const [published, setPublished] = useState<MenuContent | null>(null);
  const [publishedAt, setPublishedAt] = useState<string | null>(null);
  const [saveState, setSaveState] = useState<SaveState>('idle');
  const [publishing, setPublishing] = useState(false);
  const [publishError, setPublishError] = useState<string | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const latest = useRef<MenuContent | null>(null);

  useEffect(() => {
    services.menus.getMenuState(business.id).then((s) => {
      const base = upgradeContent(s.draft ?? s.published ?? emptyMenu());
      latest.current = base;
      setDraft(base);
      setPublished(s.published ? upgradeContent(s.published) : null);
      setPublishedAt(s.publishedAt);
    });
    return () => window.clearTimeout(timer.current);
  }, [business.id]);

  const flush = useCallback(async () => {
    window.clearTimeout(timer.current);
    if (!latest.current) return;
    setSaveState('saving');
    try {
      await services.menus.saveDraft(business.id, latest.current);
      setSaveState('saved');
    } catch {
      setSaveState('error');
    }
  }, [business.id]);

  const update = useCallback(
    (fn: (d: MenuContent) => MenuContent) => {
      setDraft((d) => {
        if (!d) return d;
        const next = normalize(fn(d));
        latest.current = next;
        return next;
      });
      setSaveState('saving');
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(flush, 500);
    },
    [flush],
  );

  const publish = useCallback(async () => {
    if (!latest.current) return;
    setPublishing(true);
    setPublishError(null);
    try {
      // Traduce lo nuevo o modificado (si hay proveedor) y publica.
      const token = config.authProvider === 'supabase' ? (await getAccessToken()) ?? undefined : undefined;
      let translated = latest.current;
      try {
        const langs = menuLanguages(latest.current, business);
        translated = await services.translation.fillMissing(latest.current, langs.primary, langs.enabled, token);
      } catch {
        setPublishError('Se publicó, pero la traducción automática falló. Volvé a publicar más tarde para traducir.');
      }
      latest.current = translated;
      setDraft(translated);
      await services.menus.saveDraft(business.id, translated);
      const r = await services.menus.publishDraft(business.id);
      setPublished(structuredClone(translated));
      setPublishedAt(r.publishedAt);
      setSaveState('idle');
      invalidatePublicMenu(business.id);
    } catch {
      setPublishError('No se pudo publicar. Revisá la conexión y probá de nuevo.');
    } finally {
      setPublishing(false);
    }
  }, [business]);

  const discard = useCallback(async () => {
    window.clearTimeout(timer.current);
    await services.menus.discardDraft(business.id);
    const base = published ? structuredClone(published) : emptyMenu();
    latest.current = base;
    setDraft(base);
    setSaveState('idle');
  }, [business.id, published]);

  if (!draft) return <div className="ed-loading" aria-busy="true" />;

  const hasUnpublished = JSON.stringify(draft) !== JSON.stringify(published);
  const pendingTranslations = services.translation.configured
    ? services.translation.pendingCount(draft, menuLanguages(draft, business).primary, menuLanguages(draft, business).enabled)
    : 0;
  return (
    <Ctx.Provider value={{ business, draft, hasUnpublished, saveState, publishing, publishedAt, pendingTranslations, publishError, update, publish, discard }}>
      {children}
    </Ctx.Provider>
  );
}

/** Mantiene sortOrder consecutivo según el orden del arreglo. */
function normalize(m: MenuContent): MenuContent {
  return {
    ...m,
    categories: m.categories.map((c, i) => (c.sortOrder === i ? c : { ...c, sortOrder: i })),
    products: m.products.map((p, i) => (p.sortOrder === i ? p : { ...p, sortOrder: i })),
  };
}

function emptyMenu(): MenuContent {
  return {
    branding: { name: 'Mi negocio', logo: null, cover: null, paletteId: 'lino', primaryColor: '#A4532B', secondaryColor: '#4F5D3A', mode: 'light', typeStyle: 'editorial' },
    info: emptyInfo(),
    categories: [],
    products: [],
  };
}

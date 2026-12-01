import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import type { Business, MenuContent } from '@/domain/types';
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
  const timer = useRef<number | undefined>(undefined);
  const latest = useRef<MenuContent | null>(null);

  useEffect(() => {
    services.menus.getMenuState(business.id).then((s) => {
      const base = s.draft ?? s.published ?? emptyMenu();
      latest.current = base;
      setDraft(base);
      setPublished(s.published);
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
    try {
      // Traduce lo que falte (si hay proveedor) y publica.
      const translated = await services.translation.fillMissing(latest.current, business.sourceLocale, business.enabledLocales);
      latest.current = translated;
      setDraft(translated);
      await services.menus.saveDraft(business.id, translated);
      const r = await services.menus.publishDraft(business.id);
      setPublished(structuredClone(translated));
      setPublishedAt(r.publishedAt);
      setSaveState('idle');
      invalidatePublicMenu(business.id);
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
  return (
    <Ctx.Provider value={{ business, draft, hasUnpublished, saveState, publishing, publishedAt, update, publish, discard }}>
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
    branding: { name: 'Mi negocio', logo: null, primaryColor: '#1A1714', secondaryColor: '#9A5B2E', mode: 'light' },
    categories: [],
    products: [],
  };
}

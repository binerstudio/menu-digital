/**
 * Estado del panel de una página web (mismo concepto que el panel de los menús):
 *  - Cada cambio se guarda solo como BORRADOR en la base (con una pequeña espera).
 *  - Mientras el dueño edita, los textos nuevos o modificados se traducen en segundo plano
 *    a los idiomas activos (misma IA y mismo caché que los menús) y quedan en el borrador:
 *    la vista previa ya los muestra en cada idioma.
 *  - "Publicar" completa lo que falte traducir, copia el borrador a la versión pública
 *    y borra las fotos que ya no se usan.
 *  - "Descartar" vuelve a lo publicado.
 */
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import type { Locale } from '@/domain/types';
import { config } from '@/config/env';
import { getAccessToken } from '@/services/supabase/client';
import { CloudflareTranslationProvider } from '@/services/translation/cloudflare/CloudflareTranslationProvider';
import { siteRepository } from '../repository';
import type { SiteContent, SiteRecord } from '../types';
import { siteLanguages } from '../types';
import { groupJobs, siteContext, siteFields, siteMissingJobs, storeTranslation } from '../i18n/fields';
import { cleanupSiteImages } from './images';

export type SaveState = 'idle' | 'saving' | 'saved' | 'error';

export interface SiteEditorStore {
  record: SiteRecord;
  draft: SiteContent;
  published: SiteContent | null;
  publishedAt: string | null;
  /** El borrador tiene cambios que todavía no se publicaron. */
  dirty: boolean;
  saveState: SaveState;
  saveError: string | null;
  inDatabase: boolean;
  translating: boolean;
  /** Textos que todavía no tienen traducción en algún idioma activo. */
  pending: number;
  translateError: boolean;
  publishing: boolean;
  publishError: string | null;
  justPublished: boolean;
  /** Modifica una copia del borrador: update((d) => { d.brand.name = 'x'; }). */
  update: (fn: (d: SiteContent) => void) => void;
  publish: () => Promise<void>;
  discard: () => Promise<void>;
  translateNow: () => Promise<void>;
}

const Ctx = createContext<SiteEditorStore | null>(null);
export const useSiteEditor = () => {
  const v = useContext(Ctx);
  if (!v) throw new Error('useSiteEditor fuera de SiteEditorProvider');
  return v;
};

const provider = config.translationProvider === 'cloudflare' ? new CloudflareTranslationProvider() : null;
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

function pendingCount(c: SiteContent) {
  const l = siteLanguages(c);
  return siteMissingJobs(c, l.enabled, l.primary).length;
}

export function SiteEditorProvider({ record, children, onLoaded }: { record: SiteRecord; children: ReactNode; onLoaded?: () => void }) {
  const [draft, setDraft] = useState<SiteContent | null>(null);
  const [published, setPublished] = useState<SiteContent | null>(null);
  const [publishedAt, setPublishedAt] = useState<string | null>(null);
  const [inDatabase, setInDatabase] = useState(true);
  const [saveState, setSaveState] = useState<SaveState>('idle');
  const [saveError, setSaveError] = useState<string | null>(null);
  const [translating, setTranslating] = useState(false);
  const [translateError, setTranslateError] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [publishError, setPublishError] = useState<string | null>(null);
  const [justPublished, setJustPublished] = useState(false);
  const latest = useRef<SiteContent | null>(null);
  const saveTimer = useRef<number | undefined>(undefined);
  const trTimer = useRef<number | undefined>(undefined);
  const trRunning = useRef<Promise<void> | null>(null);

  useEffect(() => {
    let alive = true;
    siteRepository.getState(record).then((s) => {
      if (!alive) return;
      const base = s.draft ?? s.published ?? record.content;
      latest.current = base;
      setDraft(base);
      setPublished(s.published);
      setPublishedAt(s.publishedAt);
      setInDatabase(s.inDatabase);
      onLoaded?.();
    });
    return () => {
      alive = false;
      window.clearTimeout(saveTimer.current);
      window.clearTimeout(trTimer.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [record.businessId]);

  const save = useCallback(async () => {
    window.clearTimeout(saveTimer.current);
    if (!latest.current) return;
    setSaveState('saving');
    try {
      await siteRepository.saveDraft(record.businessId, latest.current);
      setSaveState('saved');
      setSaveError(null);
    } catch (e) {
      setSaveState('error');
      setSaveError(e instanceof Error ? e.message : String(e));
    }
  }, [record.businessId]);

  /** Traduce lo que falte y lo guarda en el borrador (sin pisar cambios hechos mientras tanto). */
  const runTranslations = useCallback(async () => {
    if (!provider || !latest.current) return;
    if (trRunning.current) return trRunning.current;
    const p = (async () => {
      const token = await getAccessToken();
      if (!token) return;
      const langs = siteLanguages(latest.current!);
      const groups = groupJobs(siteMissingJobs(latest.current!, langs.enabled, langs.primary));
      if (!groups.length) return;
      setTranslating(true);
      setTranslateError(false);
      const ctx = siteContext(latest.current!);
      let changed = false;
      try {
        for (let i = 0; i < groups.length; i += 3) {
          const results = await Promise.all(
            groups.slice(i, i + 3).map(async (g) => {
              const out = await provider.translate(g.texts, g.from as Locale, g.to as Locale, token, ctx).catch(() => null);
              return { g, out };
            }),
          );
          const next = structuredClone(latest.current!);
          const fields = new Map(siteFields(next).map((f) => [f.id, f]));
          for (const { g, out } of results) {
            if (!out) {
              setTranslateError(true);
              continue;
            }
            const byText = new Map(g.texts.map((t, k) => [t, out[k]]));
            for (const j of g.jobs) {
              const f = fields.get(j.field.id);
              const text = byText.get(j.field.source);
              // Solo si el original no cambió mientras se traducía.
              if (f && text && f.source === j.field.source) {
                storeTranslation(f, g.from as Locale, g.to as Locale, text);
                changed = true;
              }
            }
          }
          latest.current = next;
          setDraft(next);
        }
      } finally {
        setTranslating(false);
        if (changed) await save();
      }
    })();
    trRunning.current = p;
    try {
      await p;
    } finally {
      trRunning.current = null;
    }
  }, [save]);

  const update = useCallback(
    (fn: (d: SiteContent) => void) => {
      if (!latest.current) return;
      const next = structuredClone(latest.current);
      fn(next);
      latest.current = next;
      setDraft(next);
      setJustPublished(false);
      window.clearTimeout(saveTimer.current);
      saveTimer.current = window.setTimeout(save, 900);
      window.clearTimeout(trTimer.current);
      trTimer.current = window.setTimeout(runTranslations, 2500);
    },
    [save, runTranslations],
  );

  const publish = useCallback(async () => {
    if (!latest.current) return;
    setPublishing(true);
    setPublishError(null);
    try {
      window.clearTimeout(trTimer.current);
      if (trRunning.current) await trRunning.current;
      await runTranslations();
      await save();
      const at = await siteRepository.publish(record.businessId);
      const pub = structuredClone(latest.current);
      setPublished(pub);
      setPublishedAt(at);
      setJustPublished(true);
      setInDatabase(true);
      cleanupSiteImages(record.businessId, [pub]).catch(() => {});
    } catch (e) {
      setPublishError(e instanceof Error ? e.message : String(e));
    } finally {
      setPublishing(false);
    }
  }, [record.businessId, runTranslations, save]);

  const discard = useCallback(async () => {
    window.clearTimeout(saveTimer.current);
    window.clearTimeout(trTimer.current);
    try {
      await siteRepository.discardDraft(record.businessId);
    } catch {
      /* si no había borrador no pasa nada */
    }
    const base = published ?? record.content;
    latest.current = base;
    setDraft(base);
    setSaveState('idle');
  }, [published, record]);

  if (!draft) return <div className="ed-loading" aria-busy="true" />;

  const value: SiteEditorStore = {
    record,
    draft,
    published,
    publishedAt,
    dirty: !published || !same(draft, published),
    saveState,
    saveError,
    inDatabase,
    translating,
    pending: pendingCount(draft),
    translateError,
    publishing,
    publishError,
    justPublished,
    update,
    publish,
    discard,
    translateNow: runTranslations,
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

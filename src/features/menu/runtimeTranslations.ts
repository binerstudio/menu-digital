import type { Business, Locale, MenuContent } from '@/domain/types';
import { menuLanguages } from '@/domain/types';
import { config } from '@/config/env';
import { menuFields, missingJobs, storeTranslation } from '@/services/translation/fields';

/**
 * Traducciones de respaldo para el visitante.
 *
 * Las traducciones principales se generan al publicar y quedan en la base de datos.
 * Si a un menú publicado le falta alguna (por ejemplo, el dueño agregó un producto y todavía
 * no se tradujo), se piden a /api/menu-i18n, se aplican al instante y se guardan en este
 * navegador para que no se pierdan al recargar. Si el original cambia, se vuelve a pedir.
 */
type Entry = { src: string; text: string; from: Locale };
const memory = new Map<string, Map<string, Entry>>(); // "<negocio>|<idioma>" → id → traducción
const inflight = new Map<string, Promise<void>>();

const storageKey = (b: string, l: Locale) => `menu.i18n.v3.${b}.${l}`;

function bucket(businessId: string, locale: Locale) {
  const k = `${businessId}|${locale}`;
  let m = memory.get(k);
  if (!m) {
    m = new Map();
    try {
      const raw = localStorage.getItem(storageKey(businessId, locale));
      if (raw) for (const [id, e] of Object.entries(JSON.parse(raw) as Record<string, Entry>)) m.set(id, e);
    } catch {
      /* sin almacenamiento */
    }
    memory.set(k, m);
  }
  return m;
}

function persist(businessId: string, locale: Locale, m: Map<string, Entry>) {
  try {
    localStorage.setItem(storageKey(businessId, locale), JSON.stringify(Object.fromEntries(m)));
  } catch {
    /* lleno o bloqueado: igual quedan en memoria */
  }
}

/** Copia del menú con las traducciones de respaldo ya aplicadas en su caché. */
export function withRuntimeTranslations(content: MenuContent, businessId: string, locale: Locale): MenuContent {
  const m = bucket(businessId, locale);
  if (!m.size) return content;
  const next = structuredClone(content);
  for (const f of menuFields(next)) {
    const e = m.get(f.id);
    if (e && e.src === f.source) storeTranslation(f, e.from, locale, e.text);
  }
  return next;
}

/** ¿Faltan traducciones para este idioma (después de aplicar las de respaldo)? */
export function needsRuntimeTranslations(content: MenuContent, business: Business, locale: Locale) {
  if (config.dataProvider !== 'supabase') return false; // el respaldo necesita el menú publicado en la base
  const merged = withRuntimeTranslations(content, business.id, locale);
  const langs = menuLanguages(content, business);
  if (!langs.enabled.includes(locale)) return false;
  return missingJobs(merged, [locale], langs.primary).length > 0;
}

/** Pide al servidor lo que falta. Devuelve true si llegó algo nuevo. */
export function fetchRuntimeTranslations(businessId: string, locale: Locale, onPart?: () => void): Promise<void> {
  const k = `${businessId}|${locale}`;
  const running = inflight.get(k);
  if (running) return running;
  const p = (async () => {
    try {
      const m = bucket(businessId, locale);
      // Primero una parte chica (lo de arriba del menú + todo lo ya guardado), después el resto en paralelo.
      const part = async (o: number, n: number) => {
        const res = await fetch(`/api/menu-i18n?b=${encodeURIComponent(businessId)}&l=${locale}&o=${o}&n=${n}`);
        if (!res.ok) return 0;
        const data = (await res.json()) as { translations: { id: string; src: string; text: string; from: Locale }[]; stats?: { pending?: number } };
        for (const t of data.translations) m.set(t.id, { src: t.src, text: t.text, from: t.from });
        if (data.translations.length) {
          persist(businessId, locale, m);
          onPart?.();
        }
        return data.stats?.pending ?? 0;
      };
      const total = Math.min(await part(0, 30), 1200);
      const offsets: number[] = [];
      for (let o = 30; o < total; o += 40) offsets.push(o);
      for (let i = 0; i < offsets.length; i += 4) await Promise.all(offsets.slice(i, i + 4).map((o) => part(o, 40).catch(() => 0)));
    } catch {
      /* sin conexión: queda el texto original */
    } finally {
      inflight.delete(k);
    }
  })();
  inflight.set(k, p);
  return p;
}

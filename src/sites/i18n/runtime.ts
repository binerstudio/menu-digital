/**
 * Traducciones de respaldo para el visitante (mismo criterio que los menús):
 * las traducciones se generan al publicar y quedan guardadas en la página. Si falta
 * alguna, se pide a /api/site-i18n, se aplica al instante y se guarda en este navegador.
 * Si el texto original cambia, la traducción guardada deja de valer y se vuelve a pedir.
 */
import type { Locale } from '@/domain/types';
import { siteFields, siteMissingJobs, storeTranslation } from './fields';
import type { SiteContent } from '../types';
import { siteLanguages } from '../types';

type Entry = { src: string; text: string; from: Locale };
const memory = new Map<string, Map<string, Entry>>();
const inflight = new Map<string, Promise<boolean>>();
const key = (b: string, l: Locale) => `site.i18n.v1.${b}.${l}`;

function bucket(b: string, l: Locale) {
  const k = `${b}|${l}`;
  let m = memory.get(k);
  if (!m) {
    m = new Map();
    try {
      const raw = localStorage.getItem(key(b, l));
      if (raw) for (const [id, e] of Object.entries(JSON.parse(raw) as Record<string, Entry>)) m.set(id, e);
    } catch {
      /* sin almacenamiento */
    }
    memory.set(k, m);
  }
  return m;
}

/** Copia del sitio con las traducciones de respaldo aplicadas (solo las que siguen al día). */
export function withRuntime(content: SiteContent, businessId: string, locale: Locale): SiteContent {
  const m = bucket(businessId, locale);
  if (!m.size) return content;
  const next = structuredClone(content);
  for (const f of siteFields(next)) {
    const e = m.get(f.id);
    if (e && e.src === f.source && !next.manual?.[f.id]?.[locale]) storeTranslation(f, e.from, locale, e.text);
  }
  return next;
}

export function missingFor(content: SiteContent, locale: Locale) {
  const langs = siteLanguages(content);
  if (!langs.enabled.includes(locale)) return 0;
  return siteMissingJobs(content, [locale], langs.primary).length;
}

const listeners = new Map<string, Set<() => void>>();
const FIRST = 30; // primer pedido chico: el inicio de la página se traduce primero
const STEP = 40;  // el resto, en partes en paralelo

/**
 * Pide al servidor lo que falta, en partes: cada parte se aplica apenas llega (onPart).
 * Devuelve true si llegó algo nuevo.
 */
export function fetchRuntime(businessId: string, locale: Locale, onPart?: () => void): Promise<boolean> {
  const k = `${businessId}|${locale}`;
  if (onPart) {
    if (!listeners.has(k)) listeners.set(k, new Set());
    listeners.get(k)!.add(onPart);
  }
  const running = inflight.get(k);
  if (running) return running;
  const p = (async () => {
    let got = false;
    const m = bucket(businessId, locale);
    const part = async (o: number, n: number) => {
      const res = await fetch(`/api/site-i18n?b=${encodeURIComponent(businessId)}&l=${locale}&o=${o}&n=${n}`);
      if (!res.ok) return null;
      const data = (await res.json()) as { translations: { id: string; src: string; text: string; from: Locale }[]; stats?: { pending?: number } };
      for (const t of data.translations) m.set(t.id, { src: t.src, text: t.text, from: t.from });
      if (data.translations.length) {
        got = true;
        try {
          localStorage.setItem(key(businessId, locale), JSON.stringify(Object.fromEntries(m)));
        } catch {
          /* lleno: queda en memoria */
        }
        listeners.get(k)?.forEach((fn) => fn());
      }
      return data.stats?.pending ?? 0;
    };
    try {
      const total = Math.min((await part(0, FIRST)) ?? 0, 600);
      const offsets: number[] = [];
      for (let o = FIRST; o < total; o += STEP) offsets.push(o);
      for (let i = 0; i < offsets.length; i += 4) await Promise.all(offsets.slice(i, i + 4).map((o) => part(o, STEP).catch(() => null)));
    } catch {
      /* sin conexión: se muestran los originales */
    } finally {
      inflight.delete(k);
      listeners.delete(k);
    }
    return got;
  })();
  inflight.set(k, p);
  return p;
}

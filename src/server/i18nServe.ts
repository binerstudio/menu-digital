/**
 * Respuesta común de /api/menu-i18n y /api/site-i18n.
 * 1) Lo que ya se tradujo antes (memoria en la base) vuelve al instante, todo junto.
 * 2) Lo que falta se traduce por partes (en paralelo desde el navegador) y queda guardado
 *    en la memoria (base) y en la caché del borde de Cloudflare.
 */
import type { Job } from '../services/translation/fields';
import { aiTranslateMany, lastAiError, newBudget, type AiEnv } from './aiTranslate';
import { loadCache, saveCache } from './i18nCache';
import type { RsEnv } from './rs';

type Row = { id: string; src: string; text: string; from: string };
export type Env = AiEnv & RsEnv;
export interface Ctx { waitUntil?: (p: Promise<unknown>) => void }

async function sha(text: string) {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, 32);
}

export async function serveTranslations(opts: {
  env: Env; ctx?: Ctx; b: string; kind: 'menu' | 'site'; l: string; all: Job[]; o: number; n: number; context: string;
}) {
  const { env, ctx, b, kind, l, all, o, n, context } = opts;
  const saved = await loadCache(b, kind, l);
  const bySaved = new Map(saved.map((r) => [r.field_id, r]));
  const valid = (j: Job) => {
    const r = bySaved.get(j.field.id);
    return r && r.src === j.field.source ? r : undefined;
  };
  // En el primer pedido van juntas todas las que ya estaban guardadas.
  const known: Row[] = o === 0 ? all.flatMap((j) => { const r = valid(j); return r ? [{ id: j.field.id, src: r.src, text: r.text, from: r.from_locale }] : []; }) : [];
  const slice = all.slice(o, o + n);
  const todo = slice.filter((j) => !valid(j));
  const uncached = all.filter((j) => !valid(j)).length;
  if (!todo.length) return { translations: known, more: all.length > o + slice.length, stats: { pending: all.length, uncached, translated: 0, cached: true } };

  // Caché del borde para esta parte (mismos textos → misma clave).
  const key = await sha(`${kind}|${b}|${l}|${todo.map((j) => `${j.field.id}=${j.from}:${j.field.source}`).join('\n')}`);
  const cacheKey = new Request(`https://i18n.cache/${kind}/${b}/${l}/${key}`);
  const cache = (globalThis as unknown as { caches?: { default?: Cache } }).caches?.default;
  const hit = cache ? await cache.match(cacheKey).catch(() => undefined) : undefined;
  let fresh: Row[];
  if (hit) fresh = ((await hit.json()) as { translations: Row[] }).translations;
  else {
    const budget = newBudget();
    fresh = [];
    const byFrom = new Map<string, Job[]>();
    for (const j of todo) byFrom.set(j.from, [...(byFrom.get(j.from) ?? []), j]);
    await Promise.all([...byFrom].map(async ([from, group]) => {
      const texts = [...new Set(group.map((j) => j.field.source))];
      const out = await aiTranslateMany(env, texts, from, l, budget, context);
      const byText = new Map(texts.map((t, i) => [t, out[i]]));
      for (const j of group) {
        const text = byText.get(j.field.source);
        if (text) fresh.push({ id: j.field.id, src: j.field.source, text, from });
      }
    }));
    if (cache && fresh.length === todo.length) {
      await cache.put(cacheKey, new Response(JSON.stringify({ translations: fresh }), { headers: { 'content-type': 'application/json', 'cache-control': `public, max-age=${30 * 86400}` } })).catch(() => undefined);
    }
  }
  // Queda en la memoria para todos los visitantes (sin hacer esperar a este).
  const save = saveCache(env, b, kind, l, fresh);
  if (ctx?.waitUntil) ctx.waitUntil(save);
  else await save;
  const inSlice = slice.flatMap((j) => { const r = valid(j); return r && o !== 0 ? [{ id: j.field.id, src: r.src, text: r.text, from: r.from_locale }] : []; });
  return {
    translations: [...known, ...inSlice, ...fresh],
    more: all.length > o + slice.length,
    stats: { pending: all.length, uncached, translated: fresh.length, error: lastAiError || undefined },
  };
}

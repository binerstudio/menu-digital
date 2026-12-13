/**
 * Traducciones de respaldo para las PÁGINAS WEB (mismo motor que /api/menu-i18n).
 * GET /api/site-i18n?b=<negocio>&l=<idioma>&o=<desde>
 * Solo traduce textos de la versión PUBLICADA de ese negocio (o de su demostración):
 * nadie puede usarlo para traducir textos propios. Sin sesión, con tope de llamadas a la IA.
 */
import { PUBLIC_CONFIG } from '../../src/config/public';
import { siteContext, siteMissingJobs } from '../../src/sites/i18n/fields';
import { normalizeSite } from '../../src/sites/normalize';
import { siteLanguages, type SiteContent } from '../../src/sites/types';
import { aurea } from '../../src/sites/data/aurea';
import { pulso } from '../../src/sites/data/pulso';
import { barro } from '../../src/sites/data/barro';
import { AI_LANGS, aiTranslateMany, lastAiError, newBudget, type AiEnv } from '../../src/server/aiTranslate';
import type { Locale } from '../../src/domain/types';

const DEMOS: Record<string, SiteContent> = Object.fromEntries([aurea, pulso, barro].map((s) => [s.businessId, s.content]));
const MAX_TEXTS = 150;
const CACHE_DAYS = 30;

async function sha(text: string) {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, 32);
}

export const onRequestGet = async ({ request, env }: { request: Request; env: AiEnv }) => {
  const url = new URL(request.url);
  const b = url.searchParams.get('b') ?? '';
  const l = url.searchParams.get('l') ?? '';
  if (!/^[\w-]{1,64}$/.test(b) || !AI_LANGS.has(l)) return json({ error: 'bad_request' }, 400);
  if (!env.AI) return json({ error: 'ai_binding_missing' }, 500);

  let content: SiteContent | null = null;
  try {
    const headers = { apikey: PUBLIC_CONFIG.supabaseKey, authorization: `Bearer ${PUBLIC_CONFIG.supabaseKey}` };
    const res = await fetch(`${PUBLIC_CONFIG.supabaseUrl}/rest/v1/site_versions?business_id=eq.${b}&status=eq.published&select=content`, { headers });
    if (res.ok) content = ((await res.json()) as { content: SiteContent }[])[0]?.content ?? null;
  } catch {
    /* tabla todavía no creada: se usa la demostración */
  }
  content ??= DEMOS[b] ?? null;
  if (!content) return json({ locale: l, translations: [] });
  content = normalizeSite(content);

  const langs = siteLanguages(content);
  if (!langs.enabled.includes(l as Locale)) return json({ locale: l, translations: [] });
  const all = siteMissingJobs(content, [l as Locale], langs.primary);
  const offset = Math.max(0, Math.min(5000, Number(url.searchParams.get('o')) || 0));
  const count = Math.max(1, Math.min(MAX_TEXTS, Number(url.searchParams.get('n')) || MAX_TEXTS));
  const jobs = all.slice(offset, offset + count);
  if (!jobs.length) return json({ locale: l, translations: [], more: false, stats: { pending: all.length, translated: 0 } });

  // Caché del servidor (gratis, de Cloudflare): los mismos textos no se vuelven a traducir para cada visitante.
  // La clave depende de los textos originales: si el dueño cambia algo, la clave cambia sola.
  const id = await sha(`${b}|${l}|${jobs.map((j) => `${j.field.id}=${j.from}:${j.field.source}`).join('\n')}`);
  const cacheKey = new Request(`https://site-i18n.cache/${b}/${l}/${id}`);
  const cache = (globalThis as unknown as { caches?: { default?: Cache } }).caches?.default;
  const hit = cache ? await cache.match(cacheKey).catch(() => undefined) : undefined;
  if (hit) {
    const data = (await hit.json()) as { translations: unknown[] };
    return json({ locale: l, translations: data.translations, more: all.length > offset + jobs.length, stats: { pending: all.length, translated: data.translations.length, cached: true } }, 200, { 'cache-control': 'no-store' });
  }

  const budget = newBudget();
  const results: { id: string; src: string; text: string; from: string }[] = [];
  // Por idioma de origen, y cada texto distinto una sola vez.
  const byFrom = new Map<string, typeof jobs>();
  for (const j of jobs) byFrom.set(j.from, [...(byFrom.get(j.from) ?? []), j]);
  for (const [from, group] of byFrom) {
    const texts = [...new Set(group.map((j) => j.field.source))];
    const out = await aiTranslateMany(env, texts, from, l, budget, siteContext(content));
    const byText = new Map(texts.map((t, i) => [t, out[i]]));
    for (const j of group) {
      const text = byText.get(j.field.source);
      if (text) results.push({ id: j.field.id, src: j.field.source, text, from });
    }
  }
  const stats = { pending: all.length, translated: results.length, error: lastAiError || undefined };
  // Solo se guarda si se tradujo todo lo pedido (un fallo no queda guardado).
  if (cache && results.length === jobs.length) {
    await cache.put(cacheKey, new Response(JSON.stringify({ translations: results }), { headers: { 'content-type': 'application/json', 'cache-control': `public, max-age=${CACHE_DAYS * 86400}` } })).catch(() => undefined);
  }
  return json({ locale: l, translations: results, more: all.length > offset + jobs.length, stats }, 200, { 'cache-control': 'no-store' });
};

function json(data: unknown, status = 200, extra: Record<string, string> = {}) {
  return new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8', ...extra } });
}

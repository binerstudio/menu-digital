/**
 * GET /api/menu-i18n?b=<negocio>&l=<idioma> — Cloudflare Pages Function.
 *
 * Traductor de respaldo para VISITANTES: si al menú publicado le falta la traducción
 * de algún texto al idioma elegido (por ejemplo, un producto nuevo todavía no traducido
 * al publicar), lo traduce con la IA de Cloudflare y lo devuelve.
 *
 * - Solo traduce textos del menú publicado de ese negocio (lo lee él mismo de Supabase),
 *   así no puede usarse como traductor libre.
 * - Cada texto traducido se guarda en la caché de Cloudflare para no volver a gastar
 *   en él, y el navegador del visitante también lo guarda.
 * - El texto original del dueño no se modifica.
 */
import { PUBLIC_CONFIG } from '../../src/config/public';
import { missingJobs, type Job } from '../../src/services/translation/fields';
import { AI_LANGS, aiTranslateMany, lastAiError, sha256, type AiEnv } from '../../src/server/aiTranslate';
import type { Locale, MenuContent } from '../../src/domain/types';

const MAX_TEXTS = 400;

export const onRequestGet = async ({ request, env, waitUntil }: { request: Request; env: AiEnv; waitUntil: (p: Promise<unknown>) => void }) => {
  const url = new URL(request.url);
  const b = url.searchParams.get('b') ?? '';
  const l = url.searchParams.get('l') ?? '';
  if (!/^[\w-]{1,64}$/.test(b) || !AI_LANGS.has(l)) return json({ error: 'bad_request' }, 400);
  if (!env.AI) return json({ error: 'ai_binding_missing' }, 500);

  const headers = { apikey: PUBLIC_CONFIG.supabaseKey, authorization: `Bearer ${PUBLIC_CONFIG.supabaseKey}` };
  const base = `${PUBLIC_CONFIG.supabaseUrl}/rest/v1`;
  const [bizRes, verRes] = await Promise.all([
    fetch(`${base}/menu_businesses?id=eq.${b}&select=source_locale`, { headers }),
    fetch(`${base}/menu_versions?business_id=eq.${b}&status=eq.published&select=content`, { headers }),
  ]);
  if (!bizRes.ok || !verRes.ok) return json({ error: 'db' }, 502);
  const biz = (await bizRes.json()) as { source_locale: Locale }[];
  const ver = (await verRes.json()) as { content: MenuContent }[];
  if (!biz[0] || !ver[0]) return json({ locale: l, translations: [] });

  const jobs = missingJobs(ver[0].content, [l as Locale], biz[0].source_locale).slice(0, MAX_TEXTS);
  const cache = typeof caches !== 'undefined' ? (caches as unknown as { default: Cache }).default : null;
  const keyFor = async (j: Job) => new Request(`https://menu-i18n.internal/v2/${j.from}/${j.to}/${await sha256(j.field.source)}`);

  const results: { id: string; src: string; text: string; from: string }[] = [];
  const misses: Job[] = [];
  for (const j of jobs) {
    let hit: string | null = null;
    try {
      const r = cache ? await cache.match(await keyFor(j)) : undefined;
      if (r) hit = await r.text();
    } catch {
      /* sin caché */
    }
    if (hit) results.push({ id: j.field.id, src: j.field.source, text: hit, from: j.from });
    else misses.push(j);
  }

  // Traducir lo que no estaba en caché, agrupado por idioma de origen.
  const byFrom = new Map<string, Job[]>();
  for (const j of misses) byFrom.set(j.from, [...(byFrom.get(j.from) ?? []), j]);
  for (const [from, group] of byFrom) {
    const out = await aiTranslateMany(env, group.map((j) => j.field.source), from, l);
    group.forEach((j, i) => {
      const text = out[i];
      if (!text) return;
      results.push({ id: j.field.id, src: j.field.source, text, from });
      if (cache)
        waitUntil(
          (async () => {
            try {
              await cache.put(await keyFor(j), new Response(text, { headers: { 'cache-control': 'public, max-age=31536000' } }));
            } catch {
              /* sin caché */
            }
          })(),
        );
    });
  }

  const stats = { pending: jobs.length, fromCache: jobs.length - misses.length, translated: results.length, error: lastAiError || undefined };
  return json({ locale: l, translations: results, stats }, 200, { 'cache-control': 'no-store' });
};

function json(data: unknown, status = 200, extra: Record<string, string> = {}) {
  return new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8', ...extra } });
}

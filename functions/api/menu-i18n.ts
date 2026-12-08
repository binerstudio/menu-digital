/**
 * GET /api/menu-i18n?b=<negocio>&l=<idioma> — Cloudflare Pages Function.
 *
 * Traductor de respaldo para VISITANTES: si al menú publicado le falta la traducción
 * de algún texto al idioma elegido (por ejemplo, un producto nuevo todavía no traducido
 * al publicar), lo traduce con la IA de Cloudflare y lo devuelve.
 *
 * - Solo traduce textos del menú publicado de ese negocio (lo lee él mismo de Supabase),
 *   así no puede usarse como traductor libre.
 * - El navegador del visitante guarda lo recibido. Lo definitivo queda en la base de datos
 *   cuando el dueño publica (ahí se traduce todo una sola vez).
 * - El texto original del dueño no se modifica.
 */
import { PUBLIC_CONFIG } from '../../src/config/public';
import { missingJobs, type Job } from '../../src/services/translation/fields';
import { AI_LANGS, aiTranslateMany, lastAiError, newBudget, type AiEnv } from '../../src/server/aiTranslate';
import type { Locale, MenuContent } from '../../src/domain/types';

/** Textos por pedido (≈ 6 llamadas a la IA, dentro del límite del plan gratis). */
const MAX_TEXTS = 150;

export const onRequestGet = async ({ request, env }: { request: Request; env: AiEnv }) => {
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

  const langs = ver[0].content.languages;
  if (langs?.enabled?.length && !langs.enabled.includes(l as Locale)) return json({ locale: l, translations: [] });
  const all = missingJobs(ver[0].content, [l as Locale], langs?.primary ?? biz[0].source_locale);
  // Por pedido se traduce una tanda; si quedan textos, el navegador vuelve a pedir.
  const offset = Math.max(0, Math.min(5000, Number(url.searchParams.get('o')) || 0));
  const jobs = all.slice(offset, offset + MAX_TEXTS);
  const budget = newBudget();
  const results: { id: string; src: string; text: string; from: string }[] = [];
  const byFrom = new Map<string, Job[]>();
  for (const j of jobs) byFrom.set(j.from, [...(byFrom.get(j.from) ?? []), j]);
  for (const [from, group] of byFrom) {
    const out = await aiTranslateMany(env, group.map((j) => j.field.source), from, l, budget, businessContext(ver[0].content));
    group.forEach((j, i) => out[i] && results.push({ id: j.field.id, src: j.field.source, text: out[i], from }));
  }

  const stats = { pending: all.length, translated: results.length, error: lastAiError || undefined };
  return json({ locale: l, translations: results, more: all.length > offset + jobs.length, stats }, 200, { 'cache-control': 'no-store' });
};

function json(data: unknown, status = 200, extra: Record<string, string> = {}) {
  return new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8', ...extra } });
}

/** Nombre y frase del negocio, para que la IA entienda de qué tipo de local se trata. */
function businessContext(m: MenuContent) {
  return [m.branding?.name, m.info?.tagline].filter(Boolean).join(' — ');
}

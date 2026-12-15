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
import { ALL_DEMO_SITES as DEMO_SITES } from '../../src/sites/data/all';
import { AI_LANGS } from '../../src/server/aiTranslate';
import { serveTranslations, type Ctx, type Env } from '../../src/server/i18nServe';
import type { Locale } from '../../src/domain/types';

// Las 7 demostraciones (si todavía no están en la base, se traducen desde el código).
const DEMOS: Record<string, SiteContent> = Object.fromEntries(DEMO_SITES.map((s) => [s.businessId, s.content]));
const MAX_TEXTS = 150;

export const onRequestGet = async ({ request, env, waitUntil }: { request: Request; env: Env; waitUntil?: Ctx['waitUntil'] }) => {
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
  const o = Math.max(0, Math.min(5000, Number(url.searchParams.get('o')) || 0));
  const n = Math.max(1, Math.min(MAX_TEXTS, Number(url.searchParams.get('n')) || MAX_TEXTS));
  const out = await serveTranslations({ env, ctx: { waitUntil }, b, kind: 'site', l, all, o, n, context: siteContext(content) });
  return json({ locale: l, ...out }, 200, { 'cache-control': 'no-store' });
};

function json(data: unknown, status = 200, extra: Record<string, string> = {}) {
  return new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8', ...extra } });
}

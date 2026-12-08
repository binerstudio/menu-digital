/**
 * POST /api/translate — Cloudflare Pages Function.
 * Traduce textos con Workers AI (modelo m2m100, gratis dentro del cupo diario de Cloudflare).
 *
 * Seguridad: solo acepta pedidos de un dueño con sesión válida de Supabase
 * (así nadie puede gastar el cupo desde afuera).
 *
 * Requiere el binding de Workers AI llamado "AI" (definido en wrangler.jsonc).
 */
import { PUBLIC_CONFIG } from '../../src/config/public';
import { AI_LANGS, aiTranslateMany, lastAiError, type AiEnv } from '../../src/server/aiTranslate';

export const onRequestPost = async ({ request, env }: { request: Request; env: AiEnv }) => {
  const auth = request.headers.get('authorization') ?? '';
  if (!(await validSession(auth))) return json({ error: 'unauthorized' }, 401);

  let body: { texts?: unknown; from?: unknown; to?: unknown; context?: unknown };
  try {
    body = await request.json();
  } catch {
    return json({ error: 'bad_json' }, 400);
  }
  const { texts, from, to } = body;
  if (!Array.isArray(texts) || texts.length > 40 || !texts.every((t) => typeof t === 'string' && t.length <= 600))
    return json({ error: 'bad_texts' }, 400);
  if (typeof from !== 'string' || typeof to !== 'string' || !AI_LANGS.has(from) || !AI_LANGS.has(to))
    return json({ error: 'bad_lang' }, 400);
  if (!env.AI) return json({ error: 'ai_binding_missing' }, 500);

  const context = typeof body.context === 'string' ? body.context.slice(0, 300) : '';
  const translations = await aiTranslateMany(env, texts as string[], from, to, undefined, context);
  if (translations.every((t) => !t)) return json({ error: 'ai_failed', detail: lastAiError }, 502);
  return json({ translations });
};

async function validSession(auth: string) {
  if (!auth.startsWith('Bearer ') || !PUBLIC_CONFIG.supabaseUrl) return false;
  const res = await fetch(`${PUBLIC_CONFIG.supabaseUrl}/auth/v1/user`, {
    headers: { authorization: auth, apikey: PUBLIC_CONFIG.supabaseKey },
  });
  return res.ok;
}

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json' } });
}

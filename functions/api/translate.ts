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

interface Env {
  AI: { run: (model: string, input: Record<string, unknown>) => Promise<{ translated_text?: string }> };
}

const LANGS = new Set(['he', 'en', 'ru', 'es', 'fr', 'ar']);
const MODEL = '@cf/meta/m2m100-1.2b';

export const onRequestPost = async ({ request, env }: { request: Request; env: Env }) => {
  const auth = request.headers.get('authorization') ?? '';
  if (!(await validSession(auth))) return json({ error: 'unauthorized' }, 401);

  let body: { texts?: unknown; from?: unknown; to?: unknown };
  try {
    body = await request.json();
  } catch {
    return json({ error: 'bad_json' }, 400);
  }
  const { texts, from, to } = body;
  if (!Array.isArray(texts) || texts.length > 40 || !texts.every((t) => typeof t === 'string' && t.length <= 600))
    return json({ error: 'bad_texts' }, 400);
  if (typeof from !== 'string' || typeof to !== 'string' || !LANGS.has(from) || !LANGS.has(to))
    return json({ error: 'bad_lang' }, 400);
  if (!env.AI) return json({ error: 'ai_binding_missing' }, 500);

  const translations: string[] = [];
  for (let i = 0; i < texts.length; i += 8) {
    const chunk = texts.slice(i, i + 8) as string[];
    const out = await Promise.all(
      chunk.map(async (text) => {
        if (!text.trim()) return text;
        try {
          const r = await env.AI.run(MODEL, { text, source_lang: from, target_lang: to });
          return (r.translated_text ?? '').trim() || text;
        } catch {
          return '';
        }
      }),
    );
    translations.push(...out);
  }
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

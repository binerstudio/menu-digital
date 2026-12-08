/**
 * Traducción con Workers AI (IA de Cloudflare, modelo m2m100), usada por las
 * Cloudflare Functions. Gratis dentro del cupo diario de Cloudflare.
 */
export interface AiEnv {
  AI: { run: (model: string, input: Record<string, unknown>) => Promise<{ translated_text?: string }> };
}

export const AI_LANGS = new Set(['he', 'en', 'ru', 'es', 'fr', 'ar']);
const MODEL = '@cf/meta/m2m100-1.2b';

/** Traduce varios textos (de a 8 en paralelo). Devuelve '' en los que fallen. */
export async function aiTranslateMany(env: AiEnv, texts: string[], from: string, to: string): Promise<string[]> {
  const out: string[] = [];
  for (let i = 0; i < texts.length; i += 8) {
    const chunk = texts.slice(i, i + 8);
    out.push(
      ...(await Promise.all(
        chunk.map(async (text) => {
          if (!text.trim()) return text;
          try {
            const r = await env.AI.run(MODEL, { text, source_lang: from, target_lang: to });
            return (r.translated_text ?? '').trim();
          } catch {
            return '';
          }
        }),
      )),
    );
  }
  return out;
}

export async function sha256(s: string) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

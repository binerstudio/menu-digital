/**
 * Traducción con Workers AI (IA de Cloudflare), usada por las Cloudflare Functions.
 * Mismo servicio y mismo cupo diario gratuito de Cloudflare; no requiere cuentas ni claves extra.
 *
 * 1) Modelo de lenguaje (Llama 3.3 70B): traduce sabiendo que son textos de un menú o catálogo,
 *    respeta nombres propios y da resultados naturales en hebreo y árabe.
 * 2) Si falla, respaldo con m2m100 (traductor clásico) texto por texto.
 */
export interface AiEnv {
  AI: { run: (model: string, input: Record<string, unknown>) => Promise<{ translated_text?: string; response?: unknown }> };
}

export const AI_LANGS = new Set(['he', 'en', 'ru', 'es', 'fr', 'ar']);

const LLM_MODEL = '@cf/meta/llama-3.3-70b-instruct-fp8-fast';
const MT_MODEL = '@cf/meta/m2m100-1.2b';
const NAMES: Record<string, string> = {
  he: 'Hebrew', en: 'English', ru: 'Russian', es: 'Spanish', fr: 'French', ar: 'Modern Standard Arabic',
};

/** Traduce varios textos. Devuelve '' en los que no se pudo. */
export async function aiTranslateMany(env: AiEnv, texts: string[], from: string, to: string): Promise<string[]> {
  const out: string[] = [];
  for (let i = 0; i < texts.length; i += 25) {
    const chunk = texts.slice(i, i + 25);
    const llm = await llmTranslate(env, chunk, from, to).catch(() => null);
    out.push(...(llm ?? (await mtTranslate(env, chunk, from, to))));
  }
  return out;
}

async function llmTranslate(env: AiEnv, texts: string[], from: string, to: string): Promise<string[] | null> {
  const system = [
    `You are a professional translator for restaurant menus and shop catalogs.`,
    `Translate each item of the JSON array from ${NAMES[from]} to ${NAMES[to]}.`,
    `Items are category names, product names, short product descriptions, size/option labels and short shop notices.`,
    `Translate food and product terms naturally, the way a local menu would write them.`,
    `Keep brand names, proper nouns, numbers, prices, times and emojis unchanged. Do not add explanations.`,
    `Answer ONLY with a JSON array of strings with exactly ${texts.length} items, in the same order.`,
  ].join(' ');
  const r = await env.AI.run(LLM_MODEL, {
    messages: [
      { role: 'system', content: system },
      { role: 'user', content: JSON.stringify(texts) },
    ],
    max_tokens: 3000,
    temperature: 0.1,
  });
  const raw = typeof r.response === 'string' ? r.response : JSON.stringify(r.response ?? '');
  const start = raw.indexOf('[');
  const end = raw.lastIndexOf(']');
  if (start < 0 || end <= start) return null;
  const arr = JSON.parse(raw.slice(start, end + 1));
  if (!Array.isArray(arr) || arr.length !== texts.length || !arr.every((x) => typeof x === 'string')) return null;
  return arr.map((x: string) => x.trim());
}

async function mtTranslate(env: AiEnv, texts: string[], from: string, to: string): Promise<string[]> {
  const out: string[] = [];
  for (let i = 0; i < texts.length; i += 8) {
    out.push(
      ...(await Promise.all(
        texts.slice(i, i + 8).map(async (text) => {
          try {
            const r = await env.AI.run(MT_MODEL, { text, source_lang: from, target_lang: to });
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

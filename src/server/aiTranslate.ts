/**
 * Traducción con Workers AI (IA de Cloudflare), usada por las Cloudflare Functions.
 * Mismo servicio y mismo cupo diario gratuito de Cloudflare; no requiere cuentas ni claves extra.
 *
 * 1) Modelo de lenguaje (Llama 4 Scout; respaldo Llama 3.3 70B): traduce sabiendo que son textos de un menú o catálogo,
 *    respeta nombres propios y da resultados naturales en hebreo y árabe.
 * 2) Si falla, respaldo con m2m100 (traductor clásico) texto por texto.
 */
export interface AiEnv {
  AI: { run: (model: string, input: Record<string, unknown>) => Promise<{ translated_text?: string; response?: unknown }> };
}

/** Último error de la IA (para diagnóstico en las respuestas). */
export let lastAiError = '';

export const AI_LANGS = new Set(['he', 'en', 'ru', 'es', 'fr', 'ar']);

/**
 * Modelos en orden de preferencia (elegidos comparando traducciones reales de los menús):
 * Llama 4 Scout traduce mejor los 6 idiomas, sobre todo árabe y hebreo; Llama 3.3 queda de respaldo.
 */
const LLM_MODELS = ['@cf/meta/llama-4-scout-17b-16e-instruct', '@cf/meta/llama-3.3-70b-instruct-fp8-fast'];
const MT_MODEL = '@cf/meta/m2m100-1.2b';
const NAMES: Record<string, string> = {
  he: 'Hebrew', en: 'English', ru: 'Russian', es: 'Spanish', fr: 'French', ar: 'Modern Standard Arabic',
};

/**
 * Cupo de llamadas a la IA por pedido. El plan gratis de Cloudflare permite 50 subpedidos
 * por invocación; se reserva margen para las consultas a Supabase.
 */
export interface Budget { left: number }
export const newBudget = (): Budget => ({ left: 40 });

/** Traduce varios textos (tandas de 25, hasta 3 en paralelo). Devuelve '' en los que no se pudo. */
export async function aiTranslateMany(env: AiEnv, texts: string[], from: string, to: string, budget: Budget = newBudget(), context = ''): Promise<string[]> {
  const chunks: string[][] = [];
  for (let i = 0; i < texts.length; i += 25) chunks.push(texts.slice(i, i + 25));
  const results: string[][] = new Array(chunks.length);
  for (let i = 0; i < chunks.length; i += 3) {
    await Promise.all(chunks.slice(i, i + 3).map(async (chunk, k) => (results[i + k] = await translateChunk(env, chunk, from, to, budget, context))));
  }
  return results.flat();
}

async function translateChunk(env: AiEnv, texts: string[], from: string, to: string, budget: Budget, context: string): Promise<string[]> {
  const out = (await llmTranslate(env, texts, from, to, budget, context).catch((e) => ((lastAiError = `llm: ${String(e?.message ?? e)}`), null))) ?? (await mtTranslate(env, texts, from, to, budget));
  // Control de calidad: textos vacíos o con letras de un alfabeto ajeno se reintentan.
  const bad = out.map((t, i) => (!t || wrongScript(texts[i], t, to) ? i : -1)).filter((i) => i >= 0);
  if (bad.length) {
    const retry = (await llmTranslate(env, bad.map((i) => texts[i]), from, to, budget, context).catch(() => null)) ?? [];
    for (const [k, i] of bad.entries()) {
      const candidate = retry[k];
      if (candidate && !wrongScript(texts[i], candidate, to)) out[i] = candidate;
      else {
        const [mt] = await mtTranslate(env, [texts[i]], from, to, budget);
        out[i] = mt && !wrongScript(texts[i], mt, to) ? mt : '';
      }
    }
  }
  return out;
}

const SCRIPTS: Record<string, RegExp> = {
  he: /[\u0590-\u05FF]/,
  ar: /[\u0600-\u06FF]/,
  ru: /[\u0400-\u04FF]/,
  // Alfabetos que nunca corresponden a estos 6 idiomas (fallas del modelo).
  cjk: /[\u3040-\u30FF\u3400-\u9FFF\uAC00-\uD7AF\u1100-\u11FF]/,
  other: /[\u0370-\u03FF\u0900-\u097F\u0E00-\u0E7F]/,
};
/** ¿La traducción tiene letras de un alfabeto que no es el del idioma destino ni estaba en el original? */
function wrongScript(source: string, output: string, to: string) {
  return Object.entries(SCRIPTS).some(([lang, re]) => lang !== to && re.test(output) && !re.test(source));
}

async function llmTranslate(env: AiEnv, texts: string[], from: string, to: string, budget: Budget, context: string): Promise<string[] | null> {
  for (const model of LLM_MODELS) {
    const r = await llmTranslateWith(model, env, texts, from, to, budget, context).catch((e) => ((lastAiError = `${model}: ${String(e?.message ?? e)}`), null));
    if (r) return r;
  }
  return null;
}

async function llmTranslateWith(model: string, env: AiEnv, texts: string[], from: string, to: string, budget: Budget, context: string): Promise<string[] | null> {
  if (budget.left <= 0) return null;
  budget.left--;
  const system = [
    `You are a professional translator for restaurant menus and shop catalogs.`,
    `Translate each item of the JSON array from ${NAMES[from]} to ${NAMES[to]}.`,
    `Items are category names, product names, short product descriptions, size/option labels and short shop notices.`,
    context ? `The business is: ${context.slice(0, 300)}. Use this to understand the items (e.g. "patties" in a burger place are burger patties).` : '',
    `Translate food and product terms naturally, the way a local menu would write them.`,
    `Keep brand names, proper nouns, numbers, prices, times and emojis unchanged. Keep placeholders in curly braces like {n} or {name} exactly as they are. Do not add explanations.`,
    `Answer ONLY with a JSON array of strings with exactly ${texts.length} items, in the same order.`,
  ].join(' ');
  const r = await env.AI.run(model, {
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

async function mtTranslate(env: AiEnv, texts: string[], from: string, to: string, budget: Budget): Promise<string[]> {
  const out: string[] = [];
  for (let i = 0; i < texts.length; i += 8) {
    out.push(
      ...(await Promise.all(
        texts.slice(i, i + 8).map(async (text) => {
          if (budget.left <= 0) return '';
          budget.left--;
          try {
            const r = await env.AI.run(MT_MODEL, { text, source_lang: from, target_lang: to });
            return (r.translated_text ?? '').trim();
          } catch (e) {
            lastAiError = `mt: ${String((e as Error)?.message ?? e)}`;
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

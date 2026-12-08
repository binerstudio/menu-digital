import type { Locale } from '@/domain/types';
import type { TranslationProvider } from '../TranslationProvider';

/**
 * Llama a /api/translate (Cloudflare Pages Function con Workers AI).
 * Envía el token de sesión del dueño: el endpoint rechaza pedidos sin sesión válida.
 */
export class CloudflareTranslationProvider implements TranslationProvider {
  readonly configured = true;

  async translate(texts: string[], from: Locale, to: Locale, token?: string, context?: string): Promise<string[]> {
    const out: string[] = [];
    // En tandas para no superar límites del endpoint.
    for (let i = 0; i < texts.length; i += 40) {
      const batch = texts.slice(i, i + 40);
      const res = await fetch('/api/translate', {
        method: 'POST',
        headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}) },
        body: JSON.stringify({ texts: batch, from, to, context }),
      });
      if (!res.ok) throw new Error(`translate ${res.status}`);
      const data = (await res.json()) as { translations: string[] };
      out.push(...data.translations);
    }
    return out;
  }
}

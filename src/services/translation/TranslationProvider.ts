import type { Locale } from '@/domain/types';

/**
 * Proveedor de traducción automática. La clave o el modelo viven en el servidor
 * (functions/api/translate.ts, IA de Cloudflare); el navegador solo llama a ese endpoint.
 */
export interface TranslationProvider {
  readonly configured: boolean;
  /** Devuelve las traducciones en el mismo orden que `texts`. */
  translate(texts: string[], from: Locale, to: Locale, token?: string, context?: string): Promise<string[]>;
}

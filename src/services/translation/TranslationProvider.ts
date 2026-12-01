import type { Locale } from '@/domain/types';

/**
 * Proveedor de traducción automática (DeepL, Google Cloud Translation,
 * Azure Translator, un modelo de IA…). La clave secreta del proveedor
 * debe vivir en el servidor (por ejemplo una Cloudflare Function), nunca
 * en el navegador.
 */
export interface TranslationProvider {
  readonly configured: boolean;
  /** Devuelve las traducciones en el mismo orden que `texts`. */
  translate(texts: string[], from: Locale, to: Locale): Promise<string[]>;
}

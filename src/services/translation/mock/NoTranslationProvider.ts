import type { TranslationProvider } from '../TranslationProvider';

/**
 * Sin proveedor conectado: devuelve el texto original.
 * Los negocios de prueba traen traducciones de muestra ya cargadas en su
 * caché, para poder demostrar el cambio de idioma.
 */
export class NoTranslationProvider implements TranslationProvider {
  readonly configured = false;
  async translate(texts: string[]) {
    return texts;
  }
}

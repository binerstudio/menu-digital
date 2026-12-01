import { PUBLIC_CONFIG } from './public';

/**
 * Qué proveedor se usa para cada servicio. Por defecto es automático:
 * si src/config/public.ts tiene la URL de Supabase → datos, fotos y login reales
 * + traducción con la IA de Cloudflare; si no → modo demostración en memoria.
 * Se puede forzar con variables de entorno al compilar (MENU_DATA_PROVIDER, etc.).
 */
interface BuildConfig {
  dataProvider: string;
  storageProvider: string;
  authProvider: string;
  translationProvider: string;
  platformRootDomain: string;
  platformHosts: string[];
}
declare const __APP_CONFIG__: BuildConfig;

const real = !!PUBLIC_CONFIG.supabaseUrl;

export const config = {
  ...__APP_CONFIG__,
  dataProvider: __APP_CONFIG__.dataProvider || (real ? 'supabase' : 'mock'),
  storageProvider: __APP_CONFIG__.storageProvider || (real ? 'supabase' : 'mock'),
  authProvider: __APP_CONFIG__.authProvider || (real ? 'supabase' : 'demo'),
  translationProvider: __APP_CONFIG__.translationProvider || (real ? 'cloudflare' : 'mock'),
};

export const isDemoMode = config.dataProvider === 'mock' || config.authProvider === 'demo';

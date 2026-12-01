/**
 * Configuración pública de la app, inyectada al compilar (scripts/build.mjs)
 * desde variables de entorno. En Cloudflare Pages se definen en
 * Settings → Environment variables.
 */
export interface AppConfig {
  /** 'mock' = datos de prueba en memoria. Futuro: 'supabase', 'firebase', 'api'… */
  dataProvider: string;
  storageProvider: string;
  /** 'demo' = sin autenticación real (ver services/auth/demo). */
  authProvider: string;
  translationProvider: string;
  /** Dominio raíz para subdominios: <slug>.<platformRootDomain>. Vacío = desactivado. */
  platformRootDomain: string;
  /** Dominios propios de la plataforma donde se usa /m/<slug>. */
  platformHosts: string[];
}

declare const __APP_CONFIG__: AppConfig;

export const config: AppConfig = __APP_CONFIG__;

export const isDemoMode = config.dataProvider === 'mock' || config.authProvider === 'demo';

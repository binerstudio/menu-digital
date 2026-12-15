/**
 * Registro central de servicios: el ÚNICO lugar donde se decide qué
 * implementación se usa. Para conectar un proveedor real:
 *   1. Crear la clase (ej. services/repositories/supabase/SupabaseMenuRepository.ts)
 *   2. Agregar su caso acá
 *   3. Definir la variable de entorno correspondiente (MENU_DATA_PROVIDER=supabase)
 */
import { config } from '@/config/env';
import { SEED_BUSINESSES, DEMO_PASSWORD } from '@/data/seed';
import type { MenuRepository } from './repositories/MenuRepository';
import { MockMenuRepository } from './repositories/mock/MockMenuRepository';
import type { ImageStorage } from './storage/ImageStorage';
import { MemoryImageStorage } from './storage/mock/MemoryImageStorage';
import type { AuthService } from './auth/AuthService';
import { DemoAuthService } from './auth/demo/DemoAuthService';
import { TranslationService } from './translation/TranslationService';
import type { TranslationProvider } from './translation/TranslationProvider';
import { NoTranslationProvider } from './translation/mock/NoTranslationProvider';
import { SupabaseMenuRepository } from './repositories/supabase/SupabaseMenuRepository';
import { SupabaseImageStorage } from './storage/supabase/SupabaseImageStorage';
import { SupabaseAuthService } from './auth/supabase/SupabaseAuthService';
import { CloudflareTranslationProvider } from './translation/cloudflare/CloudflareTranslationProvider';

function createRepository(): MenuRepository {
  switch (config.dataProvider) {
    case 'mock':
      return new MockMenuRepository(SEED_BUSINESSES);
    case 'supabase':
      return new SupabaseMenuRepository();
    default:
      throw new Error(`Proveedor de datos no implementado: ${config.dataProvider}`);
  }
}

function createStorage(): ImageStorage {
  switch (config.storageProvider) {
    case 'mock':
      return new MemoryImageStorage();
    case 'supabase':
      return new SupabaseImageStorage();
    default:
      throw new Error(`Proveedor de imágenes no implementado: ${config.storageProvider}`);
  }
}

function createAuth(): AuthService {
  switch (config.authProvider) {
    case 'demo':
      return new DemoAuthService(
        [
          ...SEED_BUSINESSES.map((s) => ({ email: s.demoOwnerEmail, businessId: s.business.id })),
          // Solo en modo demostración: dueños de prueba de las páginas web (nunca en producción).
          ...['aurea', 'pulso', 'barro', 'sole', 'velvet', 'chispa', 'dulce']
            .filter((s) => !SEED_BUSINESSES.some((b) => b.demoOwnerEmail === `${s}@demo.rosenstudio`))
            .map((s) => ({ email: `${s}@demo.rosenstudio`, businessId: `biz_${s}` })),
          // Solo en modo demostración: administrador de prueba del panel de RosenStudio.
          { email: 'admin@demo.rosenstudio', businessId: 'biz_luna' },
        ],
        DEMO_PASSWORD,
      );
    case 'supabase':
      return new SupabaseAuthService();
    default:
      throw new Error(`Proveedor de autenticación no implementado: ${config.authProvider}`);
  }
}

function createTranslationProvider(): TranslationProvider {
  switch (config.translationProvider) {
    case 'mock':
      return new NoTranslationProvider();
    case 'cloudflare':
      return new CloudflareTranslationProvider();
    default:
      throw new Error(`Proveedor de traducción no implementado: ${config.translationProvider}`);
  }
}

export const services = {
  menus: createRepository(),
  images: createStorage(),
  auth: createAuth(),
  translation: new TranslationService(createTranslationProvider()),
};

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

function createRepository(): MenuRepository {
  switch (config.dataProvider) {
    case 'mock':
      return new MockMenuRepository(SEED_BUSINESSES);
    default:
      throw new Error(`Proveedor de datos no implementado: ${config.dataProvider}`);
  }
}

function createStorage(): ImageStorage {
  switch (config.storageProvider) {
    case 'mock':
      return new MemoryImageStorage();
    default:
      throw new Error(`Proveedor de imágenes no implementado: ${config.storageProvider}`);
  }
}

function createAuth(): AuthService {
  switch (config.authProvider) {
    case 'demo':
      return new DemoAuthService(
        SEED_BUSINESSES.map((s) => ({ email: s.demoOwnerEmail, businessId: s.business.id })),
        DEMO_PASSWORD,
      );
    default:
      throw new Error(`Proveedor de autenticación no implementado: ${config.authProvider}`);
  }
}

function createTranslationProvider(): TranslationProvider {
  switch (config.translationProvider) {
    case 'mock':
      return new NoTranslationProvider();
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

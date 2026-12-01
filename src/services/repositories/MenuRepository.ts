import type { Business, MenuContent, MenuState } from '@/domain/types';

/**
 * Contrato de acceso a datos de negocios y menús.
 *
 * Para conectar una base de datos real se crea otra clase que implemente esta
 * interfaz (por ejemplo SupabaseMenuRepository) y se registra en
 * src/services/index.ts. Ningún componente visual cambia.
 */
export interface MenuRepository {
  findBusinessBySlug(slug: string): Promise<Business | null>;
  /** Busca el negocio asociado a un dominio personalizado (ej. "menu.cafe-luna.co.il"). */
  findBusinessByDomain(hostname: string): Promise<Business | null>;
  /** Solo para el entorno de desarrollo/demostración. */
  listBusinesses(): Promise<Business[]>;

  /** Versión pública. Nunca devuelve el borrador. */
  getPublishedMenu(businessId: string): Promise<MenuContent | null>;
  /** Estado completo para el editor (publicado + borrador). Requiere sesión con permisos. */
  getMenuState(businessId: string): Promise<MenuState>;
  saveDraft(businessId: string, draft: MenuContent): Promise<{ updatedAt: string }>;
  /** Copia el borrador a la versión publicada. */
  publishDraft(businessId: string): Promise<{ publishedAt: string }>;
  discardDraft(businessId: string): Promise<void>;
}

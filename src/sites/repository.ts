/**
 * Acceso a los datos de las páginas web. Hoy: sitios de demostración en el código.
 * Mañana: una implementación con Supabase (tabla propia, por ejemplo `site_versions`
 * con borrador/publicado como los menús) sin tocar las plantillas. Ese cambio de base
 * de datos se consulta antes de hacerlo.
 */
import type { SiteRecord } from './types';
import { aurea } from './data/aurea';
import { pulso } from './data/pulso';
import { barro } from './data/barro';

export interface SiteRepository {
  getBySlug(slug: string): Promise<SiteRecord | null>;
  list(): Promise<SiteRecord[]>;
}

class DemoSiteRepository implements SiteRepository {
  constructor(private sites: SiteRecord[]) {}
  async getBySlug(slug: string) {
    return this.sites.find((s) => s.slug === slug) ?? null;
  }
  async list() {
    return this.sites;
  }
}

export const DEMO_SITES = [aurea, pulso, barro];
export const siteRepository: SiteRepository = new DemoSiteRepository(DEMO_SITES);

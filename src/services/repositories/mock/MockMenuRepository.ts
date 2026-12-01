import type { Business, MenuContent, MenuState } from '@/domain/types';
import type { MenuRepository } from '../MenuRepository';
import type { SeedBusiness } from '@/data/seed';

/**
 * Implementación EN MEMORIA, solo para desarrollo y demostración.
 *
 * - No hay persistencia: al recargar la página todo vuelve a los datos de prueba.
 * - No guarda nada en localStorage a propósito (no queremos que el navegador
 *   parezca una base de datos).
 */
export class MockMenuRepository implements MenuRepository {
  private businesses = new Map<string, Business>();
  private menus = new Map<string, MenuState>();

  constructor(seed: SeedBusiness[]) {
    for (const s of seed) {
      this.businesses.set(s.business.id, clone(s.business));
      this.menus.set(s.business.id, {
        published: clone(s.menu),
        publishedAt: '2026-01-01T00:00:00.000Z',
        draft: null,
        draftUpdatedAt: null,
      });
    }
  }

  async findBusinessBySlug(slug: string) {
    await latency();
    return clone([...this.businesses.values()].find((b) => b.slug === slug) ?? null);
  }

  async findBusinessByDomain(hostname: string) {
    await latency();
    const host = normalizeHost(hostname);
    return clone([...this.businesses.values()].find((b) => b.domains.map(normalizeHost).includes(host)) ?? null);
  }

  async listBusinesses() {
    return clone([...this.businesses.values()]);
  }

  async getPublishedMenu(businessId: string) {
    await latency();
    return clone(this.menus.get(businessId)?.published ?? null);
  }

  async getMenuState(businessId: string) {
    await latency();
    return clone(this.require(businessId));
  }

  async saveDraft(businessId: string, draft: MenuContent) {
    const state = this.require(businessId);
    state.draft = clone(draft);
    state.draftUpdatedAt = new Date().toISOString();
    return { updatedAt: state.draftUpdatedAt };
  }

  async publishDraft(businessId: string) {
    await latency();
    const state = this.require(businessId);
    if (state.draft) state.published = clone(state.draft);
    state.draft = null;
    state.draftUpdatedAt = null;
    state.publishedAt = new Date().toISOString();
    return { publishedAt: state.publishedAt };
  }

  async discardDraft(businessId: string) {
    const state = this.require(businessId);
    state.draft = null;
    state.draftUpdatedAt = null;
  }

  private require(businessId: string) {
    const s = this.menus.get(businessId);
    if (!s) throw new Error(`Negocio inexistente: ${businessId}`);
    return s;
  }
}

export function normalizeHost(h: string) {
  return h.trim().toLowerCase().replace(/^www\./, '').replace(/:\d+$/, '');
}

function clone<T>(v: T): T {
  return v == null ? v : structuredClone(v);
}

function latency() {
  return new Promise((r) => setTimeout(r, 60));
}

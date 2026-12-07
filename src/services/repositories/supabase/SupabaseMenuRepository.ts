import type { Business, Locale, MenuContent, MenuState } from '@/domain/types';
import { LOCALES, upgradeContent } from '@/domain/types';
import type { MenuRepository } from '../MenuRepository';
import { rest } from '@/services/supabase/client';
import { normalizeHost } from '../mock/MockMenuRepository';

/**
 * Datos reales en Supabase (tablas menu_businesses, menu_versions, menu_owners).
 * Los permisos se validan en la base con RLS: aunque alguien modifique el
 * navegador, no puede leer borradores ni escribir negocios ajenos.
 */
interface BusinessRow {
  id: string;
  slug: string;
  domains: string[];
  source_locale: Locale;
  default_locale: Locale;
  enabled_locales: Locale[];
}
interface VersionRow {
  status: 'draft' | 'published';
  content: MenuContent;
  updated_at: string;
}

const toBusiness = (r: BusinessRow): Business => ({
  id: r.id,
  slug: r.slug,
  domains: r.domains ?? [],
  sourceLocale: r.source_locale,
  defaultLocale: r.default_locale,
  // Todos los idiomas soportados quedan activos para cada negocio (incluye los que se agreguen
  // en el futuro sin tocar la base). La columna enabled_locales queda para restringir si hiciera falta.
  enabledLocales: [...LOCALES],
});

const enc = encodeURIComponent;

export class SupabaseMenuRepository implements MenuRepository {
  async findBusinessBySlug(slug: string) {
    const rows: BusinessRow[] = await rest(`/menu_businesses?slug=eq.${enc(slug)}&select=*`, { auth: false });
    return rows[0] ? toBusiness(rows[0]) : null;
  }

  async findBusinessByDomain(hostname: string) {
    const host = normalizeHost(hostname);
    const rows: BusinessRow[] = await rest(`/menu_businesses?domains=cs.${enc(`{"${host}"}`)}&select=*`, { auth: false });
    return rows[0] ? toBusiness(rows[0]) : null;
  }

  async listBusinesses() {
    const rows: BusinessRow[] = await rest(`/menu_businesses?select=*&order=slug`, { auth: false });
    return rows.map(toBusiness);
  }

  async getPublishedMenu(businessId: string) {
    const rows: VersionRow[] = await rest(`/menu_versions?business_id=eq.${enc(businessId)}&status=eq.published&select=content`, { auth: false });
    return rows[0] ? upgradeContent(rows[0].content) : null;
  }

  async getMenuState(businessId: string): Promise<MenuState> {
    const rows: VersionRow[] = await rest(`/menu_versions?business_id=eq.${enc(businessId)}&select=status,content,updated_at`);
    const pub = rows.find((r) => r.status === 'published');
    const draft = rows.find((r) => r.status === 'draft');
    return {
      published: pub ? upgradeContent(pub.content) : null,
      publishedAt: pub?.updated_at ?? null,
      draft: draft ? upgradeContent(draft.content) : null,
      draftUpdatedAt: draft?.updated_at ?? null,
    };
  }

  async saveDraft(businessId: string, draft: MenuContent) {
    const rows: VersionRow[] = await rest(`/menu_versions?on_conflict=business_id,status`, {
      method: 'POST',
      prefer: 'resolution=merge-duplicates,return=representation',
      body: { business_id: businessId, status: 'draft', content: draft },
    });
    return { updatedAt: rows[0]?.updated_at ?? new Date().toISOString() };
  }

  async publishDraft(businessId: string) {
    const publishedAt: string = await rest(`/rpc/menu_publish`, { method: 'POST', body: { p_business_id: businessId } });
    return { publishedAt };
  }

  async discardDraft(businessId: string) {
    await rest(`/menu_versions?business_id=eq.${enc(businessId)}&status=eq.draft`, { method: 'DELETE' });
  }
}

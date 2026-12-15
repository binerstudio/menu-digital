/**
 * Acceso a los datos de las páginas web.
 *
 * - Supabase: tabla `site_versions` (borrador / publicado), con las mismas reglas que los
 *   menús: lo publicado es público; el borrador solo lo ve y lo edita el dueño del negocio
 *   (tabla `menu_owners`). Ver supabase/sites.sql.
 * - Mientras un sitio de demostración todavía no está en la base, se muestra su versión del código.
 * - Modo demostración (sin Supabase): se guarda en este navegador.
 */
import { config } from '@/config/env';
import { rest } from '@/services/supabase/client';
import type { SiteContent, SiteRecord } from './types';
import { normalizeSite } from './normalize';
import { aurea } from './data/aurea';
import { pulso } from './data/pulso';
import { barro } from './data/barro';
import { sole } from './data/sole';
import { velvet } from './data/velvet';
import { chispa } from './data/chispa';
import { dulce } from './data/dulce';

export const DEMO_SITES: SiteRecord[] = [aurea, pulso, barro, sole, velvet, chispa, dulce];

export interface SiteState {
  draft: SiteContent | null;
  published: SiteContent | null;
  publishedAt: string | null;
  /** false si el negocio todavía no tiene su página creada en la base. */
  inDatabase: boolean;
}

export interface SiteRepository {
  readonly persistent: boolean;
  /** Página publicada por su dirección (/w/<slug>). */
  getPublic(slug: string): Promise<SiteRecord | null>;
  /** Borrador y publicado (solo el dueño). */
  getState(record: SiteRecord): Promise<SiteState>;
  saveDraft(businessId: string, content: SiteContent): Promise<void>;
  discardDraft(businessId: string): Promise<void>;
  publish(businessId: string): Promise<string>;
}

const demoBySlug = (slug: string) => DEMO_SITES.find((s) => s.slug === slug) ?? null;
const enc = encodeURIComponent;
type Row = { status: 'draft' | 'published'; content: SiteContent; updated_at: string };

class SupabaseSiteRepository implements SiteRepository {
  readonly persistent = true;

  async getPublic(slug: string): Promise<SiteRecord | null> {
    try {
      const biz: { id: string; slug: string }[] = await rest(`/menu_businesses?slug=eq.${enc(slug)}&select=id,slug`, { auth: false });
      if (biz[0]) {
        const rows: Row[] = await rest(`/site_versions?business_id=eq.${enc(biz[0].id)}&status=eq.published&select=content`, { auth: false });
        if (rows[0]) return { id: `site_${biz[0].id}`, slug, businessId: biz[0].id, content: normalizeSite(rows[0].content) };
      }
    } catch {
      /* tabla todavía no creada o sin conexión: se usa la demo si existe */
    }
    const demo = demoBySlug(slug);
    return demo ? { ...demo, content: normalizeSite(demo.content) } : null;
  }

  async getState(record: SiteRecord): Promise<SiteState> {
    let rows: Row[] = [];
    let inDatabase = true;
    try {
      const biz: { id: string }[] = await rest(`/menu_businesses?id=eq.${enc(record.businessId)}&select=id`, { auth: false });
      inDatabase = !!biz[0];
      rows = await rest(`/site_versions?business_id=eq.${enc(record.businessId)}&select=status,content,updated_at`);
    } catch {
      inDatabase = false;
    }
    const draft = rows.find((r) => r.status === 'draft');
    const pub = rows.find((r) => r.status === 'published');
    return {
      draft: draft ? normalizeSite(draft.content) : null,
      published: pub ? normalizeSite(pub.content) : normalizeSite(record.content),
      publishedAt: pub?.updated_at ?? null,
      inDatabase,
    };
  }

  async saveDraft(businessId: string, content: SiteContent) {
    await rest(`/site_versions?on_conflict=business_id,status`, {
      method: 'POST',
      body: { business_id: businessId, status: 'draft', content },
      prefer: 'resolution=merge-duplicates,return=minimal',
    });
  }

  async discardDraft(businessId: string) {
    await rest(`/site_versions?business_id=eq.${enc(businessId)}&status=eq.draft`, { method: 'DELETE' });
  }

  async publish(businessId: string): Promise<string> {
    return rest(`/rpc/site_publish`, { method: 'POST', body: { p_business_id: businessId } });
  }
}

/** Modo demostración: borrador y publicado guardados en este navegador. */
class LocalSiteRepository implements SiteRepository {
  readonly persistent = false;
  private key = (b: string) => `ws.demo.site.${b}`;
  private read(b: string): { draft?: SiteContent; published?: SiteContent; publishedAt?: string } {
    try {
      return JSON.parse(localStorage.getItem(this.key(b)) ?? '{}');
    } catch {
      return {};
    }
  }
  private write(b: string, v: object) {
    localStorage.setItem(this.key(b), JSON.stringify(v));
  }
  async getPublic(slug: string) {
    const demo = demoBySlug(slug);
    if (!demo) return null;
    const saved = this.read(demo.businessId).published;
    return { ...demo, content: normalizeSite(saved ?? demo.content) };
  }
  async getState(record: SiteRecord): Promise<SiteState> {
    const s = this.read(record.businessId);
    return {
      draft: s.draft ? normalizeSite(s.draft) : null,
      published: normalizeSite(s.published ?? record.content),
      publishedAt: s.publishedAt ?? null,
      inDatabase: true,
    };
  }
  async saveDraft(b: string, content: SiteContent) {
    this.write(b, { ...this.read(b), draft: content });
  }
  async discardDraft(b: string) {
    const { draft: _d, ...rest } = this.read(b);
    this.write(b, rest);
  }
  async publish(b: string) {
    const s = this.read(b);
    const at = new Date().toISOString();
    this.write(b, { published: s.draft ?? s.published, publishedAt: at });
    return at;
  }
}

export const siteRepository: SiteRepository = config.dataProvider === 'supabase' ? new SupabaseSiteRepository() : new LocalSiteRepository();

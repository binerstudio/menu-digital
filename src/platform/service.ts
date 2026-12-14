/**
 * Datos del panel de RosenStudio (clientes, pagos, invitaciones, historial).
 * - Supabase: tablas rs_* (supabase/platform.sql). Solo el administrador las ve (RLS).
 * - Modo demostración: se guarda en este navegador, para probar el panel sin base.
 */
import { config } from '@/config/env';
import { rest, getAccessToken, SupabaseError, storageListAll, storageRemove } from '@/services/supabase/client';
import { PUBLIC_CONFIG } from '@/config/public';
import { services } from '@/services';

export type ClientStatus = 'setup' | 'active' | 'suspended' | 'cancelled';
export type NfcKey = 'instagram' | 'web' | 'reviews';
export type NfcState = Partial<Record<NfcKey, { url?: string; delivered?: boolean }>>;

export interface ClientRow {
  business_id: string;
  slug: string;
  name: string;
  owner_name: string;
  owner_phone: string;
  owner_email: string;
  site_master: string | null;
  menu_master: string | null;
  plan: string;
  price_ils: number;
  start_date: string;
  status: ClientStatus;
  domain: string;
  nfc: NfcState;
  notes: string;
  created_at: string;
}
export interface PaymentRow { business_id: string; month: string; amount_ils: number; paid_at: string }
export interface EventRow { id: number; business_id: string; kind: string; detail: string; created_at: string }
export interface BusinessUser { user_id: string; email: string; username: string | null; last_sign_in_at: string | null }

export interface NewClientInput {
  id: string;
  slug: string;
  name: string;
  ownerName: string;
  ownerPhone: string;
  ownerEmail: string;
  siteMaster: string | null;
  siteContent: unknown | null;
  menuMaster: string | null;
  menuContent: unknown | null;
  priceIls: number;
  start: string;
  notes: string;
}

export interface PlatformService {
  readonly mode: 'supabase' | 'local';
  /** null = las tablas todavía no existen (falta ejecutar platform.sql). */
  isAdmin(): Promise<boolean | null>;
  listClients(): Promise<ClientRow[]>;
  getClient(id: string): Promise<ClientRow | null>;
  createClient(input: NewClientInput): Promise<string>;
  addService(id: string, kind: 'site' | 'menu', master: string, content: unknown): Promise<void>;
  updateClient(id: string, patch: Partial<Pick<ClientRow, 'name' | 'owner_name' | 'owner_phone' | 'owner_email' | 'plan' | 'price_ils' | 'start_date' | 'nfc' | 'notes'>>): Promise<void>;
  setDomain(id: string, domain: string): Promise<void>;
  setStatus(id: string, status: ClientStatus): Promise<void>;
  createInvitation(id: string, role: 'owner' | 'editor', email: string): Promise<string>;
  payments(id?: string): Promise<PaymentRow[]>;
  setPayment(id: string, month: string, paid: boolean, amount: number): Promise<void>;
  events(id: string): Promise<EventRow[]>;
  users(id: string): Promise<BusinessUser[]>;
  removeAccess(id: string, userId: string): Promise<void>;
  resetPassword(id: string, userId: string, password: string): Promise<void>;
  /** Borra el cliente por completo: página, menú, fotos, pagos, historial y accesos. No se puede deshacer. */
  deleteClient(id: string): Promise<void>;
  /** ¿Está cargada la clave secreta en Cloudflare? (invitaciones y usuarios la necesitan) */
  secretConfigured(): Promise<boolean>;
}

const enc = encodeURIComponent;
type Raw = Omit<ClientRow, 'slug'> & { menu_businesses?: { slug: string } | null };
const withSlug = (r: Raw): ClientRow => ({ ...r, slug: r.menu_businesses?.slug ?? r.business_id.replace(/^biz_/, '').replace(/_/g, '-'), nfc: r.nfc ?? {} });

class SupabasePlatformService implements PlatformService {
  readonly mode = 'supabase' as const;

  async isAdmin() {
    try {
      return (await rest('/rpc/rs_is_admin', { method: 'POST', body: {} })) === true;
    } catch (e) {
      if (e instanceof SupabaseError && (e.status === 404 || e.code === 'PGRST202')) return null;
      throw e;
    }
  }
  async listClients() {
    const rows: Raw[] = await rest('/rs_clients?select=*,menu_businesses(slug)&order=created_at.desc');
    return rows.map(withSlug);
  }
  async getClient(id: string) {
    const rows: Raw[] = await rest(`/rs_clients?business_id=eq.${enc(id)}&select=*,menu_businesses(slug)`);
    return rows[0] ? withSlug(rows[0]) : null;
  }
  async createClient(i: NewClientInput) {
    return rest('/rpc/rs_create_client', {
      method: 'POST',
      body: {
        p_id: i.id, p_slug: i.slug, p_name: i.name, p_owner_name: i.ownerName, p_owner_phone: i.ownerPhone, p_owner_email: i.ownerEmail,
        p_site_master: i.siteMaster, p_site_content: i.siteContent, p_menu_master: i.menuMaster, p_menu_content: i.menuContent,
        p_price_ils: i.priceIls, p_start: i.start, p_notes: i.notes,
      },
    });
  }
  async addService(id: string, kind: 'site' | 'menu', master: string, content: unknown) {
    await rest('/rpc/rs_add_service', { method: 'POST', body: { p_business_id: id, p_kind: kind, p_master: master, p_content: content } });
  }
  async updateClient(id: string, patch: Partial<ClientRow>) {
    await rest(`/rs_clients?business_id=eq.${enc(id)}`, { method: 'PATCH', body: patch });
  }
  async setDomain(id: string, domain: string) {
    await rest('/rpc/rs_set_domain', { method: 'POST', body: { p_business_id: id, p_domain: domain } });
  }
  async setStatus(id: string, status: ClientStatus) {
    await rest('/rpc/rs_set_status', { method: 'POST', body: { p_business_id: id, p_status: status } });
  }
  async createInvitation(id: string, role: 'owner' | 'editor', email: string) {
    return rest('/rpc/rs_create_invitation', { method: 'POST', body: { p_business_id: id, p_role: role, p_email: email } });
  }
  async payments(id?: string) {
    return rest(`/rs_payments?select=*${id ? `&business_id=eq.${enc(id)}` : ''}&order=month.desc`);
  }
  async setPayment(id: string, month: string, paid: boolean, amount: number) {
    await rest('/rpc/rs_set_payment', { method: 'POST', body: { p_business_id: id, p_month: month, p_paid: paid, p_amount: amount } });
  }
  async events(id: string) {
    return rest(`/rs_events?business_id=eq.${enc(id)}&select=id,business_id,kind,detail,created_at&order=created_at.desc&limit=80`);
  }
  async users(id: string) {
    return rest('/rpc/rs_business_users', { method: 'POST', body: { p_business_id: id } });
  }
  async removeAccess(id: string, userId: string) {
    await rest('/rpc/rs_remove_access', { method: 'POST', body: { p_business_id: id, p_user_id: userId } });
  }
  async resetPassword(id: string, userId: string, password: string) {
    await adminCall({ action: 'reset_password', businessId: id, userId, password });
  }
  async deleteClient(id: string) {
    try {
      // Con la clave secreta: el servidor borra también las fotos y las cuentas que solo usaba este cliente.
      await adminCall({ action: 'delete_client', businessId: id });
      return;
    } catch (e) {
      if (!(e instanceof SupabaseError) || e.code !== 'not_configured') throw e;
    }
    // Sin la clave: se borran las fotos con tu sesión (sos co-dueño) y después los datos.
    await deleteImages(id).catch(() => undefined);
    await rest('/rpc/rs_delete_client', { method: 'POST', body: { p_business_id: id } });
  }
  async secretConfigured() {
    try {
      const r = await fetch('/api/rs/admin', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{"action":"status"}' });
      return r.ok && (await r.json()).secret === true;
    } catch {
      return false;
    }
  }
}

/** Fotos del negocio en Storage (carpeta = id del negocio). */
async function deleteImages(businessId: string) {
  const files = await storageListAll(PUBLIC_CONFIG.imagesBucket, businessId);
  for (let k = 0; k < files.length; k += 100) await storageRemove(PUBLIC_CONFIG.imagesBucket, files.slice(k, k + 100));
}

async function adminCall(body: unknown) {
  const token = await getAccessToken();
  const res = await fetch('/api/rs/admin', {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}) },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new SupabaseError(res.status, data.error ?? 'error', data.detail ?? data.error ?? 'error');
  return data;
}

/* ───────── Modo demostración: en este navegador ───────── */
interface LocalDb { clients: Raw[]; payments: PaymentRow[]; events: EventRow[]; invitations: { token: string; business_id: string }[] }
const LKEY = 'rs.demo.platform.v1';

class LocalPlatformService implements PlatformService {
  readonly mode = 'local' as const;
  private load(): LocalDb {
    try {
      return { clients: [], payments: [], events: [], invitations: [], ...JSON.parse(localStorage.getItem(LKEY) || '{}') };
    } catch {
      return { clients: [], payments: [], events: [], invitations: [] };
    }
  }
  private save(db: LocalDb) {
    localStorage.setItem(LKEY, JSON.stringify(db));
  }
  private log(db: LocalDb, business_id: string, kind: string, detail: string) {
    db.events.unshift({ id: Date.now() + Math.random(), business_id, kind, detail, created_at: new Date().toISOString() });
  }
  async isAdmin() {
    const s = await services.auth.getSession();
    return !!s && /^admin@/.test(s.email);
  }
  async listClients() {
    return this.load().clients.map(withSlug);
  }
  async getClient(id: string) {
    const r = this.load().clients.find((c) => c.business_id === id);
    return r ? withSlug(r) : null;
  }
  async createClient(i: NewClientInput) {
    const db = this.load();
    if (db.clients.some((c) => c.business_id === i.id || c.menu_businesses?.slug === i.slug)) throw new SupabaseError(400, 'slug_taken', 'slug_taken');
    db.clients.unshift({
      business_id: i.id, name: i.name, owner_name: i.ownerName, owner_phone: i.ownerPhone, owner_email: i.ownerEmail,
      site_master: i.siteMaster, menu_master: i.menuMaster, plan: 'completo', price_ils: i.priceIls, start_date: i.start,
      status: 'setup', domain: '', nfc: {}, notes: i.notes, created_at: new Date().toISOString(), menu_businesses: { slug: i.slug },
    });
    this.log(db, i.id, 'created', i.name);
    this.save(db);
    return i.id;
  }
  async addService(id: string, kind: 'site' | 'menu', master: string) {
    const db = this.load();
    const c = db.clients.find((x) => x.business_id === id);
    if (c) kind === 'site' ? (c.site_master = master) : (c.menu_master = master);
    this.log(db, id, 'service', `${kind}:${master}`);
    this.save(db);
  }
  async updateClient(id: string, patch: Partial<ClientRow>) {
    const db = this.load();
    const c = db.clients.find((x) => x.business_id === id);
    if (c) Object.assign(c, patch);
    this.save(db);
  }
  async setDomain(id: string, domain: string) {
    const d = domain.trim().toLowerCase().replace(/^(https?:\/\/)?(www\.)?/, '').replace(/\/.*$/, '');
    await this.updateClient(id, { domain: d } as Partial<ClientRow>);
    const db = this.load();
    this.log(db, id, 'domain', d || '—');
    this.save(db);
  }
  async setStatus(id: string, status: ClientStatus) {
    const db = this.load();
    const c = db.clients.find((x) => x.business_id === id);
    if (c) c.status = status;
    this.log(db, id, 'status', status);
    this.save(db);
  }
  async createInvitation(id: string) {
    const db = this.load();
    const token = Array.from(crypto.getRandomValues(new Uint8Array(32)), (b) => b.toString(16).padStart(2, '0')).join('');
    db.invitations.push({ token, business_id: id });
    this.log(db, id, 'invite', 'owner');
    this.save(db);
    return token;
  }
  async payments(id?: string) {
    return this.load().payments.filter((p) => !id || p.business_id === id);
  }
  async setPayment(id: string, month: string, paid: boolean, amount: number) {
    const db = this.load();
    const m = month.slice(0, 7) + '-01';
    db.payments = db.payments.filter((p) => !(p.business_id === id && p.month === m));
    if (paid) db.payments.push({ business_id: id, month: m, amount_ils: amount, paid_at: new Date().toISOString() });
    this.log(db, id, paid ? 'paid' : 'unpaid', m.slice(0, 7));
    this.save(db);
  }
  async events(id: string) {
    return this.load().events.filter((e) => e.business_id === id);
  }
  async users() {
    return [];
  }
  async removeAccess() {}
  async deleteClient(id: string) {
    const db = this.load();
    db.clients = db.clients.filter((c) => c.business_id !== id);
    db.payments = db.payments.filter((p) => p.business_id !== id);
    db.events = db.events.filter((e) => e.business_id !== id);
    db.invitations = db.invitations.filter((i) => i.business_id !== id);
    this.save(db);
  }
  async resetPassword() {
    throw new SupabaseError(503, 'not_configured', 'not_configured');
  }
  async secretConfigured() {
    return false;
  }
}

export const platform: PlatformService = config.dataProvider === 'supabase' ? new SupabasePlatformService() : new LocalPlatformService();

/**
 * Ayudas del servidor para la plataforma RosenStudio (Cloudflare Pages Functions).
 * Usan la clave secreta de Supabase, que vive SOLO en Cloudflare
 * (Settings → Variables and Secrets → SUPABASE_SECRET_KEY). Nunca llega al navegador.
 * Importaciones relativas: este archivo lo empaquetan las funciones.
 */
import { PUBLIC_CONFIG } from '../config/public';

export interface RsEnv {
  SUPABASE_SECRET_KEY?: string;
  /** Nombre anterior de la misma clave (service_role), por si se usa ese. */
  SUPABASE_SERVICE_ROLE_KEY?: string;
}

const base = () => PUBLIC_CONFIG.supabaseUrl.replace(/\/$/, '');

export function secretKey(env: RsEnv) {
  return (env.SUPABASE_SECRET_KEY || env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
}

export class RsError extends Error {
  constructor(public status: number, public code: string, message = code) {
    super(message);
  }
}

async function parse(res: Response) {
  const text = await res.text();
  let data: unknown = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }
  if (!res.ok) {
    const d = (data ?? {}) as Record<string, string>;
    throw new RsError(res.status, d.error_code ?? d.code ?? d.error ?? String(res.status), d.msg ?? d.message ?? d.error_description ?? res.statusText);
  }
  return data;
}

function adminHeaders(env: RsEnv, extra: Record<string, string> = {}) {
  const key = secretKey(env);
  if (!key) throw new RsError(503, 'not_configured', 'Falta la clave secreta en Cloudflare');
  // Claves nuevas (sb_secret_…): solo en el encabezado apikey (no son JWT).
  // Clave anterior (service_role, JWT): también como Authorization.
  return { apikey: key, ...(key.startsWith('sb_') ? {} : { authorization: `Bearer ${key}` }), 'content-type': 'application/json', ...extra };
}

/** PostgREST con la clave secreta (saltea RLS: usar solo después de validar permisos). */
export async function adminRest(env: RsEnv, path: string, init: { method?: string; body?: unknown; prefer?: string } = {}) {
  const res = await fetch(`${base()}/rest/v1${path}`, {
    method: init.method ?? 'GET',
    headers: adminHeaders(env, init.prefer ? { prefer: init.prefer } : {}),
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
  });
  return parse(res);
}

/** API de administración de usuarios de Supabase Auth. */
export async function adminAuth(env: RsEnv, path: string, init: { method?: string; body?: unknown } = {}) {
  const res = await fetch(`${base()}/auth/v1${path}`, {
    method: init.method ?? 'GET',
    headers: adminHeaders(env),
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
  });
  return parse(res);
}

/** Inicio de sesión con correo y contraseña (clave pública, como el navegador). */
export async function passwordGrant(email: string, password: string) {
  const res = await fetch(`${base()}/auth/v1/token?grant_type=password`, {
    method: 'POST',
    headers: { apikey: PUBLIC_CONFIG.supabaseKey, 'content-type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  return parse(res);
}

/** Usuario que hace el pedido (por su token de sesión), o null. */
export async function callerId(request: Request): Promise<string | null> {
  const auth = request.headers.get('authorization') ?? '';
  if (!auth.startsWith('Bearer ')) return null;
  const res = await fetch(`${base()}/auth/v1/user`, { headers: { authorization: auth, apikey: PUBLIC_CONFIG.supabaseKey } });
  if (!res.ok) return null;
  const u = (await res.json()) as { id?: string };
  return u.id ?? null;
}

export async function isAdmin(env: RsEnv, uid: string | null) {
  if (!uid) return false;
  const rows = (await adminRest(env, `/rs_admins?user_id=eq.${uid}&select=user_id`)) as unknown[];
  return rows.length > 0;
}

export async function logEvent(env: RsEnv, businessId: string, kind: string, detail: string, actor: string | null = null) {
  await adminRest(env, '/rs_events', { method: 'POST', body: { business_id: businessId, kind, detail, actor } }).catch(() => undefined);
}

export const USERNAME_RE = /^[a-z0-9._-]{3,30}$/;

export function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
}

export function fail(e: unknown) {
  if (e instanceof RsError) return json({ error: e.code, detail: e.message }, e.status >= 400 && e.status < 600 ? e.status : 500);
  return json({ error: 'server_error', detail: String(e) }, 500);
}

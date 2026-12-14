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
/** Storage con la clave secreta (borra fotos de un negocio). */
export async function adminStorageFiles(env: RsEnv, bucket: string, prefix: string, depth = 0): Promise<string[]> {
  if (depth > 3) return [];
  const res = await fetch(`${base()}/storage/v1/object/list/${bucket}`, { method: 'POST', headers: adminHeaders(env), body: JSON.stringify({ prefix, limit: 1000, offset: 0 }) });
  if (!res.ok) return [];
  const items = (await res.json()) as { name: string; id: string | null }[];
  const out: string[] = [];
  for (const it of items) {
    const full = `${prefix.replace(/\/$/, '')}/${it.name}`;
    if (it.id) out.push(full);
    else out.push(...(await adminStorageFiles(env, bucket, full, depth + 1)));
  }
  return out;
}
export async function adminStorageRemove(env: RsEnv, bucket: string, paths: string[]) {
  for (let k = 0; k < paths.length; k += 100) {
    await fetch(`${base()}/storage/v1/object/${bucket}`, { method: 'DELETE', headers: adminHeaders(env), body: JSON.stringify({ prefixes: paths.slice(k, k + 100) }) });
  }
}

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

/**
 * Crea una cuenta con nombre de usuario y contraseña (sin depender del correo de Supabase).
 * Valida los datos y devuelve el id del usuario nuevo. Errores: bad_username, weak_password,
 * username_taken, bad_email, email_in_use.
 */
export async function createUsernameAccount(env: RsEnv, input: { username: string; password: string; email?: string; meta?: Record<string, string> }) {
  const username = input.username.trim().toLowerCase();
  if (!USERNAME_RE.test(username)) throw new RsError(400, 'bad_username');
  const password = input.password;
  if (password.length < 8 || !/\d/.test(password) || !/\p{L}/u.test(password)) throw new RsError(400, 'weak_password');
  const taken = (await adminRest(env, `/rs_usernames?username=eq.${encodeURIComponent(username)}&select=user_id`)) as unknown[];
  if (taken.length) throw new RsError(409, 'username_taken');
  const given = (input.email ?? '').trim().toLowerCase();
  if (given && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(given)) throw new RsError(400, 'bad_email');
  // Sin correo, la cuenta usa una dirección interna que nunca recibe mensajes (.invalid);
  // la contraseña la puede cambiar RosenStudio desde su panel.
  const create = (email: string) =>
    adminAuth(env, '/admin/users', { method: 'POST', body: { email, password, email_confirm: true, user_metadata: { username, ...(input.meta ?? {}) } } }) as Promise<{ id: string }>;
  let uid: string;
  try {
    uid = (await create(given || `${username}@usuarios.invalid`)).id;
  } catch (e) {
    if (e instanceof RsError && (e.code === 'email_exists' || e.code === 'user_already_exists' || (e.status === 422 && given))) throw new RsError(409, 'email_in_use');
    // Si el proveedor no acepta la dirección interna, se prueba con otra reservada (example.com nunca recibe correo).
    if (!given && e instanceof RsError && e.status >= 400 && e.status < 500) uid = (await create(`${username}.${Date.now().toString(36)}@example.com`)).id;
    else throw e;
  }
  await adminRest(env, '/rs_usernames', { method: 'POST', body: { user_id: uid, username } });
  return { uid, username };
}

export function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
}

export function fail(e: unknown) {
  if (e instanceof RsError) return json({ error: e.code, detail: e.message }, e.status >= 400 && e.status < 600 ? e.status : 500);
  if (e instanceof SyntaxError) return json({ error: 'bad_request' }, 400);
  return json({ error: 'server_error', detail: String(e) }, 500);
}

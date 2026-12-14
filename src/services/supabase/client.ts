import { PUBLIC_CONFIG } from '@/config/public';

/**
 * Cliente mínimo para la API REST de Supabase (Auth, PostgREST y Storage),
 * sin dependencias. Guarda la sesión del dueño en localStorage, como hace
 * cualquier login web (solo tokens, nunca la contraseña).
 */
export interface StoredSession {
  access_token: string;
  refresh_token: string;
  expires_at: number; // segundos epoch
  user: { id: string; email: string };
}

const KEY = 'menu.auth';
const url = () => PUBLIC_CONFIG.supabaseUrl.replace(/\/$/, '');

export function loadSession(): StoredSession | null {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as StoredSession) : null;
  } catch {
    return null;
  }
}

export function saveSession(s: StoredSession | null) {
  try {
    if (s) localStorage.setItem(KEY, JSON.stringify(s));
    else localStorage.removeItem(KEY);
  } catch {
    /* sin almacenamiento */
  }
}

export function sessionFromTokenResponse(r: { access_token: string; refresh_token: string; expires_in?: number; expires_at?: number; user: { id: string; email?: string } }): StoredSession {
  return {
    access_token: r.access_token,
    refresh_token: r.refresh_token,
    expires_at: r.expires_at ?? Math.floor(Date.now() / 1000) + (r.expires_in ?? 3600),
    user: { id: r.user.id, email: r.user.email ?? '' },
  };
}

let refreshing: Promise<StoredSession | null> | null = null;

/** Devuelve un token vigente, renovándolo si está por vencer. */
export async function getAccessToken(): Promise<string | null> {
  const s = loadSession();
  if (!s) return null;
  if (s.expires_at - 60 > Date.now() / 1000) return s.access_token;
  refreshing ??= (async () => {
    try {
      const r = await authFetch('/token?grant_type=refresh_token', { refresh_token: s.refresh_token });
      const next = sessionFromTokenResponse(r);
      saveSession(next);
      return next;
    } catch {
      saveSession(null);
      return null;
    } finally {
      refreshing = null;
    }
  })();
  return (await refreshing)?.access_token ?? null;
}

export class SupabaseError extends Error {
  constructor(public status: number, public code: string, message: string) {
    super(message);
  }
}

async function parse(res: Response) {
  const text = await res.text();
  const data = text ? JSON.parse(text) : null;
  if (!res.ok) {
    const code = data?.error_code ?? data?.code ?? data?.error ?? String(res.status);
    throw new SupabaseError(res.status, code, data?.msg ?? data?.message ?? data?.error_description ?? res.statusText);
  }
  return data;
}

/** Llamada a /auth/v1 */
export async function authFetch(path: string, body?: unknown, opts: { method?: string; token?: string; query?: Record<string, string> } = {}) {
  const q = opts.query ? '?' + new URLSearchParams(opts.query) : '';
  const sep = path.includes('?') && q ? '&' + q.slice(1) : q;
  const res = await fetch(`${url()}/auth/v1${path}${sep}`, {
    method: opts.method ?? 'POST',
    headers: {
      apikey: PUBLIC_CONFIG.supabaseKey,
      'content-type': 'application/json',
      ...(opts.token ? { authorization: `Bearer ${opts.token}` } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  return parse(res);
}

/** Llamada a /rest/v1 (PostgREST). Usa la sesión si existe. */
export async function rest(path: string, init: { method?: string; body?: unknown; prefer?: string; auth?: boolean } = {}) {
  const token = init.auth === false ? null : await getAccessToken();
  const res = await fetch(`${url()}/rest/v1${path}`, {
    method: init.method ?? 'GET',
    headers: {
      apikey: PUBLIC_CONFIG.supabaseKey,
      authorization: `Bearer ${token ?? PUBLIC_CONFIG.supabaseKey}`,
      'content-type': 'application/json',
      ...(init.prefer ? { prefer: init.prefer } : {}),
    },
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
  });
  return parse(res);
}

/** Subida a Storage. */
export async function storageUpload(bucket: string, path: string, file: Blob) {
  const token = await getAccessToken();
  if (!token) throw new SupabaseError(401, 'no_session', 'Sin sesión');
  const res = await fetch(`${url()}/storage/v1/object/${bucket}/${path}`, {
    method: 'POST',
    headers: { apikey: PUBLIC_CONFIG.supabaseKey, authorization: `Bearer ${token}`, 'content-type': file.type || 'application/octet-stream', 'x-upsert': 'true', 'cache-control': '31536000' },
    body: file,
  });
  return parse(res);
}

/** Todos los archivos bajo una carpeta (recorre subcarpetas). */
export async function storageListAll(bucket: string, prefix: string, depth = 0): Promise<string[]> {
  const token = await getAccessToken();
  if (!token || depth > 3) return [];
  const res = await fetch(`${url()}/storage/v1/object/list/${bucket}`, {
    method: 'POST',
    headers: { apikey: PUBLIC_CONFIG.supabaseKey, authorization: `Bearer ${token}`, 'content-type': 'application/json' },
    body: JSON.stringify({ prefix, limit: 1000, offset: 0 }),
  });
  if (!res.ok) return [];
  const items = (await res.json()) as { name: string; id: string | null }[];
  const out: string[] = [];
  for (const it of items) {
    const full = `${prefix.replace(/\/$/, '')}/${it.name}`;
    if (it.id) out.push(full);
    else out.push(...(await storageListAll(bucket, full, depth + 1)));
  }
  return out;
}

export async function storageRemove(bucket: string, paths: string[]) {
  const token = await getAccessToken();
  if (!token) return;
  await fetch(`${url()}/storage/v1/object/${bucket}`, {
    method: 'DELETE',
    headers: { apikey: PUBLIC_CONFIG.supabaseKey, authorization: `Bearer ${token}`, 'content-type': 'application/json' },
    body: JSON.stringify({ prefixes: paths }),
  });
}

export function publicObjectUrl(bucket: string, path: string) {
  return `${url()}/storage/v1/object/public/${bucket}/${path}`;
}

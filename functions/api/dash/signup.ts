/**
 * /api/dash/signup — alta libre en el Business Dashboard (cualquiera con el enlace).
 * POST {username, password, email?, business?} → crea la cuenta (sin correo de confirmación),
 * su nombre de usuario y su configuración. La cuenta no tiene acceso a ningún menú ni página:
 * solo a sus propios datos del dashboard (Row Level Security por usuario).
 * Protección básica contra abuso: campo trampa y límite de altas por dirección IP.
 */
import { RsError, adminRest, createUsernameAccount, fail, json, type RsEnv } from '../../../src/server/rs';

const LIMIT = 5; // altas por IP por hora

async function throttle(request: Request) {
  const ip = request.headers.get('cf-connecting-ip') ?? 'local';
  const cache = (globalThis as unknown as { caches?: { default?: Cache } }).caches?.default;
  if (!cache) return;
  const key = new Request(`https://dash-signup.internal/${encodeURIComponent(ip)}`);
  const hit = await cache.match(key);
  const n = hit ? Number(await hit.text()) || 0 : 0;
  if (n >= LIMIT) throw new RsError(429, 'rate_limited');
  await cache.put(key, new Response(String(n + 1), { headers: { 'cache-control': 'max-age=3600' } }));
}

export const onRequestPost = async ({ request, env }: { request: Request; env: RsEnv }) => {
  try {
    const body = (await request.json()) as { username?: string; password?: string; email?: string; business?: string; website?: string };
    // Campo trampa: las personas no lo ven; los robots lo completan.
    if (body.website) return json({ error: 'bad_request' }, 400);
    await throttle(request);
    const business = String(body.business ?? '').trim().slice(0, 60);
    const { uid, username } = await createUsernameAccount(env, {
      username: String(body.username ?? ''),
      password: String(body.password ?? ''),
      email: String(body.email ?? ''),
      meta: { app: 'dashboard' },
    });
    await adminRest(env, '/dash_settings', { method: 'POST', prefer: 'resolution=merge-duplicates', body: { user_id: uid, business_name: business || null } }).catch(() => undefined);
    return json({ ok: true, login: username });
  } catch (e) {
    if (e instanceof RsError && e.status < 500 && e.status !== 404) return json({ error: e.code }, e.status);
    return fail(e);
  }
};

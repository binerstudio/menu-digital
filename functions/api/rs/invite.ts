/**
 * /api/rs/invite — invitaciones de RosenStudio.
 *   GET  ?t=<token>  → datos para la pantalla de bienvenida (negocio, si tiene página y/o menú).
 *   POST {token, username, password, email?} → crea la cuenta del dueño, su nombre de usuario
 *        y le da acceso SOLO a ese negocio. Si la persona ya tiene cuenta y está con la sesión
 *        iniciada (Authorization), se le suma el acceso a esa misma cuenta.
 */
import { RsError, adminRest, callerId, createUsernameAccount, fail, json, logEvent, type RsEnv } from '../../../src/server/rs';

interface Invitation { token: string; business_id: string; role: string; email: string; expires_at: string; used_at: string | null }

async function loadInvitation(env: RsEnv, token: string) {
  if (!/^[a-f0-9]{32,80}$/.test(token)) return { inv: null, reason: 'invalid' as const };
  const rows = (await adminRest(env, `/rs_invitations?token=eq.${token}&select=*`)) as Invitation[];
  const inv = rows[0];
  if (!inv) return { inv: null, reason: 'invalid' as const };
  if (inv.used_at) return { inv: null, reason: 'used' as const };
  if (new Date(inv.expires_at).getTime() < Date.now()) return { inv: null, reason: 'expired' as const };
  return { inv, reason: null };
}

async function businessInfo(env: RsEnv, id: string) {
  const [biz, client, site, menu] = await Promise.all([
    adminRest(env, `/menu_businesses?id=eq.${encodeURIComponent(id)}&select=slug`) as Promise<{ slug: string }[]>,
    adminRest(env, `/rs_clients?business_id=eq.${encodeURIComponent(id)}&select=name`) as Promise<{ name: string }[]>,
    adminRest(env, `/site_versions?business_id=eq.${encodeURIComponent(id)}&status=eq.published&select=business_id`).catch(() => []) as Promise<unknown[]>,
    adminRest(env, `/menu_versions?business_id=eq.${encodeURIComponent(id)}&status=eq.published&select=business_id`) as Promise<unknown[]>,
  ]);
  return { slug: biz[0]?.slug ?? '', name: client[0]?.name ?? biz[0]?.slug ?? '', hasSite: site.length > 0, hasMenu: menu.length > 0 };
}

export const onRequestGet = async ({ request, env }: { request: Request; env: RsEnv }) => {
  try {
    const token = new URL(request.url).searchParams.get('t') ?? '';
    const { inv, reason } = await loadInvitation(env, token);
    if (!inv) return json({ valid: false, reason });
    return json({ valid: true, role: inv.role, email: inv.email, ...(await businessInfo(env, inv.business_id)) });
  } catch (e) {
    return fail(e);
  }
};

export const onRequestPost = async ({ request, env }: { request: Request; env: RsEnv }) => {
  try {
    const body = (await request.json().catch(() => ({}))) as { token?: string; username?: string; password?: string; email?: string };
    const token = String(body.token ?? '');
    const { inv, reason } = await loadInvitation(env, token);
    if (!inv) return json({ error: reason }, 400);

    let uid = await callerId(request);
    const username = String(body.username ?? '').trim().toLowerCase();
    if (!uid) {
      try {
        uid = (await createUsernameAccount(env, { username, password: String(body.password ?? ''), email: String(body.email ?? '') })).uid;
      } catch (e) {
        if (e instanceof RsError && e.status < 500) return json({ error: e.code }, e.status);
        throw e;
      }
    }

    await adminRest(env, '/menu_owners', { method: 'POST', prefer: 'resolution=ignore-duplicates', body: { business_id: inv.business_id, user_id: uid } });
    await adminRest(env, `/rs_invitations?token=eq.${token}`, { method: 'PATCH', body: { used_at: new Date().toISOString(), used_by: uid } });
    await logEvent(env, inv.business_id, 'accepted', username || 'cuenta existente', uid);
    const info = await businessInfo(env, inv.business_id);
    return json({ ok: true, login: username, ...info });
  } catch (e) {
    return fail(e);
  }
};

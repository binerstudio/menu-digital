/**
 * /api/rs/invite — invitaciones de RosenStudio.
 *   GET  ?t=<token>  → datos para la pantalla de bienvenida (negocio, si tiene página y/o menú).
 *   POST {token, username, password, email?} → crea la cuenta del dueño, su nombre de usuario
 *        y le da acceso SOLO a ese negocio. Si la persona ya tiene cuenta y está con la sesión
 *        iniciada (Authorization), se le suma el acceso a esa misma cuenta.
 */
import { RsError, USERNAME_RE, adminAuth, adminRest, callerId, fail, json, logEvent, type RsEnv } from '../../../src/server/rs';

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
      if (!USERNAME_RE.test(username)) return json({ error: 'bad_username' }, 400);
      const password = String(body.password ?? '');
      if (password.length < 8 || !/\d/.test(password) || !/\p{L}/u.test(password)) return json({ error: 'weak_password' }, 400);
      const taken = (await adminRest(env, `/rs_usernames?username=eq.${encodeURIComponent(username)}&select=user_id`)) as unknown[];
      if (taken.length) return json({ error: 'username_taken' }, 409);
      const given = String(body.email ?? '').trim().toLowerCase();
      if (given && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(given)) return json({ error: 'bad_email' }, 400);
      // Sin correo, la cuenta usa una dirección interna que nunca recibe mensajes (.invalid);
      // la contraseña la puede cambiar RosenStudio desde su panel.
      const create = (email: string) =>
        adminAuth(env, '/admin/users', { method: 'POST', body: { email, password, email_confirm: true, user_metadata: { username } } }) as Promise<{ id: string }>;
      try {
        uid = (await create(given || `${username}@usuarios.invalid`)).id;
      } catch (e) {
        if (e instanceof RsError && (e.code === 'email_exists' || e.code === 'user_already_exists' || (e.status === 422 && given))) return json({ error: 'email_in_use' }, 409);
        // Si el proveedor no acepta la dirección interna, se prueba con otra reservada (example.com nunca recibe correo).
        if (!given && e instanceof RsError && e.status >= 400 && e.status < 500) uid = (await create(`${username}.${Date.now().toString(36)}@example.com`)).id;
        else throw e;
      }
      await adminRest(env, '/rs_usernames', { method: 'POST', body: { user_id: uid, username } });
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

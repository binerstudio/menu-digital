/**
 * POST /api/rs/admin — acciones del panel RosenStudio que necesitan la clave secreta.
 *   {action:'reset_password', businessId, userId, password}
 *   {action:'status'} → si la clave secreta está configurada
 * Solo para administradores (tabla rs_admins).
 */
import { adminAuth, callerId, fail, isAdmin, json, logEvent, secretKey, type RsEnv } from '../../../src/server/rs';

export const onRequestPost = async ({ request, env }: { request: Request; env: RsEnv }) => {
  try {
    const body = (await request.json().catch(() => ({}))) as { action?: string; businessId?: string; userId?: string; password?: string };
    if (body.action === 'status') return json({ secret: !!secretKey(env) });
    const uid = await callerId(request);
    if (!(await isAdmin(env, uid))) return json({ error: 'not_admin' }, 403);

    if (body.action === 'reset_password') {
      const password = String(body.password ?? '');
      if (password.length < 8) return json({ error: 'weak_password' }, 400);
      if (!/^[0-9a-f-]{36}$/.test(String(body.userId))) return json({ error: 'bad_user' }, 400);
      await adminAuth(env, `/admin/users/${body.userId}`, { method: 'PUT', body: { password } });
      if (body.businessId) await logEvent(env, body.businessId, 'password_reset', String(body.userId), uid);
      return json({ ok: true });
    }
    return json({ error: 'bad_action' }, 400);
  } catch (e) {
    return fail(e);
  }
};

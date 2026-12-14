/**
 * POST /api/rs/admin — acciones del panel RosenStudio que necesitan la clave secreta.
 *   {action:'reset_password', businessId, userId, password}
 *   {action:'delete_client', businessId} → borra el cliente (fotos incluidas). Solo negocios de rs_clients.
 *   {action:'status'} → si la clave secreta está configurada
 * Solo para administradores (tabla rs_admins).
 */
import { adminAuth, adminRest, adminStorageFiles, adminStorageRemove, callerId, fail, isAdmin, json, logEvent, secretKey, type RsEnv } from '../../../src/server/rs';
import { PUBLIC_CONFIG } from '../../../src/config/public';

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
    if (body.action === 'delete_client') {
      const id = String(body.businessId ?? '');
      if (!/^[a-z0-9_-]{2,80}$/i.test(id)) return json({ error: 'bad_business' }, 400);
      // Solo clientes del panel: nunca los maestros ni otros negocios.
      const rows = (await adminRest(env, `/rs_clients?business_id=eq.${encodeURIComponent(id)}&select=business_id`)) as unknown[];
      if (!rows.length) return json({ error: 'not_found' }, 404);
      const files = await adminStorageFiles(env, PUBLIC_CONFIG.imagesBucket, id);
      await adminStorageRemove(env, PUBLIC_CONFIG.imagesBucket, files);
      // Borra el negocio: en cascada se van página, menú, accesos, datos del panel, pagos, historial e invitaciones.
      await adminRest(env, `/menu_businesses?id=eq.${encodeURIComponent(id)}`, { method: 'DELETE' });
      return json({ ok: true, photos: files.length });
    }
    return json({ error: 'bad_action' }, 400);
  } catch (e) {
    return fail(e);
  }
};

/**
 * POST /api/rs/login — entrar con nombre de usuario (o correo) y contraseña.
 * El nombre de usuario se traduce al correo con la clave secreta, en el servidor
 * (así nadie puede averiguar el correo de otro desde el navegador).
 */
import { RsError, USERNAME_RE, adminAuth, adminRest, fail, json, passwordGrant, type RsEnv } from '../../../src/server/rs';

export const onRequestPost = async ({ request, env }: { request: Request; env: RsEnv }) => {
  try {
    const body = (await request.json().catch(() => ({}))) as { login?: string; password?: string };
    const login = String(body.login ?? '').trim().toLowerCase();
    const password = String(body.password ?? '');
    if (!login || !password) return json({ error: 'invalid_credentials' }, 400);

    let email = login;
    if (!login.includes('@')) {
      if (!USERNAME_RE.test(login)) return json({ error: 'invalid_credentials' }, 400);
      const rows = (await adminRest(env, `/rs_usernames?username=eq.${encodeURIComponent(login)}&select=user_id`)) as { user_id: string }[];
      if (!rows[0]) return json({ error: 'invalid_credentials' }, 400);
      const user = (await adminAuth(env, `/admin/users/${rows[0].user_id}`)) as { email?: string };
      if (!user.email) return json({ error: 'invalid_credentials' }, 400);
      email = user.email;
    }
    try {
      return json(await passwordGrant(email, password));
    } catch (e) {
      if (e instanceof RsError && e.status === 429) return json({ error: 'rate_limited' }, 429);
      return json({ error: 'invalid_credentials' }, 400);
    }
  } catch (e) {
    return fail(e);
  }
};

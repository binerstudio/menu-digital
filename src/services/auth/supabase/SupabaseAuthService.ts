import type { Session } from '@/domain/types';
import type { AuthError, AuthResult, AuthService } from '../AuthService';
import {
  SupabaseError, authFetch, getAccessToken, loadSession, rest, saveSession, sessionFromTokenResponse, type StoredSession,
} from '@/services/supabase/client';

/**
 * Autenticación real con Supabase Auth.
 * - Contraseñas: las guarda Supabase con hash (bcrypt). Nadie puede leerlas.
 * - Registro: el dueño ingresa su correo → recibe un enlace → al abrirlo crea su contraseña.
 * - Recuperación: enlace seguro de un solo uso enviado por correo.
 * - Qué negocios puede editar: tabla menu_owners (la asigna el vendedor).
 */
export class SupabaseAuthService implements AuthService {
  readonly mode = 'provider' as const;
  private listeners = new Set<(s: Session | null) => void>();
  private current: Session | null | undefined;

  constructor() {
    this.consumeUrlSession();
  }

  /** Los enlaces de correo vuelven con #access_token=…&refresh_token=… */
  private consumeUrlSession() {
    if (typeof location === 'undefined' || !location.hash.includes('access_token=')) return;
    const p = new URLSearchParams(location.hash.slice(1));
    const access = p.get('access_token');
    const refresh = p.get('refresh_token');
    if (access && refresh) {
      const payload = decodeJwt(access);
      saveSession({
        access_token: access,
        refresh_token: refresh,
        expires_at: Number(p.get('expires_at')) || Math.floor(Date.now() / 1000) + Number(p.get('expires_in') || 3600),
        user: { id: payload.sub, email: payload.email ?? '' },
      });
    }
    history.replaceState(history.state, '', location.pathname + location.search);
  }

  async getSession() {
    if (this.current !== undefined) return this.current;
    const token = await getAccessToken();
    const s = loadSession();
    this.current = token && s ? await this.buildSession(s, token) : null;
    return this.current;
  }

  onChange(cb: (s: Session | null) => void) {
    this.listeners.add(cb);
    return () => this.listeners.delete(cb);
  }

  async signIn(email: string, password: string): Promise<AuthResult> {
    try {
      const login = email.trim();
      // Sin "@" es un nombre de usuario de RosenStudio: lo resuelve el servidor (/api/rs/login).
      const r = login.includes('@') ? await authFetch('/token?grant_type=password', { email: login, password }) : await usernameLogin(login, password);
      const s = sessionFromTokenResponse(r);
      saveSession(s);
      this.emit(await this.buildSession(s, s.access_token));
      return { ok: true };
    } catch (e) {
      return { ok: false, error: mapError(e) };
    }
  }

  async signOut() {
    const token = await getAccessToken();
    if (token) await authFetch('/logout', undefined, { token }).catch(() => {});
    saveSession(null);
    this.emit(null);
  }

  async registerEmail(email: string): Promise<AuthResult> {
    try {
      await authFetch('/otp', { email: email.trim(), create_user: true }, { query: { redirect_to: this.redirect('/set-password') } });
      return { ok: true };
    } catch (e) {
      return { ok: false, error: mapError(e) };
    }
  }

  async completeRegistration(_token: string, password: string) {
    return this.setPassword(password);
  }

  async requestPasswordReset(email: string): Promise<AuthResult> {
    try {
      await authFetch('/recover', { email: email.trim() }, { query: { redirect_to: this.redirect('/reset') } });
    } catch (e) {
      // No revelamos si el correo existe; solo informamos errores de red/límite.
      const err = mapError(e);
      if (err === 'network' || err === 'rate_limited') return { ok: false, error: err };
    }
    return { ok: true };
  }

  async resetPassword(_token: string, newPassword: string) {
    return this.setPassword(newPassword);
  }

  private async setPassword(password: string): Promise<AuthResult> {
    const token = await getAccessToken();
    if (!token) return { ok: false, error: 'invalid_or_expired_link' };
    try {
      await authFetch('/user', { password }, { method: 'PUT', token });
      const s = loadSession();
      if (s) this.emit(await this.buildSession(s, token));
      return { ok: true };
    } catch (e) {
      return { ok: false, error: mapError(e) };
    }
  }

  /** Dirección a la que vuelven los enlaces del correo (mismo dominio y negocio). */
  private redirect(sub: string) {
    const m = location.pathname.match(/^(.*?)\/admin(\/|$)/);
    return `${location.origin}${m ? m[1] : ''}/admin${sub}`;
  }

  private async buildSession(s: StoredSession, token: string): Promise<Session> {
    let businessIds: string[] = [];
    try {
      const rows: { business_id: string }[] = await rest(`/menu_owners?select=business_id&user_id=eq.${s.user.id}`);
      businessIds = rows.map((r) => r.business_id);
    } catch {
      /* sin permisos todavía */
    }
    return { userId: s.user.id, email: s.user.email, accessToken: token, businessIds };
  }

  private emit(s: Session | null) {
    this.current = s;
    this.listeners.forEach((l) => l(s));
  }
}

async function usernameLogin(login: string, password: string) {
  const res = await fetch('/api/rs/login', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ login, password }) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new SupabaseError(res.status, data.error === 'not_configured' ? 'not_configured' : data.error === 'rate_limited' ? 'over_request_rate_limit' : 'invalid_credentials', data.error ?? 'error');
  return data;
}

function decodeJwt(t: string): { sub: string; email?: string } {
  try {
    return JSON.parse(atob(t.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
  } catch {
    return { sub: '' };
  }
}

function mapError(e: unknown): AuthError {
  if (!(e instanceof SupabaseError)) return 'network';
  const c = e.code.toLowerCase();
  if (c === 'not_configured') return 'not_configured';
  if (c.includes('invalid_credentials') || c === 'invalid_grant') return 'invalid_credentials';
  if (c.includes('email_not_confirmed')) return 'email_not_verified';
  if (c.includes('weak_password') || c.includes('same_password')) return 'weak_password';
  if (c.includes('rate_limit') || e.status === 429) return 'rate_limited';
  if (e.status === 401 || c.includes('otp_expired') || c.includes('bad_jwt')) return 'invalid_or_expired_link';
  if (e.status === 400) return 'invalid_credentials';
  return 'network';
}

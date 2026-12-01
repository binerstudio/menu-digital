import type { Session } from '@/domain/types';
import type { AuthResult, AuthService } from '../AuthService';

/**
 * Autenticación de DEMOSTRACIÓN. No es segura y no pretende serlo:
 *
 * - Existe solo para poder probar el editor mientras no hay proveedor real.
 * - Las credenciales de prueba son públicas y se muestran en la pantalla de acceso.
 * - La sesión vive en memoria (se pierde al recargar) y no protege nada real,
 *   porque en modo demo tampoco hay datos persistentes que proteger.
 * - Registro, verificación y recuperación responden 'not_configured'.
 */
export class DemoAuthService implements AuthService {
  readonly mode = 'demo' as const;
  private session: Session | null = null;
  private listeners = new Set<(s: Session | null) => void>();

  constructor(private accounts: { email: string; businessId: string }[], readonly demoPassword: string) {}

  /** Cuentas de prueba visibles en la pantalla de acceso (solo modo demo). */
  demoAccountFor(businessId: string) {
    return this.accounts.find((a) => a.businessId === businessId) ?? null;
  }

  async getSession() {
    return this.session;
  }

  onChange(cb: (s: Session | null) => void) {
    this.listeners.add(cb);
    return () => this.listeners.delete(cb);
  }

  async signIn(email: string, password: string): Promise<AuthResult> {
    const acc = this.accounts.find((a) => a.email.toLowerCase() === email.trim().toLowerCase());
    if (!acc || password !== this.demoPassword) return { ok: false, error: 'invalid_credentials' };
    this.set({ userId: `demo_${acc.businessId}`, email: acc.email, businessIds: [acc.businessId] });
    return { ok: true };
  }

  async signOut() {
    this.set(null);
  }

  async registerEmail(): Promise<AuthResult> {
    return { ok: false, error: 'not_configured' };
  }
  async completeRegistration(): Promise<AuthResult> {
    return { ok: false, error: 'not_configured' };
  }
  async requestPasswordReset(): Promise<AuthResult> {
    return { ok: false, error: 'not_configured' };
  }
  async resetPassword(): Promise<AuthResult> {
    return { ok: false, error: 'not_configured' };
  }

  private set(s: Session | null) {
    this.session = s;
    this.listeners.forEach((l) => l(s));
  }
}

import type { Session } from '@/domain/types';

export type AuthResult =
  | { ok: true }
  | { ok: false; error: AuthError };

export type AuthError =
  | 'invalid_credentials'
  | 'email_not_verified'
  | 'email_in_use'
  | 'weak_password'
  | 'invalid_or_expired_link'
  | 'not_configured'
  | 'rate_limited'
  | 'network';

/**
 * Contrato de autenticación de los dueños.
 *
 * Reglas que cualquier implementación real debe cumplir:
 * - Las contraseñas las guarda y verifica el proveedor (hash con bcrypt/argon2).
 *   La app nunca las guarda ni las puede leer, y el vendedor tampoco.
 * - La verificación de correo y la recuperación de contraseña se hacen con
 *   enlaces de un solo uso y con vencimiento, enviados por el proveedor.
 * - Los permisos sobre cada negocio se validan EN EL SERVIDOR (por ejemplo con
 *   Row Level Security); lo que hace la interfaz es solo de conveniencia.
 */
export interface AuthService {
  /** 'demo' = sin seguridad real; 'provider' = proveedor real conectado. */
  readonly mode: 'demo' | 'provider';
  getSession(): Promise<Session | null>;
  onChange(cb: (s: Session | null) => void): () => void;

  signIn(email: string, password: string): Promise<AuthResult>;
  signOut(): Promise<void>;

  /** Registra el correo y envía el enlace de verificación. */
  registerEmail(email: string): Promise<AuthResult>;
  /** Se llama al abrir el enlace de verificación; crea la contraseña. */
  completeRegistration(token: string, password: string): Promise<AuthResult>;
  /** Envía un enlace seguro de recuperación al correo (si existe). */
  requestPasswordReset(email: string): Promise<AuthResult>;
  /** Se llama al abrir el enlace de recuperación. */
  resetPassword(token: string, newPassword: string): Promise<AuthResult>;
}

export const MIN_PASSWORD_LENGTH = 8;

export function passwordIssues(pw: string): string[] {
  const issues: string[] = [];
  if (pw.length < MIN_PASSWORD_LENGTH) issues.push(`Mínimo ${MIN_PASSWORD_LENGTH} caracteres`);
  if (!/[A-Za-z֐-׿Ѐ-ӿ]/.test(pw) || !/\d/.test(pw)) issues.push('Combiná letras y números');
  return issues;
}

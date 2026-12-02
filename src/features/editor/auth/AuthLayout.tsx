import type { ReactNode } from 'react';
import { useT, EdLangSwitch } from '@/features/editor/i18n';
import { Link, useBase } from '@/app/router';
import { services } from '@/services';
import type { AuthError } from '@/services/auth/AuthService';
import { IconBack } from '@/ui/icons';

export function AuthLayout({ title, subtitle, children, backTo }: { title: string; subtitle?: string; children: ReactNode; backTo?: string }) {
  const t = useT();
  const base = useBase();
  return (
    <main className="ed auth">
      <div className="auth__card">
        <div className="auth__lang"><EdLangSwitch /></div>
        <Link to={backTo ?? (base || '/')} className="auth__back">
          <IconBack size={16} className="flip-rtl" /> {backTo ? t('Volver') : t('Volver al menú')}
        </Link>
        <h1 className="auth__title">{title}</h1>
        {subtitle && <p className="auth__subtitle">{subtitle}</p>}
        {services.auth.mode === 'demo' && <NotConfiguredNote />}
        {children}
      </div>
    </main>
  );
}

export function NotConfiguredNote() {
  const t = useT();
  return (
    <p className="note note--warn">
      <strong>{t("Modo demostración.")}</strong> {t("Todavía no hay un proveedor de autenticación conectado: este acceso no es seguro\n      y los cambios no se guardan de forma permanente.")}
    </p>
  );
}

export function authMessage(e: AuthError): string {
  switch (e) {
    case 'invalid_credentials': return 'Correo o contraseña incorrectos.';
    case 'email_not_verified': return 'Primero verificá tu correo con el enlace que te enviamos.';
    case 'email_in_use': return 'Ese correo ya está registrado.';
    case 'weak_password': return 'La contraseña es demasiado débil.';
    case 'invalid_or_expired_link': return 'El enlace no es válido o venció. Pedí uno nuevo.';
    case 'rate_limited': return 'Demasiados intentos. Esperá unos minutos y probá de nuevo.';
    case 'not_configured': return 'Esta función queda activa cuando se conecte el proveedor de autenticación.';
    default: return 'No se pudo conectar. Probá de nuevo.';
  }
}

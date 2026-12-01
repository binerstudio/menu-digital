import { useState, type FormEvent } from 'react';
import { Link, useBase } from '@/app/router';
import { services } from '@/services';
import { passwordIssues } from '@/services/auth/AuthService';
import { AuthLayout, authMessage } from './AuthLayout';

/**
 * Flujo de acceso: registro de correo → verificación por enlace → crear contraseña,
 * y recuperación de contraseña por enlace. Toda la seguridad la aporta el
 * proveedor real (ver AuthService); estas pantallas solo recogen los datos.
 */

function useLoginHref() {
  return `${useBase()}/admin/login`;
}

/** 1. Registrar un correo privado: el proveedor envía el enlace de verificación. */
export function RegisterPage() {
  const login = useLoginHref();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    const r = await services.auth.registerEmail(email);
    setBusy(false);
    if (r.ok) setSent(true);
    else setError(authMessage(r.error));
  }

  if (sent) {
    return (
      <AuthLayout title="Revisá tu correo" backTo={login}>
        <p className="auth__subtitle">
          Te enviamos un enlace a <strong>{email}</strong>. Abrilo para verificar el correo y crear tu contraseña.
        </p>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title="Registrar correo" subtitle="Usá un correo privado al que solo vos tengas acceso." backTo={login}>
      <form className="form" onSubmit={submit}>
        <label className="field">
          <span>Correo</span>
          <input type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        {error && <p className="form__error" role="alert">{error}</p>}
        <button className="ed-btn ed-btn--primary ed-btn--block" disabled={busy}>Enviar enlace de verificación</button>
      </form>
    </AuthLayout>
  );
}

function NewPasswordForm({ cta, onSubmit }: { cta: string; onSubmit: (pw: string) => Promise<string | null> }) {
  const [pw, setPw] = useState('');
  const [pw2, setPw2] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const issues = passwordIssues(pw);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (issues.length) return setError(issues.join('. ') + '.');
    if (pw !== pw2) return setError('Las contraseñas no coinciden.');
    setBusy(true);
    setError('');
    const err = await onSubmit(pw);
    setBusy(false);
    if (err) setError(err);
  }

  return (
    <form className="form" onSubmit={submit}>
      <label className="field">
        <span>Nueva contraseña</span>
        <input type="password" autoComplete="new-password" required value={pw} onChange={(e) => setPw(e.target.value)} />
      </label>
      {pw && issues.length > 0 && <p className="field__hint">{issues.join(' · ')}</p>}
      <label className="field">
        <span>Repetir contraseña</span>
        <input type="password" autoComplete="new-password" required value={pw2} onChange={(e) => setPw2(e.target.value)} />
      </label>
      {error && <p className="form__error" role="alert">{error}</p>}
      <button className="ed-btn ed-btn--primary ed-btn--block" disabled={busy}>{cta}</button>
    </form>
  );
}

const tokenFromUrl = () => new URLSearchParams(location.search).get('token') ?? '';

/** 2. Se abre desde el enlace de verificación: crea la contraseña. */
export function SetPasswordPage() {
  const login = useLoginHref();
  const [done, setDone] = useState(false);
  if (done) {
    return (
      <AuthLayout title="¡Listo!" backTo={login}>
        <p className="auth__subtitle">Tu correo quedó verificado y la contraseña creada.</p>
        <Link to={login} className="ed-btn ed-btn--primary ed-btn--block">Ingresar</Link>
      </AuthLayout>
    );
  }
  return (
    <AuthLayout title="Crear contraseña" subtitle="Elegí la contraseña para entrar a tu editor." backTo={login}>
      <NewPasswordForm
        cta="Crear contraseña"
        onSubmit={async (pw) => {
          const r = await services.auth.completeRegistration(tokenFromUrl(), pw);
          if (r.ok) setDone(true);
          return r.ok ? null : authMessage(r.error);
        }}
      />
    </AuthLayout>
  );
}

/** 3. Pedir enlace de recuperación. La respuesta es la misma exista o no el correo. */
export function ForgotPage() {
  const login = useLoginHref();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError('');
    const r = await services.auth.requestPasswordReset(email);
    if (r.ok) setSent(true);
    else setError(authMessage(r.error));
  }

  return (
    <AuthLayout title="Recuperar contraseña" subtitle="Te enviamos un enlace seguro para crear una nueva." backTo={login}>
      {sent ? (
        <p className="note">Si <strong>{email}</strong> está registrado, vas a recibir un enlace en unos minutos.</p>
      ) : (
        <form className="form" onSubmit={submit}>
          <label className="field">
            <span>Correo</span>
            <input type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>
          {error && <p className="form__error" role="alert">{error}</p>}
          <button className="ed-btn ed-btn--primary ed-btn--block">Enviar enlace</button>
        </form>
      )}
    </AuthLayout>
  );
}

/** 4. Se abre desde el enlace de recuperación. */
export function ResetPage() {
  const login = useLoginHref();
  const [done, setDone] = useState(false);
  return (
    <AuthLayout title="Nueva contraseña" backTo={login}>
      {done ? (
        <>
          <p className="auth__subtitle">Contraseña actualizada.</p>
          <Link to={login} className="ed-btn ed-btn--primary ed-btn--block">Ingresar</Link>
        </>
      ) : (
        <NewPasswordForm
          cta="Guardar contraseña"
          onSubmit={async (pw) => {
            const r = await services.auth.resetPassword(tokenFromUrl(), pw);
            if (r.ok) setDone(true);
            return r.ok ? null : authMessage(r.error);
          }}
        />
      )}
    </AuthLayout>
  );
}

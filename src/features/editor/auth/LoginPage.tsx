import { useState, type FormEvent } from 'react';
import type { Business } from '@/domain/types';
import { Link, useBase } from '@/app/router';
import { services } from '@/services';
import { DemoAuthService } from '@/services/auth/demo/DemoAuthService';
import { AuthLayout, authMessage } from './AuthLayout';

export function LoginPage({ business, wrongAccount }: { business: Business; wrongAccount: boolean }) {
  const base = useBase();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(wrongAccount ? 'Esta cuenta no tiene acceso a este negocio.' : '');
  const [busy, setBusy] = useState(false);
  const demo = services.auth instanceof DemoAuthService ? services.auth.demoAccountFor(business.id) : null;

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    const r = await services.auth.signIn(email, password);
    setBusy(false);
    if (!r.ok) setError(authMessage(r.error));
  }

  return (
    <AuthLayout title="Acceso del dueño" subtitle="Ingresá para editar tu menú.">
      {demo && services.auth instanceof DemoAuthService && (
        <div className="note">
          Datos de prueba: <code>{demo.email}</code> · <code>{services.auth.demoPassword}</code>
          <button
            type="button"
            className="link-btn"
            onClick={() => {
              setEmail(demo.email);
              setPassword((services.auth as DemoAuthService).demoPassword);
            }}
          >
            Completar
          </button>
        </div>
      )}
      <form className="form" onSubmit={submit}>
        <label className="field">
          <span>Correo</span>
          <input type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label className="field">
          <span>Contraseña</span>
          <input type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        {error && <p className="form__error" role="alert">{error}</p>}
        <button className="ed-btn ed-btn--primary ed-btn--block" disabled={busy}>
          {busy ? 'Ingresando…' : 'Ingresar'}
        </button>
      </form>
      <div className="auth__links">
        <Link to={`${base}/admin/forgot`}>Olvidé mi contraseña</Link>
        <Link to={`${base}/admin/register`}>Registrar mi correo</Link>
      </div>
    </AuthLayout>
  );
}

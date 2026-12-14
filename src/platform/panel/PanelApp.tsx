/**
 * Panel de RosenStudio (/panel): solo para el administrador.
 * Clientes, alta desde los maestros, invitaciones, dominio, NFC, pagos, estado e historial.
 */
import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import type { Session } from '@/domain/types';
import { Link, navigate } from '@/app/router';
import { services } from '@/services';
import { ensureStylesheet } from '@/lib/assets';
import { platform } from '../service';
import { ClientsPage, NewClientPage } from './clients';
import { ClientPage } from './client';
import { MastersPage } from './masters';

export default function PanelApp({ pathname }: { pathname: string }) {
  const sub = pathname.replace(/^\/panel/, '') || '/';
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  const [admin, setAdmin] = useState<boolean | null | undefined>(undefined);
  const [cssReady, setCssReady] = useState(false);

  useEffect(() => {
    ensureStylesheet('panel').then(() => setCssReady(true));
    document.title = 'RosenStudio · Panel';
    document.documentElement.lang = 'es';
    document.documentElement.dir = 'ltr';
    document.documentElement.style.colorScheme = 'light';
    services.auth.getSession().then(setSession);
    return services.auth.onChange(setSession);
  }, []);

  useEffect(() => {
    if (!session) return setAdmin(undefined);
    platform.isAdmin().then(setAdmin, () => setAdmin(false));
  }, [session]);

  if (!cssReady || session === undefined || (session && admin === undefined)) return <div className="ed-loading" aria-busy="true" />;
  if (!session) return <PanelLogin />;
  if (admin === null) return <SetupNeeded />;
  if (!admin) return <NotAdmin email={session.email} />;

  let page: ReactNode;
  let tab: 'clients' | 'masters' = 'clients';
  const client = sub.match(/^\/c\/([^/]+)/);
  if (sub.startsWith('/nuevo')) page = <NewClientPage />;
  else if (client) page = <ClientPage id={decodeURIComponent(client[1])} />;
  else if (sub.startsWith('/plantillas')) {
    page = <MastersPage />;
    tab = 'masters';
  } else page = <ClientsPage />;

  return (
    <div className="ed rs">
      <header className="ed-top">
        <div className="ed-top__title">
          <span className="ed-top__eyebrow">Panel</span>
          <strong>RosenStudio</strong>
        </div>
        <div className="ed-top__actions">
          <span className="rs-who">{session.email}</span>
          <button type="button" className="ed-icon-btn" title="Cerrar sesión" aria-label="Cerrar sesión" onClick={() => services.auth.signOut()}>
            <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l5-5-5-5M15 12H3" /></svg>
          </button>
        </div>
      </header>
      {platform.mode === 'local' && <p className="ed-demo">Modo demostración: los clientes se guardan solo en este navegador.</p>}
      <nav className="ed-tabs" aria-label="Secciones">
        <Link to="/panel" className={tab === 'clients' ? 'is-active' : ''}>Clientes</Link>
        <Link to="/panel/plantillas" className={tab === 'masters' ? 'is-active' : ''}>Plantillas</Link>
      </nav>
      <main className="ed-main rs-main">{page}</main>
    </div>
  );
}

function PanelLogin() {
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const demo = services.auth.mode === 'demo';
  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    const r = await services.auth.signIn(login, password);
    setBusy(false);
    if (!r.ok) setError(r.error === 'rate_limited' ? 'Demasiados intentos. Esperá unos minutos.' : r.error === 'network' ? 'Sin conexión.' : 'Usuario o contraseña incorrectos.');
  }
  return (
    <div className="ed rs rs-auth">
      <form className="auth__card" onSubmit={submit}>
        <p className="rs-brand">RosenStudio</p>
        <h1>Panel de administración</h1>
        <p className="ed-muted">Solo para el administrador de RosenStudio.</p>
        <label className="field">
          <span>Correo o usuario</span>
          <input type="text" inputMode="email" autoCapitalize="none" autoComplete="username" required value={login} onChange={(e) => setLogin(e.target.value)} />
        </label>
        <label className="field">
          <span>Contraseña</span>
          <input type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        {error && <p className="form__error" role="alert">{error}</p>}
        <button type="submit" className="ed-btn ed-btn--primary ed-btn--block" disabled={busy}>{busy ? 'Entrando…' : 'Entrar'}</button>
        {demo && (
          <p className="note">
            Demostración: <code>admin@demo.rosenstudio</code> · <code>demo1234</code>
          </p>
        )}
      </form>
    </div>
  );
}

function SetupNeeded() {
  return (
    <div className="ed rs rs-auth">
      <div className="auth__card">
        <p className="rs-brand">RosenStudio</p>
        <h1>Falta un paso en Supabase</h1>
        <p>El panel necesita sus tablas en la base de datos. Pegá y ejecutá una sola vez el archivo <code>supabase/platform.sql</code> en Supabase → SQL Editor → New query → Run.</p>
        <p className="ed-muted">No cambia nada de los menús ni de las páginas que ya funcionan.</p>
        <button type="button" className="ed-btn ed-btn--ghost ed-btn--block" onClick={() => location.reload()}>Ya lo ejecuté, volver a intentar</button>
        <button type="button" className="link-btn" onClick={() => services.auth.signOut()}>Cerrar sesión</button>
      </div>
    </div>
  );
}

function NotAdmin({ email }: { email: string }) {
  return (
    <div className="ed rs rs-auth">
      <div className="auth__card">
        <p className="rs-brand">RosenStudio</p>
        <h1>Esta cuenta no es administradora</h1>
        <p>Entraste como <strong>{email}</strong>. El panel de RosenStudio solo lo ve el administrador.</p>
        <p className="ed-muted">Si sos vos, revisá que en platform.sql esté tu correo en la parte "Vos como administrador" y volvé a ejecutarlo.</p>
        <button type="button" className="ed-btn ed-btn--ghost ed-btn--block" onClick={() => services.auth.signOut().then(() => navigate('/panel', { replace: true }))}>Entrar con otra cuenta</button>
      </div>
    </div>
  );
}

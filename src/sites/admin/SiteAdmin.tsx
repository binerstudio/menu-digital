/**
 * Panel privado de una página web: /w/<slug>/admin.
 * Reutiliza la autenticación de los menús (Supabase Auth: correo + contraseña, recuperación
 * por correo) y suma "Continuar con Google" cuando el proveedor está activado en Supabase.
 * Solo entra quien figura como dueño del negocio (tabla menu_owners): lo valida la base (RLS).
 */
import { useEffect, useState, type FormEvent } from 'react';
import type { Session } from '@/domain/types';
import { BaseContext, Link, navigate } from '@/app/router';
import { PUBLIC_CONFIG } from '@/config/public';
import { config } from '@/config/env';
import { services } from '@/services';
import { DemoAuthService } from '@/services/auth/demo/DemoAuthService';
import { EditorLocaleProvider } from '@/features/editor/i18n';
import { AuthLayout, authMessage } from '@/features/editor/auth/AuthLayout';
import { ForgotPage, RegisterPage, ResetPage, SetPasswordPage } from '@/features/editor/auth/AuthPages';
import type { SiteRecord } from '../types';
import { siteBase } from '../hostBase';
import { SiteEditorProvider } from './store';
import { SiteEditorShell } from './Shell';
import { useAT, useATFill } from './i18n';

const AUTH_ROUTES = ['/login', '/register', '/set-password', '/forgot', '/reset'];

function cssFor(name: string): string | null {
  try {
    return (JSON.parse(document.getElementById('site-assets')?.textContent || '{}') as Record<string, string>)[name] ?? null;
  } catch {
    return null;
  }
}

export default function SiteAdmin({ record, subpath }: { record: SiteRecord; subpath: string }) {
  // Estilos propios del panel de páginas web (se descargan solo acá).
  useEffect(() => {
    const href = cssFor('admin');
    if (!href || document.getElementById('site-admin-css')) return;
    const l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = href;
    l.id = 'site-admin-css';
    document.head.appendChild(l);
  }, []);
  return (
    <BaseContext.Provider value={siteBase(record.slug)}>
      <EditorLocaleProvider storageKey="site-editor.locale" fallback="he">
        <AdminRoutes record={record} subpath={subpath} />
      </EditorLocaleProvider>
    </BaseContext.Provider>
  );
}

function AdminRoutes({ record, subpath }: { record: SiteRecord; subpath: string }) {
  const base = siteBase(record.slug);
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  useATFill();

  useEffect(() => {
    services.auth.getSession().then(setSession);
    return services.auth.onChange(setSession);
  }, []);

  useEffect(() => {
    document.title = `Panel · ${record.content.brand.name}`;
    document.body.style.background = '';
    document.documentElement.style.colorScheme = 'light';
    delete document.documentElement.dataset.wsMotion;
  }, [record.content.brand.name]);

  const authorized = !!session && session.businessIds.includes(record.businessId);
  const isAuthRoute = AUTH_ROUTES.includes(subpath);

  useEffect(() => {
    if (session === undefined) return;
    if (!session && !isAuthRoute) navigate(`${base}/admin/login`, { replace: true });
    if (authorized && isAuthRoute) navigate(`${base}/admin`, { replace: true });
  }, [authorized, isAuthRoute, session, base]);

  if (session === undefined) return <div className="ed-loading" aria-busy="true" />;
  if (!authorized) {
    if (session && (!isAuthRoute || subpath === '/login')) return <NoAccess email={session.email} record={record} />;
    switch (subpath) {
      case '/register': return <RegisterPage />;
      case '/set-password': return <SetPasswordPage />;
      case '/forgot': return <ForgotPage />;
      case '/reset': return <ResetPage />;
      default: return <SiteLogin record={record} />;
    }
  }
  return (
    <SiteEditorProvider record={record}>
      <SiteEditorShell session={session} subpath={subpath} />
    </SiteEditorProvider>
  );
}

/** ¿Google está activado en Supabase? (Auth → Providers → Google). Sin eso no se muestra el botón. */
function useGoogleEnabled() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (config.authProvider !== 'supabase') return;
    fetch(`${PUBLIC_CONFIG.supabaseUrl}/auth/v1/settings`, { headers: { apikey: PUBLIC_CONFIG.supabaseKey } })
      .then((r) => r.json())
      .then((s: { external?: Record<string, boolean> }) => setOn(!!s.external?.google))
      .catch(() => setOn(false));
  }, []);
  return on;
}

function SiteLogin({ record }: { record: SiteRecord }) {
  const t = useAT();
  const base = siteBase(record.slug);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(() => {
    const p = new URLSearchParams(location.hash.slice(1) || location.search);
    return p.get('error_description') ? t('No se pudo iniciar sesión con Google.') + ` (${p.get('error_description')})` : '';
  });
  const [busy, setBusy] = useState(false);
  const google = useGoogleEnabled();
  const demo = services.auth instanceof DemoAuthService ? services.auth.demoAccountFor(record.businessId) : null;

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    const r = await services.auth.signIn(email, password);
    setBusy(false);
    if (!r.ok) setError(t(authMessage(r.error)));
  }

  /** Google OAuth real (Supabase): vuelve a este panel con la sesión en la dirección. */
  const googleHref = `${PUBLIC_CONFIG.supabaseUrl}/auth/v1/authorize?provider=google&redirect_to=${encodeURIComponent(`${location.origin}${base}/admin`)}`;

  return (
    <AuthLayout title={t('Acceso del dueño')} subtitle={`${record.content.brand.name} · ${t('Ingresá para editar tu página web.')}`} backTo={base}>
      {demo && services.auth instanceof DemoAuthService && (
        <div className="note">
          {t('Datos de prueba:')} <code>{demo.email}</code> · <code>{services.auth.demoPassword}</code>
          <button type="button" className="link-btn" onClick={() => { setEmail(demo.email); setPassword((services.auth as DemoAuthService).demoPassword); }}>
            {t('Completar')}
          </button>
        </div>
      )}
      {google && (
        <>
          <a className="ed-btn ed-btn--ghost ed-btn--block sa-google" href={googleHref}>
            <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>
            {t('Continuar con Google')}
          </a>
          <p className="sa-or"><span>{t('o con tu correo')}</span></p>
        </>
      )}
      <form className="form" onSubmit={submit}>
        <label className="field">
          <span>{t('Correo o usuario')}</span>
          <input type="text" inputMode="email" autoCapitalize="none" autoCorrect="off" spellCheck={false} autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label className="field">
          <span>{t('Contraseña')}</span>
          <input type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        {error && <p className="form__error" role="alert">{error}</p>}
        <button className="ed-btn ed-btn--primary ed-btn--block" disabled={busy}>{busy ? t('Ingresando…') : t('Ingresar')}</button>
      </form>
      <div className="auth__links">
        <Link to={`${base}/admin/forgot`}>{t('Olvidé mi contraseña')}</Link>
        <Link to={`${base}/admin/register`}>{t('Registrar mi correo')}</Link>
      </div>
    </AuthLayout>
  );
}

/** Sesión válida, pero esta cuenta todavía no es dueña de este negocio. */
function NoAccess({ email, record }: { email: string; record: SiteRecord }) {
  const t = useAT();
  return (
    <AuthLayout title={t('Sin acceso a esta página')} backTo={siteBase(record.slug) || '/'}>
      <p>
        {t('Entraste como')} <strong>{email}</strong>{t(', pero esta cuenta no administra')} <strong>{record.content.brand.name}</strong>.
      </p>
      <p className="ed-muted">{t('RosenStudio tiene que darle acceso a tu correo. Mientras tanto, nadie más que el dueño asignado puede editar esta página.')}</p>
      <button type="button" className="ed-btn ed-btn--ghost ed-btn--block" onClick={() => services.auth.signOut()}>{t('Cerrar sesión')}</button>
    </AuthLayout>
  );
}

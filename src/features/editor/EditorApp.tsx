import { useEffect, useState } from 'react';
import { useT, EditorLocaleProvider, EdLangSwitch } from '@/features/editor/i18n';
import type { Business, Session } from '@/domain/types';
import { services } from '@/services';
import { navigate, useBase } from '@/app/router';
import { EditorProvider } from './useEditorStore';
import { EditorShell } from './EditorShell';
import { LoginPage } from './auth/LoginPage';
import { RegisterPage, SetPasswordPage, ForgotPage, ResetPage } from './auth/AuthPages';

/** Rutas públicas del flujo de acceso (no requieren sesión). */
const AUTH_ROUTES = ['/login', '/register', '/set-password', '/forgot', '/reset'];

export function EditorApp(props: { business: Business; subpath: string }) {
  return (
    <EditorLocaleProvider>
      <EditorRoutes {...props} />
    </EditorLocaleProvider>
  );
}

function EditorRoutes({ business, subpath }: { business: Business; subpath: string }) {
  const base = useBase();
  const [session, setSession] = useState<Session | null | undefined>(undefined);

  useEffect(() => {
    services.auth.getSession().then(setSession);
    return services.auth.onChange(setSession);
  }, []);

  useEffect(() => {
    document.title = `Editor · ${business.slug}`;
    document.body.style.background = '';
    document.documentElement.style.colorScheme = 'light';
  }, [business.slug]);

  const authorized = !!session && session.businessIds.includes(business.id);
  const isAuthRoute = AUTH_ROUTES.includes(subpath);

  useEffect(() => {
    if (session === undefined) return;
    if (!session && !isAuthRoute) navigate(`${base}/admin/login`, { replace: true });
    if (authorized && isAuthRoute) navigate(`${base}/admin`, { replace: true });
  }, [authorized, isAuthRoute, session, base]);

  if (session === undefined) return <div className="ed-loading" aria-busy="true" />;

  if (!authorized) {
    if (session && !isAuthRoute) return <NoAccess email={session.email} business={business} />;
    switch (subpath) {
      case '/register': return <RegisterPage />;
      case '/set-password': return <SetPasswordPage />;
      case '/forgot': return <ForgotPage />;
      case '/reset': return <ResetPage />;
      default: return <LoginPage business={business} wrongAccount={!!session && !authorized} />;
    }
  }

  return (
    <EditorProvider business={business}>
      <EditorShell subpath={subpath} session={session} />
    </EditorProvider>
  );
}

/** Sesión válida, pero el usuario todavía no fue asignado como dueño de este negocio. */
function NoAccess({ email, business }: { email: string; business: Business }) {
  const t = useT();
  return (
    <main className="ed auth">
      <div className="auth__card">
        <div className="auth__lang"><EdLangSwitch /></div>
        <h1 className="auth__title">{t("Falta darte acceso")}</h1>
        <p className="auth__subtitle">
          {t("Entraste como")} <strong>{email}</strong>{t(", pero esta cuenta todavía no tiene permiso para editar")} <strong>{business.slug}</strong>.
        </p>
        <p className="note">
          {t("El administrador tiene que ejecutar en Supabase → SQL Editor:")}
          <br />
          <code>select menu_add_owner('{email}', '{business.id}');</code>
        </p>
        <button type="button" className="ed-btn ed-btn--primary ed-btn--block" onClick={() => location.reload()}>{t("Ya está, volver a intentar")}</button>
        <button type="button" className="ed-btn ed-btn--ghost ed-btn--block" onClick={() => services.auth.signOut()}>{t("Cerrar sesión")}</button>
      </div>
    </main>
  );
}

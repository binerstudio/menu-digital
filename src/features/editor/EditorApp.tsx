import { useEffect, useState } from 'react';
import type { Business, Session } from '@/domain/types';
import { services } from '@/services';
import { navigate, useBase } from '@/app/router';
import { EditorProvider } from './useEditorStore';
import { EditorShell } from './EditorShell';
import { LoginPage } from './auth/LoginPage';
import { RegisterPage, SetPasswordPage, ForgotPage, ResetPage } from './auth/AuthPages';

/** Rutas públicas del flujo de acceso (no requieren sesión). */
const AUTH_ROUTES = ['/login', '/register', '/set-password', '/forgot', '/reset'];

export function EditorApp({ business, subpath }: { business: Business; subpath: string }) {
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
    if (!authorized && !isAuthRoute) navigate(`${base}/admin/login`, { replace: true });
    if (authorized && isAuthRoute) navigate(`${base}/admin`, { replace: true });
  }, [authorized, isAuthRoute, session, base]);

  if (session === undefined) return <div className="ed-loading" aria-busy="true" />;

  if (!authorized) {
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

import type { ReactNode } from 'react';
import type { ClientRow, ClientStatus, PaymentRow } from '../service';
import { MENU_MASTERS, SITE_MASTERS } from '../masters';

export const STATUS_LABEL: Record<ClientStatus, string> = {
  setup: 'En preparación',
  active: 'Activo',
  suspended: 'Suspendido',
  cancelled: 'Dado de baja',
};

export function StatusBadge({ status }: { status: ClientStatus }) {
  return <span className={`rs-badge rs-badge--${status}`}>{STATUS_LABEL[status]}</span>;
}

export function masterName(kind: 'site' | 'menu', slug: string | null) {
  if (!slug) return null;
  return (kind === 'site' ? SITE_MASTERS : MENU_MASTERS).find((m) => m.slug === slug)?.name ?? slug;
}

/** "2026-12" del mes actual. */
export function thisMonth(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export function monthLabel(ym: string, style: 'long' | 'short' = 'long') {
  const [y, m] = ym.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString('es', style === 'long' ? { month: 'long', year: 'numeric' } : { month: 'short', year: '2-digit' });
}

/** Meses desde el inicio del servicio hasta el actual (inclusive). */
export function monthsSince(start: string, until = thisMonth()) {
  const out: string[] = [];
  let [y, m] = start.slice(0, 7).split('-').map(Number);
  const [yy, mm] = until.split('-').map(Number);
  let guard = 0;
  while ((y < yy || (y === yy && m <= mm)) && guard++ < 240) {
    out.push(`${y}-${String(m).padStart(2, '0')}`);
    m++;
    if (m > 12) ((m = 1), y++);
  }
  return out;
}

export function paidMonths(payments: PaymentRow[], id: string) {
  return new Set(payments.filter((p) => p.business_id === id).map((p) => p.month.slice(0, 7)));
}

export function owes(c: ClientRow, payments: PaymentRow[]) {
  if (c.status === 'cancelled' || c.status === 'setup') return 0;
  const paid = paidMonths(payments, c.business_id);
  return monthsSince(c.start_date).filter((m) => !paid.has(m)).length;
}

/** Dirección pública de la página y del menú (dominio propio o la de la plataforma). */
export function publicUrls(c: ClientRow) {
  const origin = location.origin;
  const hasSite = !!c.site_master;
  const hasMenu = !!c.menu_master;
  if (c.domain) {
    return {
      site: hasSite ? `https://${c.domain}/` : null,
      menu: hasMenu ? (hasSite ? `https://${c.domain}/menu` : `https://${c.domain}/`) : null,
    };
  }
  return { site: hasSite ? `${origin}/w/${c.slug}` : null, menu: hasMenu ? `${origin}/m/${c.slug}` : null };
}

export function Card({ title, children, actions, className }: { title?: string; children: ReactNode; actions?: ReactNode; className?: string }) {
  return (
    <section className={`ed-card rs-card ${className ?? ''}`}>
      {(title || actions) && (
        <div className="rs-card__head">
          {title && <h3 className="ed-card__title">{title}</h3>}
          {actions}
        </div>
      )}
      {children}
    </section>
  );
}

export async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  }
}

export function errorText(e: unknown) {
  const code = (e as { code?: string })?.code ?? '';
  const msg = String((e as Error)?.message ?? '');
  if (code === 'slug_taken' || msg.includes('slug_taken')) return 'Esa dirección ya está usada por otro negocio. Elegí otra.';
  if (msg.includes('bad_slug')) return 'La dirección solo puede tener letras sin acentos, números y guiones.';
  if (msg.includes('domain_taken')) return 'Ese dominio ya está asignado a otro cliente.';
  if (msg.includes('bad_domain')) return 'Ese dominio no es válido. Escribilo así: minegocio.com';
  if (code === 'PGRST202' || msg.includes('rs_delete_client')) return 'Falta ejecutar en Supabase el archivo de actualización (supabase/actualizacion.sql).';
  if (code === 'not_configured' || msg.includes('not_configured')) return 'Falta cargar la clave secreta de Supabase en Cloudflare (ver la guía).';
  if (code === 'not_admin' || msg.includes('not_admin')) return 'Esta cuenta no es administradora.';
  return 'No se pudo completar. Revisá la conexión y volvé a intentar.';
}

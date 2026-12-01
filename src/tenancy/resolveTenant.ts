import { config } from '@/config/env';
import type { Business } from '@/domain/types';
import { services } from '@/services';

/**
 * Identifica qué negocio corresponde a la URL actual. Tres formas, en orden:
 *
 *  1. Subdominio de la plataforma:   cafe-luna.menus.binerstudio.com   (si MENU_ROOT_DOMAIN está definido)
 *  2. Dominio personalizado:         menu.cafeluna.co.il               (cualquier dominio que no sea de la plataforma)
 *  3. Ruta en un dominio de la plataforma:  menu-digital.pages.dev/m/cafe-luna
 *
 * En los casos 1 y 2 las rutas del menú quedan en la raíz ("/", "/p/…", "/admin");
 * en el caso 3 quedan bajo "/m/<slug>".
 */
export type TenantResolution =
  | { status: 'found'; business: Business; basePath: string }
  | { status: 'not_found'; reason: 'no_slug' | 'unknown_slug' | 'unknown_domain'; host: string };

export function isPlatformHost(host: string) {
  return (
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host.endsWith('.pages.dev') ||
    config.platformHosts.includes(host) ||
    (!!config.platformRootDomain && host === config.platformRootDomain)
  );
}

export async function resolveTenant(hostname: string, pathname: string): Promise<TenantResolution> {
  const host = hostname.toLowerCase();
  const root = config.platformRootDomain;

  if (root && host.endsWith('.' + root)) {
    const slug = host.slice(0, -(root.length + 1));
    const business = await services.menus.findBusinessBySlug(slug);
    return business ? { status: 'found', business, basePath: '' } : { status: 'not_found', reason: 'unknown_slug', host };
  }

  if (!isPlatformHost(host)) {
    const business = await services.menus.findBusinessByDomain(host);
    return business ? { status: 'found', business, basePath: '' } : { status: 'not_found', reason: 'unknown_domain', host };
  }

  const m = pathname.match(/^\/m\/([a-z0-9-]+)/i);
  if (!m) return { status: 'not_found', reason: 'no_slug', host };
  const business = await services.menus.findBusinessBySlug(m[1].toLowerCase());
  return business
    ? { status: 'found', business, basePath: `/m/${business.slug}` }
    : { status: 'not_found', reason: 'unknown_slug', host };
}

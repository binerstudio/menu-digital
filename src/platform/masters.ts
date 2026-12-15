/**
 * Modelos maestros de RosenStudio: las páginas web y los menús de demostración.
 * Al crear un cliente se COPIA el contenido del maestro elegido (los maestros nunca se tocan):
 * el cliente recibe su propia copia, con su nombre y sus datos de contacto.
 * El diseño (plantilla o estructura del menú) sí es compartido: las mejoras llegan a todos.
 */
import type { MenuContent } from '@/domain/types';
import { services } from '@/services';
import { SEED_BUSINESSES } from '@/data/seed';
import { siteRepository } from '@/sites/repository';
import { normalizeSite } from '@/sites/normalize';
import type { SiteContent } from '@/sites/types';

export interface MasterInfo {
  slug: string;
  name: string;
  /** Estilo en pocas palabras. */
  style: string;
  /** Para qué rubros conviene. */
  fits: string;
  /** Página: el menú gemelo que viene combinado. Menú: la página con la que combina. */
  pair?: string;
}

/** Cada página trae su menú gemelo (mismos colores y letras, con su propio movimiento). */
export const SITE_MASTERS: MasterInfo[] = [
  { slug: 'aurea', name: 'Aurea', style: 'Cinematográfica · lujo', fits: 'Spa, estética, hoteles, restaurantes de alta gama', pair: 'aurea' },
  { slug: 'pulso', name: 'Pulso', style: 'Futurista · experimental', fits: 'Gimnasios, tecnología, estudios creativos', pair: 'pulso' },
  { slug: 'barro', name: 'Barro', style: 'Editorial · interactiva', fits: 'Talleres, cafés de autor, marcas artesanales', pair: 'barro' },
  { slug: 'sole', name: 'SOLE', style: 'Vidriera · comercial', fits: 'Locales de venta: ropa, calzado, herramientas, vapes, tecnología', pair: 'sole' },
  { slug: 'velvet', name: 'Velvet', style: 'Turnos · pedido de cita', fits: 'Barberías, peluquerías, uñas, estética, talleres con turno', pair: 'velvet' },
  { slug: 'chispa', name: 'Chispa', style: 'Pizzería · pedido por WhatsApp', fits: 'Pizzerías, hamburgueserías, comida rápida, delivery', pair: 'chispa' },
  { slug: 'dulce', name: 'Dulce', style: 'Pastelería · encargos', fits: 'Panaderías, pastelerías, heladerías, chocolaterías', pair: 'dulce' },
];

/** Los 3 menús solos (sin página) y, después, los menús gemelos de cada página. */
export const MENU_MASTERS: MasterInfo[] = [
  { slug: 'cafe-luna', name: 'Café Luna', style: 'Clásico · cálido', fits: 'Cafés, panaderías, brunch' },
  { slug: 'ember', name: 'Ember', style: 'Clásico · oscuro', fits: 'Parrillas, bares, restaurantes de noche' },
  { slug: 'botanica', name: 'Botánica', style: 'Clásico · natural', fits: 'Florerías, cosmética, tiendas pequeñas' },
  { slug: 'aurea', name: 'Aurea', style: 'Combinado · carta de capítulos', fits: 'Va con la página Aurea', pair: 'aurea' },
  { slug: 'pulso', name: 'Pulso', style: 'Combinado · tablero neón', fits: 'Va con la página Pulso', pair: 'pulso' },
  { slug: 'barro', name: 'Barro', style: 'Combinado · revista', fits: 'Va con la página Barro', pair: 'barro' },
  { slug: 'sole', name: 'SOLE', style: 'Combinado · tienda con buscador', fits: 'Va con la página SOLE', pair: 'sole' },
  { slug: 'velvet', name: 'Velvet', style: 'Combinado · lista de precios con turnos', fits: 'Va con la página Velvet', pair: 'velvet' },
  { slug: 'chispa', name: 'Chispa', style: 'Combinado · pedido por WhatsApp', fits: 'Va con la página Chispa', pair: 'chispa' },
  { slug: 'dulce', name: 'Dulce', style: 'Combinado · vitrina de encargos', fits: 'Va con la página Dulce', pair: 'dulce' },
];

/** Menús que se pueden elegir: los 3 solos y, si hay página, su gemelo primero. */
export function menuChoices(siteMaster: string | null): MasterInfo[] {
  const solo = MENU_MASTERS.filter((m) => !m.pair);
  const twin = siteMaster ? MENU_MASTERS.find((m) => m.pair === siteMaster) : undefined;
  return twin ? [twin, ...solo] : solo;
}

/** Registra maestros nuevos (los suman las plantillas y los menús que se agreguen). */
export function registerMasters(kind: 'site' | 'menu', list: MasterInfo[]) {
  const target = kind === 'site' ? SITE_MASTERS : MENU_MASTERS;
  for (const m of list) if (!target.some((x) => x.slug === m.slug)) target.push(m);
}

/** Contenido publicado de un menú maestro (de la base o, si todavía no está, de los datos del código). */
export async function loadMenuMaster(slug: string): Promise<MenuContent | null> {
  try {
    const b = await services.menus.findBusinessBySlug(slug);
    if (b) {
      const m = await services.menus.getPublishedMenu(b.id);
      if (m) return m;
    }
  } catch {
    /* sin conexión: datos del código */
  }
  return SEED_BUSINESSES.find((s) => s.business.slug === slug)?.menu ?? null;
}

export async function loadSiteMaster(slug: string): Promise<SiteContent | null> {
  const r = await siteRepository.getPublic(slug).catch(() => null);
  return r ? normalizeSite(r.content) : null;
}

export function siteThumb(c: SiteContent | null): string | undefined {
  const hero = c?.sections.find((s) => s.type === 'hero') as { images?: { src: string }[] } | undefined;
  return hero?.images?.[0]?.src;
}

export function menuThumb(m: MenuContent | null): string | undefined {
  return m?.branding.cover?.url ?? m?.products.find((p) => p.images[0])?.images[0]?.url;
}

interface Owner { name: string; phone: string; email: string }

/** Copia de una página maestra para un cliente nuevo: su nombre y su contacto, sin datos de la demo. */
export function siteCopy(master: SiteContent, name: string, owner: Owner, menuSlug: string | null): SiteContent {
  const c = structuredClone(master);
  c.brand = { ...c.brand, name, logo: undefined, logoKey: undefined };
  const phone = owner.phone.trim();
  c.contact = {
    ...c.contact,
    phone,
    whatsapp: phone,
    email: owner.email.trim(),
    instagram: '',
    facebook: '',
    tiktok: '',
    others: [],
    address: '',
    city: '',
    mapQuery: '',
    reviewsUrl: '',
    rating: undefined,
    reviewCount: undefined,
    translations: undefined,
  };
  c.catalog = menuSlug ? { ...c.catalog, enabled: true, menuSlug, url: undefined } : { ...c.catalog, enabled: false, menuSlug: undefined };
  c.manual = {};
  return c;
}

/** Copia de un menú maestro para un cliente nuevo.
 *  Si viene con su página, toma los colores y la tipografía de esa página (siguen combinados). */
export function menuCopy(master: MenuContent, name: string, owner: Owner, site?: SiteContent | null): MenuContent {
  const m = structuredClone(master);
  m.branding = { ...m.branding, name, logo: null };
  if (m.branding.pair && site && site.template === m.branding.pair.template) {
    const col = site.brand.colors;
    m.branding.primaryColor = col.primary;
    m.branding.secondaryColor = col.secondary;
    m.branding.pair = { template: site.template, bg: col.background ?? m.branding.pair.bg, ink: col.text ?? m.branding.pair.ink, font: site.design?.font };
  }
  const phone = owner.phone.trim();
  m.info = { ...m.info, phone, whatsapp: phone, instagram: '', address: '', mapsUrl: '', reviewsUrl: '' };
  return m;
}

/** Dirección corta a partir del nombre (solo letras latinas, números y guiones). */
export function slugify(name: string) {
  return name
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32);
}

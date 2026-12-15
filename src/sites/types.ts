/**
 * Páginas web institucionales (RosenStudio).
 *
 * Un sitio es SOLO datos (este modelo) + una plantilla visual que los dibuja.
 * Las tres plantillas leen el mismo modelo; el panel privado edita este JSON,
 * que se guarda como borrador/publicado en Supabase (tabla site_versions),
 * igual que el contenido de los menús.
 *
 * Imports relativos: este archivo también se compila dentro de /functions.
 */
import type { DayHours, Locale, TranslationCache } from '../domain/types';

export type SiteTemplateId = 'cinematic' | 'futurist' | 'editorial' | 'showcase' | 'service' | 'pizza' | 'bakery';

/** Idiomas de las páginas web (hebreo primero: idioma por defecto del visitante nuevo). */
export const SITE_LOCALES: Locale[] = ['he', 'es', 'en', 'ru', 'fr', 'ar'];

/** Todo lo que tiene textos traducibles guarda sus traducciones al lado (igual que los menús). */
interface Tr {
  translations?: TranslationCache;
}

export interface SiteImage {
  src: string;
  alt: string;
  /** Ruta en Storage si la subió el dueño (para poder borrarla cuando ya no se usa). */
  storageKey?: string;
}

/** Botón con destino configurable. */
export type ButtonAction = 'whatsapp' | 'section' | 'url' | 'phone' | 'email' | 'catalog';
export interface SiteButton extends Tr {
  label: string;
  action: ButtonAction;
  /** Id de sección, URL, etc. según la acción. */
  target?: string;
  visible?: boolean;
}

/** Campos comunes a todas las secciones. `nav` = texto en el menú (si no tiene, no aparece). */
interface SectionBase extends Tr {
  id: string;
  visible?: boolean;
  nav?: string;
  eyebrow?: string;
  title?: string;
  intro?: string;
}

export interface HeroSection extends SectionBase {
  type: 'hero';
  title: string;
  subtitle: string;
  images: SiteImage[];
  /** Video de portada (URL directa a un .mp4/.webm). Solo plantillas que lo usan. */
  video?: string;
  words?: string[];
  primary?: SiteButton;
  secondary?: SiteButton;
  badges?: string[];
}

export interface AboutSection extends SectionBase {
  type: 'about';
  paragraphs: string[];
  images: SiteImage[];
  quote?: string;
  signature?: string;
  highlights?: string[];
}

export interface StatItem extends Tr { id: string; value: number; decimals?: number; prefix?: string; suffix?: string; label: string }
export interface StatsSection extends SectionBase {
  type: 'stats';
  items: StatItem[];
}

export interface ServiceItem extends Tr {
  id: string;
  name: string;
  description: string;
  detail?: string;
  price?: string;
  image?: SiteImage;
  category?: string;
  tags?: string[];
  /** false = oculto en la página pública. */
  active?: boolean;
}
export interface ServicesSection extends SectionBase {
  type: 'services';
  items: ServiceItem[];
  /** Texto del botón de cada servicio (abre WhatsApp con el servicio elegido). */
  cta?: string;
}

export type SiteIconName =
  | 'leaf' | 'sparkle' | 'shield' | 'clock' | 'heart' | 'star' | 'hand' | 'drop' | 'flame' | 'bolt'
  | 'target' | 'users' | 'chart' | 'calendar' | 'gift' | 'cup' | 'home' | 'sun';
export const SITE_ICONS: SiteIconName[] = ['sparkle', 'leaf', 'heart', 'star', 'shield', 'clock', 'hand', 'drop', 'flame', 'bolt', 'target', 'users', 'chart', 'calendar', 'gift', 'cup', 'home', 'sun'];

export interface FeatureItem extends Tr { id: string; icon?: SiteIconName; title: string; text: string }
export interface FeaturesSection extends SectionBase {
  type: 'features';
  items: FeatureItem[];
}

export interface ProcessItem extends Tr { id: string; title: string; text: string; image?: SiteImage }
export interface ProcessSection extends SectionBase {
  type: 'process';
  items: ProcessItem[];
}

export interface GalleryItem extends SiteImage, Tr { id: string; category?: string; caption?: string; featured?: boolean }
export interface GallerySection extends SectionBase {
  type: 'gallery';
  items: GalleryItem[];
}

export interface TeamMember extends Tr { id: string; name: string; role: string; bio: string; image: SiteImage }
export interface TeamSection extends SectionBase {
  type: 'team';
  items: TeamMember[];
}

export interface Testimonial extends Tr { id: string; quote: string; name: string; detail?: string; rating?: number }
export interface TestimonialsSection extends SectionBase {
  type: 'testimonials';
  items: Testimonial[];
}

/** Invitación a dejar una reseña en Google (usa contact.reviewsUrl; sin enlace no hay botón). */
export interface ReviewsSection extends SectionBase {
  type: 'reviews';
  text: string;
  button: string;
}

export interface FaqItem extends Tr { id: string; q: string; a: string }
export interface FaqSection extends SectionBase {
  type: 'faq';
  items: FaqItem[];
}

export interface PricingPlan extends Tr { id: string; name: string; price: string; period: string; description?: string; features: string[]; highlight?: boolean; badge?: string }
export interface PricingSection extends SectionBase {
  type: 'pricing';
  plans: PricingPlan[];
  note?: string;
}

/** Mapa + dirección + horarios (salen de contact y hours). */
export interface LocationSection extends SectionBase {
  type: 'location';
  text?: string;
}

/**
 * Contacto: preguntas opcionales con opciones; con las respuestas se arma el mensaje
 * de WhatsApp. El cliente lo revisa y lo envía él (nada se envía solo).
 */
export interface ContactQuestion extends Tr { id: string; label: string; options: string[] }
export interface ContactSection extends SectionBase {
  type: 'contact';
  text: string;
  button: string;
  questions?: ContactQuestion[];
  /** Imagen de fondo (plantillas que la usan). */
  image?: SiteImage;
}

export type SiteSection =
  | HeroSection | AboutSection | StatsSection | ServicesSection | FeaturesSection | ProcessSection
  | GallerySection | TeamSection | TestimonialsSection | ReviewsSection | FaqSection | PricingSection
  | LocationSection | ContactSection;

export type SiteSectionType = SiteSection['type'];
export type SectionOf<T extends SiteSectionType> = Extract<SiteSection, { type: T }>;

export interface SiteBrand extends Tr {
  name: string;
  logo?: string;
  logoKey?: string;
  tagline: string;
  description: string;
  colors: { primary: string; secondary: string; background?: string; text?: string; button?: string };
  fonts?: { display?: string; body?: string; googleUrl?: string };
}

/** Apariencia con límites: opciones cerradas para no romper el diseño profesional. */
export interface SiteDesign {
  /** Pareja tipográfica (opciones de cada plantilla). */
  font?: string;
  scale?: 's' | 'm' | 'l';
  radius?: 'square' | 'soft' | 'round';
  buttons?: 'pill' | 'rounded' | 'square';
  spacing?: 'compact' | 'normal' | 'airy';
  motion?: 'full' | 'off';
  /** Efectos propios de cada plantilla (apertura, cursor, cambio de color…). */
  effects?: Partial<Record<'intro' | 'cursor' | 'tones' | 'marquee', boolean>>;
}

export interface SiteHeader extends Tr {
  cta?: SiteButton;
  showNav?: boolean;
  showLanguages?: boolean;
}

export interface FooterLink extends Tr { id: string; label: string; url: string }
export interface SiteFooter extends Tr {
  text?: string;
  links?: FooterLink[];
  showHours?: boolean;
}

export interface SiteContact extends Tr {
  phone: string;
  whatsapp: string;
  /** Primera línea del mensaje de WhatsApp. */
  whatsappMessage?: string;
  email?: string;
  instagram?: string;
  facebook?: string;
  tiktok?: string;
  /** Otras redes (YouTube, LinkedIn…): nombre + enlace. */
  others?: { id: string; name: string; url: string }[];
  address: string;
  city?: string;
  /** Texto o enlace que se busca en Google Maps (si no, la dirección). */
  mapQuery?: string;
  reviewsUrl?: string;
  rating?: number;
  reviewCount?: number;
}

/**
 * Conexión con el menú/catálogo digital que ya existe (Café Luna, Ember, Botánica…).
 * No hay un segundo catálogo: el botón lleva al menú del negocio (/m/<menuSlug>) o a una URL.
 */
export interface SiteCatalog extends Tr {
  enabled: boolean;
  label: string;
  menuSlug?: string;
  url?: string;
}

export interface SiteLanguages {
  enabled: Locale[];
  /** Idioma en el que escribe el dueño normalmente (cada texto igual se detecta solo). */
  primary: Locale;
}

export interface SiteContent {
  template: SiteTemplateId;
  brand: SiteBrand;
  contact: SiteContact;
  /** Domingo primero, igual que los menús (null = cerrado). */
  hours: DayHours[];
  catalog: SiteCatalog;
  sections: SiteSection[];
  header?: SiteHeader;
  footer?: SiteFooter;
  design?: SiteDesign;
  languages?: SiteLanguages;
  /** Traducciones escritas a mano por el dueño: id del texto → idioma → texto. Nunca se pisan solas. */
  manual?: Record<string, Partial<Record<Locale, string>>>;
  seo?: { title?: string; description?: string };
}

export interface SiteRecord {
  id: string;
  slug: string;
  /** Negocio de la plataforma (el mismo id que usa su menú). */
  businessId: string;
  content: SiteContent;
}

export const SITE_TEMPLATES: Record<SiteTemplateId, { name: string; description: string }> = {
  cinematic: { name: 'Cinemático / Luxury', description: 'Fotografía protagonista, tipografía elegante y transiciones de cine.' },
  futurist: { name: 'Futurista / Experimental', description: 'Tipografía gigante, efectos interactivos y estética tecnológica.' },
  editorial: { name: 'Editorial / Interactivo', description: 'Composición de revista, asimetría y piezas que se transforman.' },
  showcase: { name: 'Vidriera / Comercio', description: 'Luminosa y comercial: estante de fotos, vitrina deslizable, catálogo y consulta rápida.' },
  service: { name: 'Turnos / Servicios', description: 'Oscura y con carácter: carta de precios, equipo y pedido de turno paso a paso.' },
  pizza: { name: 'Pizzería / Comida rápida', description: 'Alegre y con energía: pizza que gira, calcomanías, carta en tarjetas y botón fijo para pedir.' },
  bakery: { name: 'Pastelería / Panadería', description: 'Dulce y luminosa: ventana en arco, vitrina con estantes y pedido de encargos.' },
};

export function siteLanguages(c: SiteContent): SiteLanguages {
  const enabled = (c.languages?.enabled ?? SITE_LOCALES).filter((l) => SITE_LOCALES.includes(l));
  const list = enabled.length ? enabled : SITE_LOCALES;
  const primary = c.languages?.primary && list.includes(c.languages.primary) ? c.languages.primary : list[0];
  return { enabled: list, primary };
}

/** Hebreo por defecto para visitantes nuevos (si el negocio lo tiene activo). */
export function siteDefaultLocale(enabled: Locale[]): Locale {
  return enabled.includes('he') ? 'he' : enabled[0] ?? 'he';
}

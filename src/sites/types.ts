/**
 * Páginas web institucionales (RosenStudio).
 *
 * Un sitio es SOLO datos (este modelo) + una plantilla visual que los dibuja.
 * Las tres plantillas leen exactamente el mismo modelo, así que un negocio puede
 * cambiar de plantilla sin perder nada, y el futuro panel solo tiene que editar
 * este JSON (igual que hoy se edita el contenido de los menús).
 */
import type { DayHours } from '@/domain/types';

export type SiteTemplateId = 'cinematic' | 'futurist' | 'editorial';

export interface SiteImage {
  src: string;
  alt: string;
}

/** Campos comunes a todas las secciones. `nav` = texto en la navegación (si no tiene, no aparece en el menú). */
interface SectionBase {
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
  /** Palabras que rotan en algunas plantillas (ej. "más fuerte", "más rápido"). */
  words?: string[];
  primaryCta?: string;
  secondaryCta?: { label: string; target: string };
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

export interface StatsSection extends SectionBase {
  type: 'stats';
  items: { value: number; decimals?: number; prefix?: string; suffix?: string; label: string }[];
}

export interface ServiceItem {
  id: string;
  name: string;
  description: string;
  /** Duración, intensidad, cupo… */
  detail?: string;
  price?: string;
  image?: SiteImage;
  category?: string;
  tags?: string[];
}

export interface ServicesSection extends SectionBase {
  type: 'services';
  items: ServiceItem[];
  /** Texto del botón de reserva de cada servicio (abre WhatsApp con el servicio elegido). */
  cta?: string;
}

export type SiteIconName =
  | 'leaf' | 'sparkle' | 'shield' | 'clock' | 'heart' | 'star' | 'hand' | 'drop' | 'flame' | 'bolt'
  | 'target' | 'users' | 'chart' | 'calendar' | 'gift' | 'cup' | 'home' | 'sun';

export interface FeaturesSection extends SectionBase {
  type: 'features';
  items: { icon?: SiteIconName; title: string; text: string }[];
}

export interface ProcessSection extends SectionBase {
  type: 'process';
  items: { title: string; text: string; image?: SiteImage }[];
}

export interface GallerySection extends SectionBase {
  type: 'gallery';
  items: (SiteImage & { category?: string; caption?: string })[];
}

export interface TeamSection extends SectionBase {
  type: 'team';
  items: { name: string; role: string; bio: string; image: SiteImage }[];
}

export interface TestimonialsSection extends SectionBase {
  type: 'testimonials';
  items: { quote: string; name: string; detail?: string; rating?: number }[];
}

/** Invitación a dejar una reseña en Google (usa contact.reviewsUrl; sin enlace no hay botón). */
export interface ReviewsSection extends SectionBase {
  type: 'reviews';
  text: string;
  button: string;
}

export interface FaqSection extends SectionBase {
  type: 'faq';
  items: { q: string; a: string }[];
}

export interface PricingSection extends SectionBase {
  type: 'pricing';
  plans: { name: string; price: string; period: string; description?: string; features: string[]; highlight?: boolean; badge?: string }[];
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
export interface ContactSection extends SectionBase {
  type: 'contact';
  text: string;
  button: string;
  questions?: { label: string; options: string[] }[];
}

export type SiteSection =
  | HeroSection | AboutSection | StatsSection | ServicesSection | FeaturesSection | ProcessSection
  | GallerySection | TeamSection | TestimonialsSection | ReviewsSection | FaqSection | PricingSection
  | LocationSection | ContactSection;

export type SiteSectionType = SiteSection['type'];
export type SectionOf<T extends SiteSectionType> = Extract<SiteSection, { type: T }>;

export interface SiteBrand {
  name: string;
  /** URL del logo; sin logo se usa el nombre como logotipo tipográfico. */
  logo?: string;
  tagline: string;
  description: string;
  colors: { primary: string; secondary: string; background?: string; text?: string };
  /** Tipografías de Google Fonts opcionales (si no, las de la plantilla). */
  fonts?: { display?: string; body?: string; googleUrl?: string };
}

export interface SiteContact {
  phone: string;
  whatsapp: string;
  /** Primera línea del mensaje de WhatsApp. */
  whatsappMessage?: string;
  email?: string;
  instagram?: string;
  facebook?: string;
  tiktok?: string;
  address: string;
  city?: string;
  /** Texto que se busca en Google Maps (si no, la dirección). */
  mapQuery?: string;
  reviewsUrl?: string;
  rating?: number;
  reviewCount?: number;
}

/**
 * Conexión con el menú/catálogo digital que ya existe (Café Luna, Ember, Botánica…).
 * No hay un segundo catálogo: el botón lleva al menú del negocio (/m/<menuSlug>) o a una URL.
 */
export interface SiteCatalog {
  enabled: boolean;
  label: string;
  menuSlug?: string;
  url?: string;
}

export interface SiteContent {
  template: SiteTemplateId;
  brand: SiteBrand;
  contact: SiteContact;
  /** Domingo primero, igual que los menús (null = cerrado). */
  hours: DayHours[];
  catalog: SiteCatalog;
  sections: SiteSection[];
  seo?: { title?: string; description?: string };
}

export interface SiteRecord {
  id: string;
  slug: string;
  /** Negocio de la plataforma al que pertenece (el mismo id que usa su menú). */
  businessId?: string;
  content: SiteContent;
}

export const SITE_TEMPLATES: Record<SiteTemplateId, { name: string; description: string }> = {
  cinematic: { name: 'Cinemático / Luxury', description: 'Fotografía protagonista, tipografía elegante y transiciones de cine.' },
  futurist: { name: 'Futurista / Experimental', description: 'Tipografía gigante, efectos interactivos y estética tecnológica.' },
  editorial: { name: 'Editorial / Interactivo', description: 'Composición de revista, asimetría y piezas que se transforman.' },
};

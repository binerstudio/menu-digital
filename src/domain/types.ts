/**
 * Modelo de datos de la plataforma.
 * Se mapea con la base de datos (ver supabase/schema.sql y docs/GUIA.md).
 * Los componentes visuales nunca leen datos de prueba directamente: pasan por los servicios.
 */

export const LOCALES = ['he', 'en', 'ru', 'es', 'fr', 'ar'] as const;
export type Locale = (typeof LOCALES)[number];

export type ThemeMode = 'light' | 'dark';
/** Estilo tipográfico del menú. */
export type TypeStyle = 'editorial' | 'modern' | 'bold';

export interface ImageAsset {
  id: string;
  url: string;
  storageKey?: string;
  width?: number;
  height?: number;
}

/** Traducciones automáticas guardadas, por idioma y por campo. */
/** `_src`: texto original que se tradujo (para detectar cambios). `_lang`: idioma detectado de ese texto.
 *  `_tv`: versión del traductor automático con que se hizo cada traducción ("<idioma>.<campo>"). */
export type TranslationCache = Partial<Record<Locale | '_src' | '_lang' | '_tv', Record<string, string>>>;

export interface Category {
  id: string;
  name: string;
  sortOrder: number;
  translations?: TranslationCache;
}

/** Variante con precio propio (tamaño, presentación, sabor…). */
export interface ProductOption {
  id: string;
  label: string;
  priceAgorot: number;
}

/** Etiquetas predefinidas; su texto se traduce desde la interfaz (src/i18n/tags.ts). */
export const PRODUCT_TAGS = ['new', 'popular', 'recommended', 'vegan', 'vegetarian', 'spicy', 'glutenFree', 'organic', 'handmade', 'limited'] as const;
export type ProductTag = (typeof PRODUCT_TAGS)[number];

export interface Product {
  id: string;
  categoryId: string | null;
  name: string;
  description: string;
  /** Precio en agorot (1 ₪ = 100). */
  priceAgorot: number;
  /** Precio anterior tachado (oferta). */
  compareAtAgorot?: number | null;
  /** Variantes opcionales; si hay, el precio mostrado es "desde". */
  options?: ProductOption[];
  tags?: ProductTag[];
  featured?: boolean;
  images: ImageAsset[];
  soldOut: boolean;
  sortOrder: number;
  /** Claves: name, description, opt_<id> */
  translations?: TranslationCache;
}

export interface Branding {
  name: string;
  logo: ImageAsset | null;
  cover: ImageAsset | null;
  /** Paleta base (src/theme/palettes.ts). */
  paletteId: string;
  primaryColor: string;
  secondaryColor: string;
  mode: ThemeMode;
  typeStyle: TypeStyle;
}

/** Horario de un día: null = cerrado. Formato "HH:MM". */
export type DayHours = { open: string; close: string } | null;

export interface BusinessInfo {
  tagline: string;
  announcement: string;
  address: string;
  mapsUrl: string;
  phone: string;
  whatsapp: string;
  instagram: string;
  /** 7 entradas: domingo (0) a sábado (6). */
  hours: DayHours[];
  /** Enlace de Google para dejar una reseña (propio de cada negocio). */
  reviewsUrl: string;
  /** Claves: tagline, announcement */
  translations?: TranslationCache;
}

/** Contenido completo de un menú: versión publicada y borrador. */
export interface MenuContent {
  branding: Branding;
  info: BusinessInfo;
  categories: Category[];
  products: Product[];
}

export interface Business {
  id: string;
  slug: string;
  domains: string[];
  sourceLocale: Locale;
  defaultLocale: Locale;
  enabledLocales: Locale[];
}

export interface MenuState {
  published: MenuContent | null;
  publishedAt: string | null;
  draft: MenuContent | null;
  draftUpdatedAt: string | null;
}

export interface Session {
  userId: string;
  email: string;
  accessToken?: string;
  businessIds: string[];
}

export function emptyInfo(): BusinessInfo {
  return { tagline: '', announcement: '', address: '', mapsUrl: '', phone: '', whatsapp: '', instagram: '', reviewsUrl: '', hours: [null, null, null, null, null, null, null] };
}

/** Completa campos que puedan faltar en contenido guardado con versiones anteriores. */
export function upgradeContent(m: MenuContent): MenuContent {
  const b = m.branding as Partial<Branding> & Branding;
  return {
    ...m,
    branding: {
      ...b,
      cover: b.cover ?? null,
      paletteId: b.paletteId ?? (b.mode === 'dark' ? 'pizarra' : 'lino'),
      typeStyle: b.typeStyle ?? 'editorial',
    },
    info: { ...emptyInfo(), ...(m.info ?? {}) },
  };
}

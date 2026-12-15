/**
 * Modelo de datos de la plataforma.
 * Se mapea con la base de datos (ver supabase/schema.sql y docs/GUIA.md).
 * Los componentes visuales nunca leen datos de prueba directamente: pasan por los servicios.
 */

export const LOCALES = ['he', 'en', 'ru', 'es', 'fr', 'ar'] as const;
export type Locale = (typeof LOCALES)[number];

/** Idioma con el que se abre la página para un visitante nuevo (la mayoría de los clientes están en Israel). */
export const DISPLAY_DEFAULT_LOCALE: Locale = 'he';

export type ThemeMode = 'light' | 'dark';
/** Estilo tipográfico del menú. */
export type TypeStyle = 'editorial' | 'modern' | 'bold';
/** Estructura del menú: carta clásica, tienda/catálogo (buscador y filtros) o delivery (pedido por WhatsApp).
 *  Las demás son los menús "gemelos" de cada plantilla de página (mismo estilo que su página). */
export type MenuLayout = 'classic' | 'store' | 'express' | 'cinema' | 'neon' | 'magazine' | 'salon' | 'pizza' | 'bakery';
/** Menús que van combinados con una página: colores y letras de la página. */
export interface MenuPair {
  /** Plantilla de la página (para sus tipografías). */
  template: string;
  bg: string;
  ink: string;
  /** Tipografía elegida en la página (id de la lista de esa plantilla). */
  font?: string;
}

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
  /** Botones de acción de este producto (si falta: los generales del negocio). */
  actions?: ProductActions;
  /** Claves: name, description, opt_<id> */
  translations?: TranslationCache;
}

/* ───────── Botones de acción y formularios de WhatsApp ───────── */

/**
 * Tipos de acción. Para agregar uno nuevo: sumarlo acá, darle textos en src/i18n/actions.ts
 * y una plantilla de preguntas en src/features/actions/templates.ts.
 */
export const ACTION_TYPES = ['order', 'table', 'booking', 'availability', 'info', 'appointment', 'customize', 'contact'] as const;
export type ActionType = (typeof ACTION_TYPES)[number];

export const QUESTION_TYPES = ['text', 'textarea', 'select', 'date', 'time', 'number', 'product'] as const;
export type QuestionType = (typeof QUESTION_TYPES)[number];

export interface ActionQuestion {
  id: string;
  type: QuestionType;
  required: boolean;
  /** Texto escrito por el dueño (se traduce automáticamente). */
  label?: string;
  /** Texto de la plantilla original (traducido a mano en los 6 idiomas) mientras el dueño no lo cambie. */
  labelKey?: string;
  /** Opciones de una pregunta de selección, escritas por el dueño. */
  options?: string[];
  /** Opciones de la plantilla original. */
  optionKeys?: string[];
  /** Claves: label, opt_<n> */
  translations?: TranslationCache;
}

export interface ActionDef {
  id: string;
  type: ActionType;
  enabled: boolean;
  /** Se aplica a todos los productos (salvo los que tengan su propia configuración). */
  allProducts: boolean;
  /** También se muestra como botón en la página principal (ej. "Reservar una mesa"). */
  showOnHome: boolean;
  /** Texto del botón escrito por el dueño; vacío = texto predeterminado traducido. */
  label?: string;
  /** Con formulario: se hacen las preguntas antes de abrir WhatsApp. Sin formulario: abre WhatsApp directo. */
  useForm: boolean;
  questions: ActionQuestion[];
  /** Claves: label */
  translations?: TranslationCache;
}

export interface ActionsConfig {
  /** Interruptor general: false = ningún botón en todo el menú. */
  enabled: boolean;
  actions: ActionDef[];
}

/** Configuración de un producto: 'inherit' usa los botones generales, 'custom' elige, 'none' sin botones. */
export interface ProductActions {
  mode: 'inherit' | 'custom' | 'none';
  ids?: string[];
}

export interface MenuLanguages {
  /** Idiomas que ofrece el negocio a sus visitantes. */
  enabled: Locale[];
  /** Idioma principal del negocio (en el que escribe el dueño, si no se detecta otro). */
  primary: Locale;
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
  /** Si falta: 'classic' (los menús existentes no cambian). */
  layout?: MenuLayout;
  /** Solo en menús combinados con una página. */
  pair?: MenuPair;
  /** Adorno animado opcional: confites que caen (pastelerías). */
  decor?: 'sprinkles';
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
  /** Si falta, se usan los datos del negocio (todos los idiomas). */
  languages?: MenuLanguages;
  /** Si falta, se comporta como antes: solo "Contactar por WhatsApp". */
  actions?: ActionsConfig;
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

/** Idiomas efectivos del menú (configurados por el dueño o los del negocio). */
export function menuLanguages(content: Pick<MenuContent, 'languages'> | null | undefined, business: Business): MenuLanguages {
  const all = LOCALES as readonly Locale[];
  const cfg = content?.languages;
  const enabled = (cfg?.enabled?.length ? cfg.enabled : business.enabledLocales).filter((l) => all.includes(l));
  const primary = cfg?.primary && all.includes(cfg.primary) ? cfg.primary : business.sourceLocale;
  const list = enabled.length ? enabled : [...all];
  return { enabled: all.filter((l) => list.includes(l)), primary };
}

/** Idioma inicial de la página: hebreo si el negocio lo ofrece; si no, el primero disponible. */
export function displayDefault(enabled: Locale[]): Locale {
  return enabled.includes(DISPLAY_DEFAULT_LOCALE) ? DISPLAY_DEFAULT_LOCALE : enabled[0] ?? DISPLAY_DEFAULT_LOCALE;
}

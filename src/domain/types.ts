/**
 * Modelo de datos de la plataforma.
 *
 * Está pensado para mapearse 1 a 1 con una base de datos futura
 * (ver docs/ARQUITECTURA.md → "Esquema sugerido"). Los componentes visuales
 * nunca leen datos de prueba directamente: siempre pasan por los servicios.
 */

export const LOCALES = ['he', 'en', 'ru', 'es'] as const;
export type Locale = (typeof LOCALES)[number];

export type ThemeMode = 'light' | 'dark';

/** Imagen guardada en el proveedor de almacenamiento. */
export interface ImageAsset {
  id: string;
  /** URL pública lista para usar en <img>. */
  url: string;
  /** Clave interna en el almacenamiento (para borrar/reemplazar). */
  storageKey?: string;
  width?: number;
  height?: number;
}

/** Traducciones automáticas cacheadas de un texto, por idioma. */
export type TranslationCache<T extends string> = Partial<Record<Locale, Partial<Record<T, string>>>>;

export interface Category {
  id: string;
  name: string;
  sortOrder: number;
  translations?: TranslationCache<'name'>;
}

export interface Product {
  id: string;
  /** null = producto sin categoría. */
  categoryId: string | null;
  name: string;
  description: string;
  /** Precio en agorot (1 ₪ = 100 agorot) para evitar errores de decimales. */
  priceAgorot: number;
  /** Entre 2 y 3 fotos recomendadas; la primera es la principal. */
  images: ImageAsset[];
  soldOut: boolean;
  sortOrder: number;
  translations?: TranslationCache<'name' | 'description'>;
}

export interface Branding {
  name: string;
  logo: ImageAsset | null;
  primaryColor: string;
  secondaryColor: string;
  mode: ThemeMode;
}

/**
 * Contenido completo de un menú. Existe en dos versiones por negocio:
 * la publicada (la que ve el público) y el borrador (la que edita el dueño).
 */
export interface MenuContent {
  branding: Branding;
  categories: Category[];
  products: Product[];
}

/** Datos estables del negocio (identidad, dominios, idiomas). */
export interface Business {
  id: string;
  /** Identificador legible y único: se usa en /m/<slug> y en subdominios. */
  slug: string;
  /** Dominios personalizados que apuntan a este negocio (sin protocolo). */
  domains: string[];
  /** Idioma en que el dueño escribe sus productos. */
  sourceLocale: Locale;
  /** Idioma con el que abre el menú si el visitante no eligió otro. */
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
  /** Negocios que este usuario puede editar. */
  businessIds: string[];
}

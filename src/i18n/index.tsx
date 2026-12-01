import { createContext, useContext } from 'react';
import { LOCALES, type Locale } from '@/domain/types';

/** Textos generales de la interfaz pública (los textos del dueño se traducen aparte). */
const STRINGS = {
  he: {
    language: 'שפה',
    back: 'חזרה לתפריט',
    soldOut: 'אזל',
    other: 'עוד',
    all: 'הכל',
    photo: 'תמונה',
    of: 'מתוך',
    manage: 'ניהול',
    emptyMenu: 'התפריט יתעדכן בקרוב.',
    notFound: 'המוצר לא נמצא',
    poweredBy: 'תפריט דיגיטלי',
  },
  en: {
    language: 'Language',
    back: 'Back to menu',
    soldOut: 'Sold out',
    other: 'More',
    all: 'All',
    photo: 'Photo',
    of: 'of',
    manage: 'Manage',
    emptyMenu: 'The menu will be updated soon.',
    notFound: 'Product not found',
    poweredBy: 'Digital menu',
  },
  ru: {
    language: 'Язык',
    back: 'Назад к меню',
    soldOut: 'Нет в наличии',
    other: 'Ещё',
    all: 'Все',
    photo: 'Фото',
    of: 'из',
    manage: 'Управление',
    emptyMenu: 'Меню скоро обновится.',
    notFound: 'Товар не найден',
    poweredBy: 'Цифровое меню',
  },
  es: {
    language: 'Idioma',
    back: 'Volver al menú',
    soldOut: 'Agotado',
    other: 'Más',
    all: 'Todo',
    photo: 'Foto',
    of: 'de',
    manage: 'Administrar',
    emptyMenu: 'El menú se actualizará pronto.',
    notFound: 'Producto no encontrado',
    poweredBy: 'Menú digital',
  },
} satisfies Record<Locale, Record<string, string>>;

export type StringKey = keyof (typeof STRINGS)['en'];

export const LOCALE_META: Record<Locale, { native: string; dir: 'rtl' | 'ltr'; intl: string }> = {
  he: { native: 'עברית', dir: 'rtl', intl: 'he-IL' },
  en: { native: 'English', dir: 'ltr', intl: 'en-IL' },
  ru: { native: 'Русский', dir: 'ltr', intl: 'ru-RU' },
  es: { native: 'Español', dir: 'ltr', intl: 'es-AR' },
};

export function isLocale(v: unknown): v is Locale {
  return typeof v === 'string' && (LOCALES as readonly string[]).includes(v);
}

export function translate(locale: Locale, key: StringKey) {
  return STRINGS[locale][key] ?? STRINGS.en[key];
}

export function formatPrice(agorot: number, locale: Locale) {
  const shekels = agorot / 100;
  return new Intl.NumberFormat(LOCALE_META[locale].intl, {
    style: 'currency',
    currency: 'ILS',
    currencyDisplay: 'narrowSymbol',
    minimumFractionDigits: Number.isInteger(shekels) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(shekels);
}

export interface LocaleCtx {
  locale: Locale;
  setLocale: (l: Locale) => void;
  t: (k: StringKey) => string;
}

export const LocaleContext = createContext<LocaleCtx>({
  locale: 'he',
  setLocale: () => {},
  t: (k) => translate('he', k),
});

export const useLocale = () => useContext(LocaleContext);

/** Preferencia de idioma del visitante (solo una preferencia, no datos del negocio). */
const PREF_KEY = 'menu.locale';
export function readLocalePref(): Locale | null {
  try {
    const v = localStorage.getItem(PREF_KEY);
    return isLocale(v) ? v : null;
  } catch {
    return null;
  }
}
export function writeLocalePref(l: Locale) {
  try {
    localStorage.setItem(PREF_KEY, l);
  } catch {
    /* sin almacenamiento disponible: no pasa nada */
  }
}

export function applyDocumentLocale(l: Locale) {
  document.documentElement.lang = l;
  document.documentElement.dir = LOCALE_META[l].dir;
}

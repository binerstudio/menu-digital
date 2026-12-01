import { createContext, useContext } from 'react';
import { LOCALES, type Locale, type ProductTag } from '@/domain/types';

/** Textos generales de la interfaz pública (los textos del dueño se traducen aparte). */
const STRINGS = {
  he: {
    language: 'שפה', back: 'חזרה לתפריט', soldOut: 'אזל', other: 'עוד', all: 'הכל', photo: 'תמונה', of: 'מתוך',
    manage: 'ניהול', emptyMenu: 'התפריט יתעדכן בקרוב.', notFound: 'המוצר לא נמצא', poweredBy: 'תפריט דיגיטלי',
    search: 'חיפוש', searchPlaceholder: 'חיפוש בתפריט…', noResults: 'לא נמצאו תוצאות', results: 'תוצאות',
    featured: 'מומלצים', items: 'פריטים', from: 'החל מ־', open: 'פתוח עכשיו', closed: 'סגור עכשיו',
    closesAt: 'נסגר ב־{t}', opensAt: 'נפתח ב־{t}', hours: 'שעות פתיחה', closedDay: 'סגור', today: 'היום',
    call: 'התקשרות', whatsapp: 'וואטסאפ', directions: 'הגעה', instagram: 'אינסטגרם', share: 'שיתוף',
    copied: 'הקישור הועתק', ask: 'שאלה על המוצר', askMessage: 'שלום! אשמח לקבל מידע על', options: 'אפשרויות',
    related: 'אולי יעניין אותך גם', grid: 'תצוגת רשת', list: 'תצוגת רשימה', close: 'סגירה', info: 'מידע',
    contact: 'יצירת קשר', address: 'כתובת', backToTop: 'למעלה', sale: 'מבצע',
  },
  en: {
    language: 'Language', back: 'Back to menu', soldOut: 'Sold out', other: 'More', all: 'All', photo: 'Photo', of: 'of',
    manage: 'Manage', emptyMenu: 'The menu will be updated soon.', notFound: 'Product not found', poweredBy: 'Digital menu',
    search: 'Search', searchPlaceholder: 'Search the menu…', noResults: 'No results', results: 'results',
    featured: 'Featured', items: 'items', from: 'from', open: 'Open now', closed: 'Closed now',
    closesAt: 'Closes at {t}', opensAt: 'Opens at {t}', hours: 'Opening hours', closedDay: 'Closed', today: 'Today',
    call: 'Call', whatsapp: 'WhatsApp', directions: 'Directions', instagram: 'Instagram', share: 'Share',
    copied: 'Link copied', ask: 'Ask about this', askMessage: 'Hi! I would like to know more about', options: 'Options',
    related: 'You may also like', grid: 'Grid view', list: 'List view', close: 'Close', info: 'Info',
    contact: 'Contact', address: 'Address', backToTop: 'Top', sale: 'Sale',
  },
  ru: {
    language: 'Язык', back: 'Назад к меню', soldOut: 'Нет в наличии', other: 'Ещё', all: 'Все', photo: 'Фото', of: 'из',
    manage: 'Управление', emptyMenu: 'Меню скоро обновится.', notFound: 'Товар не найден', poweredBy: 'Цифровое меню',
    search: 'Поиск', searchPlaceholder: 'Поиск по меню…', noResults: 'Ничего не найдено', results: 'результатов',
    featured: 'Рекомендуем', items: 'позиций', from: 'от', open: 'Сейчас открыто', closed: 'Сейчас закрыто',
    closesAt: 'Закроется в {t}', opensAt: 'Откроется в {t}', hours: 'Часы работы', closedDay: 'Выходной', today: 'Сегодня',
    call: 'Позвонить', whatsapp: 'WhatsApp', directions: 'Маршрут', instagram: 'Instagram', share: 'Поделиться',
    copied: 'Ссылка скопирована', ask: 'Спросить о товаре', askMessage: 'Здравствуйте! Хочу узнать подробнее о', options: 'Варианты',
    related: 'Вам может понравиться', grid: 'Плитка', list: 'Список', close: 'Закрыть', info: 'Информация',
    contact: 'Контакты', address: 'Адрес', backToTop: 'Наверх', sale: 'Скидка',
  },
  es: {
    language: 'Idioma', back: 'Volver al menú', soldOut: 'Agotado', other: 'Más', all: 'Todo', photo: 'Foto', of: 'de',
    manage: 'Administrar', emptyMenu: 'El menú se actualizará pronto.', notFound: 'Producto no encontrado', poweredBy: 'Menú digital',
    search: 'Buscar', searchPlaceholder: 'Buscar en el menú…', noResults: 'Sin resultados', results: 'resultados',
    featured: 'Destacados', items: 'productos', from: 'desde', open: 'Abierto ahora', closed: 'Cerrado ahora',
    closesAt: 'Cierra a las {t}', opensAt: 'Abre a las {t}', hours: 'Horarios', closedDay: 'Cerrado', today: 'Hoy',
    call: 'Llamar', whatsapp: 'WhatsApp', directions: 'Cómo llegar', instagram: 'Instagram', share: 'Compartir',
    copied: 'Enlace copiado', ask: 'Consultar', askMessage: '¡Hola! Quisiera más información sobre', options: 'Opciones',
    related: 'También te puede gustar', grid: 'Vista cuadrícula', list: 'Vista lista', close: 'Cerrar', info: 'Información',
    contact: 'Contacto', address: 'Dirección', backToTop: 'Arriba', sale: 'Oferta',
  },
} satisfies Record<Locale, Record<string, string>>;

export type StringKey = keyof (typeof STRINGS)['en'];

export const LOCALE_META: Record<Locale, { native: string; dir: 'rtl' | 'ltr'; intl: string }> = {
  he: { native: 'עברית', dir: 'rtl', intl: 'he-IL' },
  en: { native: 'English', dir: 'ltr', intl: 'en-IL' },
  ru: { native: 'Русский', dir: 'ltr', intl: 'ru-RU' },
  es: { native: 'Español', dir: 'ltr', intl: 'es-AR' },
};

/** Etiquetas de producto traducidas. */
export const TAG_LABELS: Record<ProductTag, Record<Locale, string>> = {
  new: { he: 'חדש', en: 'New', ru: 'Новинка', es: 'Nuevo' },
  popular: { he: 'פופולרי', en: 'Popular', ru: 'Популярное', es: 'Popular' },
  recommended: { he: 'המלצת הבית', en: 'House pick', ru: 'Выбор шефа', es: 'Recomendado' },
  vegan: { he: 'טבעוני', en: 'Vegan', ru: 'Веган', es: 'Vegano' },
  vegetarian: { he: 'צמחוני', en: 'Vegetarian', ru: 'Вегетарианское', es: 'Vegetariano' },
  spicy: { he: 'חריף', en: 'Spicy', ru: 'Острое', es: 'Picante' },
  glutenFree: { he: 'ללא גלוטן', en: 'Gluten-free', ru: 'Без глютена', es: 'Sin TACC' },
  organic: { he: 'אורגני', en: 'Organic', ru: 'Органик', es: 'Orgánico' },
  handmade: { he: 'בעבודת יד', en: 'Handmade', ru: 'Ручная работа', es: 'Artesanal' },
  limited: { he: 'מהדורה מוגבלת', en: 'Limited', ru: 'Ограничено', es: 'Edición limitada' },
};

export const DAY_NAMES: Record<Locale, string[]> = {
  he: ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'],
  en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  ru: ['Воскресенье', 'Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота'],
  es: ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'],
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

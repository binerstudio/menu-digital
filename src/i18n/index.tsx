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
    location: 'איך מגיעים', openInMaps: 'פתיחה ב־Google Maps', reviewTitle: 'עזרו לנו עם 5 כוכבים בגוגל!', reviewText: 'חוות הדעת שלכם עוזרת לנו להשתפר ולהגיע לעוד אנשים.', reviewButton: 'כתבו לנו ביקורת', studioQuestion: 'רוצים דף כזה גם לעסק שלכם?', studioDesc: 'עיצוב אתרים, תפריטים דיגיטליים וליווי אישי.', stars: '5 כוכבים',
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
    location: 'Find us', openInMaps: 'Open in Google Maps', reviewTitle: 'Help us with 5 stars on Google!', reviewText: 'Your feedback helps us keep improving and helps more people find us.', reviewButton: 'Leave us a review', studioQuestion: 'Would you like a page like this?', studioDesc: 'Website design, digital menus and private consulting.', stars: '5 stars',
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
    location: 'Как нас найти', openInMaps: 'Открыть в Google Maps', reviewTitle: 'Поддержите нас пятью звёздами в Google!', reviewText: 'Ваш отзыв помогает нам становиться лучше и находить новых гостей.', reviewButton: 'Оставьте отзыв', studioQuestion: 'Хотите такую же страницу?', studioDesc: 'Дизайн сайтов, цифровые меню и персональные консультации.', stars: '5 звёзд',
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
    location: 'Dónde estamos', openInMaps: 'Abrir en Google Maps', reviewTitle: '¡Ayudanos dándonos 5 estrellas en Google!', reviewText: 'Tu opinión nos ayuda a seguir mejorando y a que más personas nos conozcan.', reviewButton: 'Dejanos tu reseña', studioQuestion: '¿Te gustaría tener una página como esta?', studioDesc: 'Diseño de páginas web, menús digitales y asesoría privada.', stars: '5 estrellas',
  },
  fr: {
    language: 'Langue', back: 'Retour au menu', soldOut: 'Épuisé', other: 'Autres', all: 'Tout', photo: 'Photo', of: 'sur',
    manage: 'Gérer', emptyMenu: 'Le menu sera bientôt mis à jour.', notFound: 'Produit introuvable', poweredBy: 'Menu digital',
    search: 'Rechercher', searchPlaceholder: 'Rechercher dans le menu…', noResults: 'Aucun résultat', results: 'résultats',
    featured: 'À la une', items: 'articles', from: 'à partir de', open: 'Ouvert', closed: 'Fermé',
    closesAt: 'Ferme à {t}', opensAt: 'Ouvre à {t}', hours: 'Horaires', closedDay: 'Fermé', today: 'Aujourd’hui',
    call: 'Appeler', whatsapp: 'WhatsApp', directions: 'Itinéraire', instagram: 'Instagram', share: 'Partager',
    copied: 'Lien copié', ask: 'Se renseigner', askMessage: 'Bonjour ! J’aimerais avoir des informations sur', options: 'Options',
    related: 'Vous aimerez aussi', grid: 'Vue grille', list: 'Vue liste', close: 'Fermer', info: 'Infos',
    contact: 'Contact', address: 'Adresse', backToTop: 'Haut', sale: 'Promo',
    location: 'Nous trouver', openInMaps: 'Ouvrir dans Google Maps', reviewTitle: 'Aidez-nous avec 5 étoiles sur Google !', reviewText: 'Votre avis nous aide à progresser et à nous faire connaître.', reviewButton: 'Laissez-nous un avis', studioQuestion: 'Vous aimeriez une page comme celle-ci ?', studioDesc: 'Création de sites web, menus digitaux et conseil personnalisé.', stars: '5 étoiles',
  },
  ar: {
    language: 'اللغة', back: 'العودة إلى القائمة', soldOut: 'نفد', other: 'المزيد', all: 'الكل', photo: 'صورة', of: 'من',
    manage: 'إدارة', emptyMenu: 'سيتم تحديث القائمة قريبًا.', notFound: 'المنتج غير موجود', poweredBy: 'قائمة رقمية',
    search: 'بحث', searchPlaceholder: 'ابحث في القائمة…', noResults: 'لا توجد نتائج', results: 'نتائج',
    featured: 'مختارات', items: 'منتجات', from: 'ابتداءً من', open: 'مفتوح الآن', closed: 'مغلق الآن',
    closesAt: 'يغلق الساعة {t}', opensAt: 'يفتح الساعة {t}', hours: 'ساعات العمل', closedDay: 'مغلق', today: 'اليوم',
    call: 'اتصال', whatsapp: 'واتساب', directions: 'الاتجاهات', instagram: 'إنستغرام', share: 'مشاركة',
    copied: 'تم نسخ الرابط', ask: 'استفسار', askMessage: 'مرحبًا! أود معرفة المزيد عن', options: 'الخيارات',
    related: 'قد يعجبك أيضًا', grid: 'عرض شبكي', list: 'عرض قائمة', close: 'إغلاق', info: 'معلومات',
    contact: 'تواصل', address: 'العنوان', backToTop: 'للأعلى', sale: 'تخفيض',
    location: 'موقعنا', openInMaps: 'فتح في خرائط Google', reviewTitle: 'ساعدنا بخمس نجوم على غوغل!', reviewText: 'رأيك يساعدنا على التحسّن ويعرّف المزيد من الناس بنا.', reviewButton: 'اترك لنا تقييمك', studioQuestion: 'هل تريد صفحة مثل هذه؟', studioDesc: 'تصميم مواقع إلكترونية، قوائم رقمية واستشارات خاصة.', stars: '5 نجوم',
  },
} satisfies Record<Locale, Record<string, string>>;

export type StringKey = keyof (typeof STRINGS)['en'];

export const LOCALE_META: Record<Locale, { native: string; dir: 'rtl' | 'ltr'; intl: string }> = {
  he: { native: 'עברית', dir: 'rtl', intl: 'he-IL' },
  en: { native: 'English', dir: 'ltr', intl: 'en-IL' },
  ru: { native: 'Русский', dir: 'ltr', intl: 'ru-RU' },
  es: { native: 'Español', dir: 'ltr', intl: 'es-AR' },
  fr: { native: 'Français', dir: 'ltr', intl: 'fr-FR' },
  // Árabe con dígitos latinos, igual que los horarios.
  ar: { native: 'العربية', dir: 'rtl', intl: 'ar-u-nu-latn' },
};

/** Etiquetas de producto traducidas. */
export const TAG_LABELS: Record<ProductTag, Record<Locale, string>> = {
  new: { he: 'חדש', en: 'New', ru: 'Новинка', es: 'Nuevo', fr: 'Nouveau', ar: 'جديد' },
  popular: { he: 'פופולרי', en: 'Popular', ru: 'Популярное', es: 'Popular', fr: 'Populaire', ar: 'الأكثر طلبًا' },
  recommended: { he: 'המלצת הבית', en: 'House pick', ru: 'Выбор шефа', es: 'Recomendado', fr: 'Coup de cœur', ar: 'اختيار البيت' },
  vegan: { he: 'טבעוני', en: 'Vegan', ru: 'Веган', es: 'Vegano', fr: 'Végan', ar: 'نباتي صرف' },
  vegetarian: { he: 'צמחוני', en: 'Vegetarian', ru: 'Вегетарианское', es: 'Vegetariano', fr: 'Végétarien', ar: 'نباتي' },
  spicy: { he: 'חריף', en: 'Spicy', ru: 'Острое', es: 'Picante', fr: 'Épicé', ar: 'حار' },
  glutenFree: { he: 'ללא גלוטן', en: 'Gluten-free', ru: 'Без глютена', es: 'Sin TACC', fr: 'Sans gluten', ar: 'خالٍ من الغلوتين' },
  organic: { he: 'אורגני', en: 'Organic', ru: 'Органик', es: 'Orgánico', fr: 'Bio', ar: 'عضوي' },
  handmade: { he: 'בעבודת יד', en: 'Handmade', ru: 'Ручная работа', es: 'Artesanal', fr: 'Fait main', ar: 'صناعة يدوية' },
  limited: { he: 'מהדורה מוגבלת', en: 'Limited', ru: 'Ограничено', es: 'Edición limitada', fr: 'Édition limitée', ar: 'إصدار محدود' },
};

export const DAY_NAMES: Record<Locale, string[]> = {
  he: ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'],
  en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  ru: ['Воскресенье', 'Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота'],
  es: ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'],
  fr: ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'],
  ar: ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'],
};

export function isLocale(v: unknown): v is Locale {
  return typeof v === 'string' && (LOCALES as readonly string[]).includes(v);
}

export function translate(locale: Locale, key: StringKey) {
  return STRINGS[locale][key] ?? STRINGS.en[key];
}

export function formatPrice(agorot: number, locale: Locale) {
  // Siempre shekels con el signo ₪, en cualquier idioma (nunca "ILS").
  const shekels = agorot / 100;
  const n = new Intl.NumberFormat(LOCALE_META[locale].intl, {
    minimumFractionDigits: Number.isInteger(shekels) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(shekels);
  return `₪\u00a0${n}`;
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

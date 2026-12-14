/**
 * Textos fijos de las plantillas (botones de interfaz, avisos, etiquetas). Igual que los
 * textos fijos de los menús (src/i18n), se escriben una vez por idioma.
 * TODO el contenido del negocio (títulos, servicios, preguntas, botones del dueño…)
 * se traduce automáticamente: ver i18n/fields.ts.
 */
import type { Locale } from '@/domain/types';

const es = {
  skip: 'Saltar al contenido',
  menu: 'Menú',
  openMenu: 'Abrir menú',
  closeMenu: 'Cerrar menú',
  close: 'Cerrar',
  prev: 'Anterior',
  next: 'Siguiente',
  sections: 'Secciones',
  chapters: 'Capítulos',
  index: 'Índice',
  closeIndex: 'Cerrar índice',
  summary: 'Sumario',
  language: 'Idioma',
  admin: 'Administrar',
  catalogKicker: 'Catálogo online',
  catalogTitle: 'Todo lo que ofrecemos, en un solo lugar',
  catalogText: 'Mirá todo lo que ofrecemos, con precios y fotos.',
  catalog: 'Catálogo',
  directions: 'Cómo llegar',
  waNote: 'Se abre WhatsApp con tu mensaje listo: lo revisás y lo enviás vos.',
  writeWhatsapp: 'Escribir por WhatsApp',
  followUs: 'Seguinos',
  visitUs: 'Visitanos',
  contact: 'Contacto',
  colophon: 'Colofón',
  backTop: 'Volver arriba',
  backCover: 'Volver a la portada',
  design: 'Diseño',
  today: 'hoy',
  todayHours: 'Hoy: {h}',
  closed: 'Cerrado',
  hours: 'Horarios',
  openNow: 'Abierto ahora · cierra {t}',
  closedOpens: 'Cerrado · abre {when} a las {t}',
  whenToday: 'hoy',
  whenTomorrow: 'mañana',
  whenDay: 'el {day}',
  reviewsCount: '{n} reseñas',
  outOf5: '/ 5 en Google',
  reviewsOnGoogle: '{n} reseñas en Google',
  reviewsStamp: 'Reseñas en Google',
  interest: 'Me interesa: {x}',
  interestPlan: 'Me interesa el plan {x}',
  consult: 'Consultar',
  choose: 'Elegir {x}',
  all: 'Todo',
  filter: 'Filtrar',
  photo: 'Foto {n}',
  heroPhotos: 'Fotos de portada',
  testimonial: 'Testimonio {n}',
  enlarge: 'Ampliar: {x}',
  viewer: 'Visor de fotos',
  fig: 'Fig.',
  dragHint: 'Galería: deslizá para ver más',
  drag: 'Deslizá',
  flip: 'Girar',
  flipHint: 'Tocá una tarjeta para ver el perfil.',
  flipBack: 'Tocá para volver',
  profile: 'Perfil',
  back: 'Volver',
  restart: 'Empezar de nuevo',
  nextLetter: 'Siguiente carta',
  letterHint: 'Deslizá la carta o tocá el botón',
  letterNo: 'Carta Nº {n}',
  issue: 'Nº',
  page: 'p.',
  printed: 'Impreso en pantalla.',
  online: 'En línea',
  stats: 'En números',
  translating: 'Traduciendo…',
  hello: 'Hola {name},',
  call: 'Llamar',
  book: 'Reservar turno',
  bookWith: 'Reservar con {x}',
  stepService: 'Servicio',
  stepPro: 'Con quién',
  anyPro: 'Cualquiera',
  stepDay: 'Día',
  stepTime: 'Horario',
  stepName: 'Tu nombre',
  nameShort: 'Nombre',
  noSlots: 'Ese día no hay horarios. Elegí otro día.',
  bookSend: 'Pedir turno por WhatsApp',
  bookNote: 'Es un pedido de turno: te confirmamos por WhatsApp.',
  bookMsg: 'Quiero pedir un turno:',
  pickFirst: 'Elegí día y horario',
  viewAll: 'Ver todo',
  featured: 'Destacado',
};
type Key = keyof typeof es;

const en: Record<Key, string> = {
  skip: 'Skip to content', menu: 'Menu', openMenu: 'Open menu', closeMenu: 'Close menu', close: 'Close', prev: 'Previous', next: 'Next',
  sections: 'Sections', chapters: 'Chapters', index: 'Index', closeIndex: 'Close index', summary: 'Contents', language: 'Language',
  admin: 'Manage', catalogKicker: 'Online catalog', catalogTitle: 'Everything we offer, in one place',
  catalogText: 'See everything we offer, with prices and photos.', catalog: 'Catalog', directions: 'Get directions',
  waNote: 'WhatsApp opens with your message ready: you review it and send it yourself.', writeWhatsapp: 'Message us on WhatsApp',
  followUs: 'Follow us', visitUs: 'Visit us', contact: 'Contact', colophon: 'Colophon', backTop: 'Back to top', backCover: 'Back to the cover',
  design: 'Design', today: 'today', todayHours: 'Today: {h}', closed: 'Closed', hours: 'Opening hours',
  openNow: 'Open now · closes at {t}', closedOpens: 'Closed · opens {when} at {t}', whenToday: 'today', whenTomorrow: 'tomorrow', whenDay: 'on {day}',
  reviewsCount: '{n} reviews', outOf5: '/ 5 on Google', reviewsOnGoogle: '{n} reviews on Google', reviewsStamp: 'Google reviews',
  interest: "I'm interested in: {x}", interestPlan: "I'm interested in the {x} plan", consult: 'Ask us', choose: 'Choose {x}',
  all: 'All', filter: 'Filter', photo: 'Photo {n}', heroPhotos: 'Cover photos', testimonial: 'Testimonial {n}', enlarge: 'Enlarge: {x}',
  viewer: 'Photo viewer', fig: 'Fig.', dragHint: 'Gallery: swipe to see more', drag: 'Drag', flip: 'Flip',
  flipHint: 'Tap a card to see the profile.', flipBack: 'Tap to go back', profile: 'Profile', back: 'Back', restart: 'Start over',
  nextLetter: 'Next letter', letterHint: 'Swipe the letter or tap the button', letterNo: 'Letter No. {n}', issue: 'No.', page: 'p.',
  printed: 'Printed on screen.', online: 'Online', stats: 'In numbers', translating: 'Translating…', hello: 'Hello {name},',
  call: 'Call', book: 'Book an appointment', bookWith: 'Book with {x}', stepService: 'Service', stepPro: 'With', anyPro: 'Anyone', stepDay: 'Day', stepTime: 'Time', stepName: 'Your name', nameShort: 'Name', noSlots: 'No times available that day. Choose another day.', bookSend: 'Request it on WhatsApp', bookNote: 'This is a request: we\'ll confirm your appointment on WhatsApp.', bookMsg: 'I\'d like to book an appointment:', pickFirst: 'Choose a day and time', viewAll: 'See all', featured: 'Featured',
};

const he: Record<Key, string> = {
  skip: 'דילוג לתוכן', menu: 'תפריט', openMenu: 'פתיחת תפריט', closeMenu: 'סגירת תפריט', close: 'סגירה', prev: 'הקודם', next: 'הבא',
  sections: 'עמודים', chapters: 'פרקים', index: 'תוכן עניינים', closeIndex: 'סגירת תוכן העניינים', summary: 'תוכן עניינים', language: 'שפה',
  admin: 'ניהול', catalogKicker: 'קטלוג אונליין', catalogTitle: 'כל מה שאנחנו מציעים, במקום אחד',
  catalogText: 'כל מה שאנחנו מציעים, עם מחירים ותמונות.', catalog: 'קטלוג', directions: 'איך מגיעים',
  waNote: 'וואטסאפ ייפתח עם הודעה מוכנה: אתם בודקים ושולחים בעצמכם.', writeWhatsapp: 'כתבו לנו בוואטסאפ',
  followUs: 'עקבו אחרינו', visitUs: 'בואו לבקר', contact: 'יצירת קשר', colophon: 'קולופון', backTop: 'חזרה למעלה', backCover: 'חזרה לשער',
  design: 'עיצוב', today: 'היום', todayHours: 'היום: {h}', closed: 'סגור', hours: 'שעות פתיחה',
  openNow: 'פתוח עכשיו · נסגר ב־{t}', closedOpens: 'סגור · נפתח {when} ב־{t}', whenToday: 'היום', whenTomorrow: 'מחר', whenDay: 'ביום {day}',
  reviewsCount: '{n} ביקורות', outOf5: '/ 5 בגוגל', reviewsOnGoogle: '{n} ביקורות בגוגל', reviewsStamp: 'ביקורות בגוגל',
  interest: 'אני מתעניין/ת ב: {x}', interestPlan: 'אני מתעניין/ת במסלול {x}', consult: 'לבירור', choose: 'בחירת {x}',
  all: 'הכול', filter: 'סינון', photo: 'תמונה {n}', heroPhotos: 'תמונות שער', testimonial: 'המלצה {n}', enlarge: 'הגדלה: {x}',
  viewer: 'צפייה בתמונות', fig: 'איור', dragHint: 'גלריה: החליקו כדי לראות עוד', drag: 'גררו', flip: 'הפכו',
  flipHint: 'הקישו על כרטיס כדי לראות את הפרופיל.', flipBack: 'הקישו כדי לחזור', profile: 'פרופיל', back: 'חזרה', restart: 'להתחיל מחדש',
  nextLetter: 'למכתב הבא', letterHint: 'החליקו את המכתב או הקישו על הכפתור', letterNo: 'מכתב מס׳ {n}', issue: 'גיליון', page: 'עמ׳',
  printed: 'הודפס על המסך.', online: 'מחובר', stats: 'במספרים', translating: 'מתרגם…', hello: 'שלום {name},',
  call: 'התקשרות', book: 'קביעת תור', bookWith: 'לקבוע תור אצל {x}', stepService: 'שירות', stepPro: 'אצל מי', anyPro: 'לא משנה', stepDay: 'יום', stepTime: 'שעה', stepName: 'השם שלך', nameShort: 'שם', noSlots: 'אין שעות פנויות ביום הזה. בחרו יום אחר.', bookSend: 'שליחת בקשה לתור בוואטסאפ', bookNote: 'זו בקשה לתור: נאשר לכם בוואטסאפ.', bookMsg: 'אשמח לקבוע תור:', pickFirst: 'בחרו יום ושעה', viewAll: 'לכל המוצרים', featured: 'מומלץ',
};

const fr: Record<Key, string> = {
  skip: 'Aller au contenu', menu: 'Menu', openMenu: 'Ouvrir le menu', closeMenu: 'Fermer le menu', close: 'Fermer', prev: 'Précédent', next: 'Suivant',
  sections: 'Sections', chapters: 'Chapitres', index: 'Sommaire', closeIndex: 'Fermer le sommaire', summary: 'Sommaire', language: 'Langue',
  admin: 'Gérer', catalogKicker: 'Catalogue en ligne', catalogTitle: 'Tout ce que nous proposons, au même endroit',
  catalogText: 'Découvrez toute notre offre, avec prix et photos.', catalog: 'Catalogue', directions: 'Itinéraire',
  waNote: 'WhatsApp s’ouvre avec votre message prêt : vous le relisez et l’envoyez vous-même.', writeWhatsapp: 'Écrivez-nous sur WhatsApp',
  followUs: 'Suivez-nous', visitUs: 'Venez nous voir', contact: 'Contact', colophon: 'Colophon', backTop: 'Haut de page', backCover: 'Retour à la couverture',
  design: 'Design', today: 'aujourd’hui', todayHours: 'Aujourd’hui : {h}', closed: 'Fermé', hours: 'Horaires',
  openNow: 'Ouvert · ferme à {t}', closedOpens: 'Fermé · ouvre {when} à {t}', whenToday: 'aujourd’hui', whenTomorrow: 'demain', whenDay: '{day}',
  reviewsCount: '{n} avis', outOf5: '/ 5 sur Google', reviewsOnGoogle: '{n} avis sur Google', reviewsStamp: 'Avis Google',
  interest: 'Je suis intéressé(e) par : {x}', interestPlan: 'Je suis intéressé(e) par la formule {x}', consult: 'Se renseigner', choose: 'Choisir {x}',
  all: 'Tout', filter: 'Filtrer', photo: 'Photo {n}', heroPhotos: 'Photos de couverture', testimonial: 'Témoignage {n}', enlarge: 'Agrandir : {x}',
  viewer: 'Visionneuse', fig: 'Fig.', dragHint: 'Galerie : faites glisser pour voir plus', drag: 'Glisser', flip: 'Tourner',
  flipHint: 'Touchez une carte pour voir le profil.', flipBack: 'Touchez pour revenir', profile: 'Profil', back: 'Retour', restart: 'Recommencer',
  nextLetter: 'Lettre suivante', letterHint: 'Faites glisser la lettre ou touchez le bouton', letterNo: 'Lettre n° {n}', issue: 'N°', page: 'p.',
  printed: 'Imprimé sur écran.', online: 'En ligne', stats: 'En chiffres', translating: 'Traduction…', hello: 'Bonjour {name},',
  call: 'Appeler', book: 'Prendre rendez-vous', bookWith: 'Réserver avec {x}', stepService: 'Prestation', stepPro: 'Avec qui', anyPro: 'Peu importe', stepDay: 'Jour', stepTime: 'Heure', stepName: 'Votre nom', nameShort: 'Nom', noSlots: 'Aucun créneau ce jour-là. Choisissez un autre jour.', bookSend: 'Demander le rendez-vous sur WhatsApp', bookNote: 'C’est une demande : nous confirmons le rendez-vous sur WhatsApp.', bookMsg: 'Je voudrais prendre rendez-vous :', pickFirst: 'Choisissez un jour et une heure', viewAll: 'Tout voir', featured: 'À la une',
};

const ar: Record<Key, string> = {
  skip: 'انتقل إلى المحتوى', menu: 'القائمة', openMenu: 'فتح القائمة', closeMenu: 'إغلاق القائمة', close: 'إغلاق', prev: 'السابق', next: 'التالي',
  sections: 'الأقسام', chapters: 'الفصول', index: 'الفهرس', closeIndex: 'إغلاق الفهرس', summary: 'المحتويات', language: 'اللغة',
  admin: 'الإدارة', catalogKicker: 'الكتالوج الإلكتروني', catalogTitle: 'كل ما نقدّمه في مكان واحد',
  catalogText: 'اطّلع على كل ما نقدّمه مع الأسعار والصور.', catalog: 'الكتالوج', directions: 'الاتجاهات',
  waNote: 'يُفتح واتساب ورسالتك جاهزة: تراجعها وترسلها بنفسك.', writeWhatsapp: 'راسلنا على واتساب',
  followUs: 'تابعونا', visitUs: 'زورونا', contact: 'تواصل معنا', colophon: 'بيانات النشر', backTop: 'العودة للأعلى', backCover: 'العودة إلى الغلاف',
  design: 'تصميم', today: 'اليوم', todayHours: 'اليوم: {h}', closed: 'مغلق', hours: 'ساعات العمل',
  openNow: 'مفتوح الآن · يغلق الساعة {t}', closedOpens: 'مغلق · يفتح {when} الساعة {t}', whenToday: 'اليوم', whenTomorrow: 'غدًا', whenDay: 'يوم {day}',
  reviewsCount: '{n} تقييم', outOf5: '/ 5 على غوغل', reviewsOnGoogle: '{n} تقييم على غوغل', reviewsStamp: 'تقييمات غوغل',
  interest: 'أنا مهتم بـ: {x}', interestPlan: 'أنا مهتم بباقة {x}', consult: 'استفسر', choose: 'اختر {x}',
  all: 'الكل', filter: 'تصفية', photo: 'صورة {n}', heroPhotos: 'صور الغلاف', testimonial: 'شهادة {n}', enlarge: 'تكبير: {x}',
  viewer: 'عارض الصور', fig: 'شكل', dragHint: 'المعرض: اسحب لرؤية المزيد', drag: 'اسحب', flip: 'اقلب',
  flipHint: 'اضغط على بطاقة لرؤية الملف.', flipBack: 'اضغط للعودة', profile: 'الملف', back: 'رجوع', restart: 'البدء من جديد',
  nextLetter: 'الرسالة التالية', letterHint: 'اسحب الرسالة أو اضغط على الزر', letterNo: 'رسالة رقم {n}', issue: 'العدد', page: 'ص',
  printed: 'طُبع على الشاشة.', online: 'متصل', stats: 'بالأرقام', translating: 'جارٍ الترجمة…', hello: 'مرحبًا {name}،',
  call: 'اتصال', book: 'احجز موعدًا', bookWith: 'احجز مع {x}', stepService: 'الخدمة', stepPro: 'مع مَن', anyPro: 'أي شخص', stepDay: 'اليوم', stepTime: 'الوقت', stepName: 'اسمك', nameShort: 'الاسم', noSlots: 'لا توجد مواعيد في هذا اليوم. اختر يومًا آخر.', bookSend: 'اطلب الموعد عبر واتساب', bookNote: 'هذا طلب حجز: سنؤكد موعدك عبر واتساب.', bookMsg: 'أود حجز موعد:', pickFirst: 'اختر اليوم والوقت', viewAll: 'عرض الكل', featured: 'مميّز',
};

const ru: Record<Key, string> = {
  skip: 'Перейти к содержанию', menu: 'Меню', openMenu: 'Открыть меню', closeMenu: 'Закрыть меню', close: 'Закрыть', prev: 'Назад', next: 'Далее',
  sections: 'Разделы', chapters: 'Главы', index: 'Оглавление', closeIndex: 'Закрыть оглавление', summary: 'Содержание', language: 'Язык',
  admin: 'Управление', catalogKicker: 'Онлайн-каталог', catalogTitle: 'Всё, что мы предлагаем, в одном месте',
  catalogText: 'Смотрите всё, что мы предлагаем, с ценами и фото.', catalog: 'Каталог', directions: 'Как добраться',
  waNote: 'Откроется WhatsApp с готовым сообщением: вы проверяете его и отправляете сами.', writeWhatsapp: 'Написать в WhatsApp',
  followUs: 'Мы в соцсетях', visitUs: 'Приходите к нам', contact: 'Контакты', colophon: 'Выходные данные', backTop: 'Наверх', backCover: 'Вернуться к обложке',
  design: 'Дизайн', today: 'сегодня', todayHours: 'Сегодня: {h}', closed: 'Закрыто', hours: 'Часы работы',
  openNow: 'Сейчас открыто · до {t}', closedOpens: 'Закрыто · откроется {when} в {t}', whenToday: 'сегодня', whenTomorrow: 'завтра', whenDay: 'в {day}',
  reviewsCount: 'Отзывов: {n}', outOf5: '/ 5 в Google', reviewsOnGoogle: 'Отзывов в Google: {n}', reviewsStamp: 'Отзывы в Google',
  interest: 'Меня интересует: {x}', interestPlan: 'Меня интересует тариф «{x}»', consult: 'Узнать подробнее', choose: 'Выбрать: {x}',
  all: 'Все', filter: 'Фильтр', photo: 'Фото {n}', heroPhotos: 'Фото на обложке', testimonial: 'Отзыв {n}', enlarge: 'Увеличить: {x}',
  viewer: 'Просмотр фото', fig: 'Рис.', dragHint: 'Галерея: листайте, чтобы увидеть больше', drag: 'Листайте', flip: 'Перевернуть',
  flipHint: 'Нажмите на карточку, чтобы увидеть профиль.', flipBack: 'Нажмите, чтобы вернуться', profile: 'Профиль', back: 'Назад', restart: 'Начать заново',
  nextLetter: 'Следующее письмо', letterHint: 'Смахните письмо или нажмите кнопку', letterNo: 'Письмо № {n}', issue: '№', page: 'с.',
  printed: 'Напечатано на экране.', online: 'Онлайн', stats: 'В цифрах', translating: 'Переводим…', hello: 'Здравствуйте, {name}!',
  call: 'Позвонить', book: 'Записаться', bookWith: 'Записаться к {x}', stepService: 'Услуга', stepPro: 'К кому', anyPro: 'Любой мастер', stepDay: 'День', stepTime: 'Время', stepName: 'Ваше имя', nameShort: 'Имя', noSlots: 'В этот день нет свободного времени. Выберите другой день.', bookSend: 'Отправить запрос в WhatsApp', bookNote: 'Это запрос: мы подтвердим запись в WhatsApp.', bookMsg: 'Хочу записаться:', pickFirst: 'Выберите день и время', viewAll: 'Смотреть всё', featured: 'Хит',
};

const DICT: Partial<Record<Locale, Record<Key, string>>> = { es, en, he, fr, ar, ru };
export type SiteStringKey = Key;

export function siteT(locale: Locale) {
  const d = DICT[locale] ?? es;
  return (key: Key, vars?: Record<string, string | number>) => {
    let s = d[key] ?? es[key];
    if (vars) for (const [k, v] of Object.entries(vars)) s = s.replace(`{${k}}`, String(v));
    return s;
  };
}

/** Formato de números según el idioma (sin cifras arábigo-índicas, como en los menús). */
export const numberLocale = (l: Locale) => ({ he: 'he-IL', es: 'es-AR', en: 'en-US', fr: 'fr-FR', ar: 'ar-u-nu-latn', ru: 'ru-RU' })[l] ?? 'es-AR';

/** Nombres de los días en el idioma (domingo primero). */
export function dayNames(l: Locale, style: 'long' | 'short' = 'long') {
  const base = new Date(Date.UTC(2024, 0, 7)); // domingo
  return Array.from({ length: 7 }, (_, i) =>
    new Intl.DateTimeFormat(numberLocale(l), { weekday: style, timeZone: 'UTC' }).format(new Date(base.getTime() + i * 86400000)),
  );
}

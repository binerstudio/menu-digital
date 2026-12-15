import type { SiteContent, SiteRecord } from '../types';
import { u } from './photos';
import { photoId } from '../../data/seed/images';

const p = (n: number) => u(photoId(n));

/** Demo 7 · Plantilla "Pastelería": la página de DULCE, combinada con su vitrina de encargos /m/dulce.
 *  Escrita solo en hebreo: los demás idiomas los traduce la IA. */
export const dulce: SiteRecord = {
  id: 'site_dulce',
  slug: 'dulce',
  businessId: 'biz_dulce',
  content: ({
    template: 'bakery',
    brand: {
      name: 'Dulce',
      tagline: 'מאפייה וקונדיטוריה',
      description: 'מאפייה שכונתית בחיפה: קרואסונים בחמאה, לחם מחמצת ועוגות בהזמנה לכל אירוע. נאפה כל בוקר מ־5:30.',
      colors: { primary: '#D9738B', secondary: '#6B3F2A', background: '#FFF7F1', text: '#3A2418' },
    },
    contact: {
      phone: '+972 4-555-0115',
      whatsapp: '+972 52-555-0115',
      whatsappMessage: 'היי Dulce,',
      instagram: 'dulce.haifa',
      address: 'מסדה 34, חיפה',
      city: 'חיפה',
      reviewsUrl: 'https://www.google.com/maps/search/?api=1&query=Masada%2034%2C%20Haifa',
      rating: 4.9,
      reviewCount: 356,
    },
    hours: [
      { open: '07:00', close: '19:00' }, { open: '07:00', close: '19:00' }, { open: '07:00', close: '19:00' },
      { open: '07:00', close: '19:00' }, { open: '07:00', close: '19:00' }, { open: '06:30', close: '14:30' }, null,
    ],
    header: { showNav: true, showLanguages: true, cta: { label: 'להזמנה', action: 'catalog', visible: true } },
    footer: { showHours: true, text: 'עוגות בהזמנה: לפחות 48 שעות מראש.', links: [] },
    languages: { enabled: ['he', 'es', 'en', 'ru', 'fr', 'ar'], primary: 'he' },
    design: { font: 'yeseva', buttons: 'pill', radius: 'round' },
    catalog: { enabled: true, label: 'לוויטרינה והזמנות', menuSlug: 'dulce' },
    seo: { title: 'Dulce · מאפייה וקונדיטוריה בחיפה', description: 'קרואסונים, לחם מחמצת ועוגות בהזמנה. מסדה 34, חיפה.' },
    sections: [
      {
        id: 'bait', type: 'hero',
        eyebrow: 'נאפה הבוקר ב־5:30',
        title: 'מאפה טרי כל בוקר',
        subtitle: 'קרואסונים בחמאה צרפתית, לחם מחמצת ועוגות שמכינים באהבה. בואו לקפה ומאפה, או הזמינו עוגה לאירוע.',
        images: [
          { src: p(10), alt: 'קרואסון חמאה' },
          { src: p(13), alt: 'עוגת גבינה' },
          { src: p(12), alt: 'עוגת שוקולד' },
        ],
        badges: ['טרי מהתנור', 'עוגות בהזמנה'],
        words: ['קרואסון חמאה', 'לחם מחמצת', 'עוגות יום הולדת', 'מגשי אירוח', 'משלוחים בחיפה'],
        primary: { label: 'להזמנה', action: 'catalog' },
        secondary: { label: 'מה יש היום', action: 'section', target: 'vitrina' },
      },
      {
        id: 'vitrina', type: 'services', nav: 'הוויטרינה',
        eyebrow: 'בוויטרינה היום',
        title: 'מה יצא מהתנור',
        intro: 'לחצו על מאפה כדי לשמור אותו בוואטסאפ — נשאיר לכם עד הצהריים.',
        cta: 'לשמור לי',
        items: [
          { id: 'b1', name: 'קרואסון חמאה', category: 'מאפי בוקר', price: '₪ 14', tags: ['הכי אהוב'], description: 'שלושה ימים של קיפולים, חמאה צרפתית.', image: { src: p(10), alt: 'קרואסון' } },
          { id: 'b2', name: 'פנקייק ופירות', category: 'מאפי בוקר', price: '₪ 32', description: 'ערימה רכה עם פירות יער ומייפל.', image: { src: p(30), alt: 'פנקייק' } },
          { id: 'b3', name: 'עוגת גבינה', category: 'עוגות', price: '₪ 26', detail: 'שלמה ₪ 180', description: 'בסגנון ניו יורק עם בסיס פירורים.', image: { src: p(13), alt: 'עוגת גבינה' } },
          { id: 'b4', name: 'עוגת שוקולד', category: 'עוגות', price: '₪ 24', detail: 'שלמה ₪ 190', description: 'שוקולד מריר וגנאש, בלי קמח.', image: { src: p(12), alt: 'עוגת שוקולד' } },
          { id: 'b5', name: 'בראוניז', category: 'עוגות', price: '₪ 14', description: 'לחים במרכז, פריכים בשוליים.', image: { src: p(65), alt: 'בראוניז' } },
          { id: 'b6', name: 'עוגיות שוקולד צ׳יפס', category: 'עוגיות', price: '₪ 9', detail: '6 ב־₪ 48', description: 'חמאה חומה ומלח ים.', image: { src: p(39), alt: 'עוגיות' } },
          { id: 'b7', name: 'דונאט', category: 'עוגיות', price: '₪ 12', description: 'בציפוי שמשתנה כל יום.', image: { src: p(62), alt: 'דונאט' } },
          { id: 'b8', name: 'לחם מחמצת', category: 'לחמים', price: '₪ 28', description: 'קמח מלא, 36 שעות התפחה.', image: { src: p(11), alt: 'לחם מחמצת' } },
        ],
      },
      {
        id: 'misparim', type: 'stats',
        items: [
          { value: 5.5, decimals: 1, label: 'שעה שמתחילים לאפות' },
          { value: 36, label: 'שעות למחמצת' },
          { value: 4.9, decimals: 1, label: 'דירוג בגוגל' },
          { value: 800, suffix: '+', label: 'עוגות בשנה' },
        ],
      },
      {
        id: 'hazmana', type: 'process', nav: 'עוגה בהזמנה',
        eyebrow: 'עוגה לאירוע',
        title: 'ככה מזמינים עוגה',
        items: [
          { title: 'בוחרים', text: 'סוג, גודל וטעם — או שולחים תמונה של מה שחלמתם.', image: { src: p(12), alt: 'עוגה' } },
          { title: 'מתאמים', text: 'מאשרים איתנו בוואטסאפ את העיצוב, המחיר והתאריך.', image: { src: p(13), alt: 'עוגת גבינה' } },
          { title: 'אוספים', text: 'מוכנה בקופסה יפה, או במשלוח עד הבית בחיפה.', image: { src: p(64), alt: 'עוגה ארוזה' } },
        ],
      },
      {
        id: 'sipur', type: 'about', nav: 'הסיפור',
        eyebrow: 'מי אנחנו',
        title: 'מאפייה קטנה, הרבה חמאה',
        paragraphs: [
          'Dulce נולדה במטבח של סבתא אסתר, עם מחברת מתכונים בכתב יד. ב־2018 פתחנו את הדלת במסדה, ומאז הריח מגיע עד הכרמל.',
          'הכל נאפה אצלנו, כל בוקר, מחומרי גלם פשוטים: חמאה אמיתית, ביצי חופש וקמח מטחנה מקומית.',
        ],
        highlights: ['כשר חלבי', 'חמאה אמיתית בלבד', 'אפשרויות ללא גלוטן'],
        quote: 'מאפה טוב נמדד בפירורים שנשארים על השולחן.',
        signature: 'מאיה, הקונדיטורית',
        images: [
          { src: p(11), alt: 'לחם מחמצת' },
          { src: p(39), alt: 'עוגיות' },
        ],
      },
      {
        id: 'yitronot', type: 'features',
        eyebrow: 'למה Dulce',
        title: 'מתוק מכל הכיוונים',
        items: [
          { icon: 'sun', title: 'טרי כל בוקר', text: 'מתחילים לאפות ב־5:30, לפני כולם.' },
          { icon: 'heart', title: 'בעבודת יד', text: 'כל קרואסון מקופל ביד.' },
          { icon: 'gift', title: 'אריזה יפה', text: 'קופסאות מתנה ומגשי אירוח.' },
          { icon: 'leaf', title: 'גם ללא גלוטן', text: 'עוגות ועוגיות מיוחדות בהזמנה.' },
        ],
      },
      {
        id: 'mamlitsim', type: 'testimonials',
        eyebrow: 'ביקורות',
        title: 'מה אומרים עלינו',
        items: [
          { quote: 'הקרואסון הכי טוב שאכלתי מחוץ לפריז.', name: 'רותם ב.', detail: 'קרואסון חמאה', rating: 5 },
          { quote: 'העוגה ליום ההולדת של הבת שלי הייתה מושלמת וגם טעימה.', name: 'סיגל מ.', detail: 'עוגת יום הולדת', rating: 5 },
          { quote: 'כל שישי בבוקר מגיעים ללחם ולעוגיות. כבר מסורת.', name: 'עמית ד.', detail: 'לקוח קבוע', rating: 5 },
        ],
      },
      { id: 'bikorot', type: 'reviews', title: 'טעמתם אצלנו?', text: 'נשמח לשמוע — ביקורת קטנה עושה לנו את היום.', button: 'כתבו ביקורת' },
      {
        id: 'shealot', type: 'faq', nav: 'שאלות',
        eyebrow: 'שאלות נפוצות',
        title: 'לפני שמזמינים',
        items: [
          { q: 'כמה זמן מראש מזמינים עוגה?', a: 'לפחות 48 שעות. לעוגות מעוצבות — שבוע.' },
          { q: 'אתם כשרים?', a: 'כן, כשר חלבי בהשגחת הרבנות חיפה.' },
          { q: 'יש משלוחים?', a: 'בחיפה והקריות, בתוספת ₪ 25.' },
          { q: 'יש ללא גלוטן או טבעוני?', a: 'יש מבחר קטן כל יום, ועוגות מיוחדות בהזמנה.' },
        ],
      },
      { id: 'mikum', type: 'location', nav: 'איך מגיעים', eyebrow: 'המאפייה', title: 'בואו לקפה ומאפה', text: 'מסדה 34 בהדר, 3 דקות מהמטרונית. יש כמה שולחנות בחוץ.' },
      {
        id: 'kesher', type: 'contact', nav: 'הזמנות',
        eyebrow: 'הזמנה לאירוע',
        title: 'מתכננים חגיגה?',
        text: 'ספרו לנו מה אתם צריכים ונחזור עם הצעה בוואטסאפ.',
        button: 'שליחה בוואטסאפ',
        image: { src: p(13), alt: 'עוגה לאירוע' },
        questions: [
          { label: 'מה צריך:', options: ['עוגת יום הולדת', 'מגש מאפים', 'קינוחים לאירוע', 'אחר'] },
          { label: 'לכמה אנשים:', options: ['עד 10', '10–20', '20+'] },
        ],
      },
    ],
  } as unknown) as SiteContent,
};

import type { SiteContent, SiteRecord } from '../types';
import { u } from './photos';
import { photoId } from '../../data/seed/images';

const p = (n: number) => u(photoId(n));

/** Demo 6 · Plantilla "Pizzería": la página de CHISPA, combinada con su menú de pedidos /m/chispa.
 *  Escrita solo en hebreo: los demás idiomas los traduce la IA. */
export const chispa: SiteRecord = {
  id: 'site_chispa',
  slug: 'chispa',
  businessId: 'biz_chispa',
  content: ({
    template: 'pizza',
    brand: {
      name: 'CHISPA',
      tagline: 'פיצה, המבורגרים ומשלוחים',
      description: 'פיצריה שכונתית באלנבי: בצק שתופח 48 שעות, תנור אבן לוהט והמבורגרים סמאש. מזמינים בוואטסאפ ומקבלים חם עד הבית.',
      colors: { primary: '#E63A1F', secondary: '#FFC83D', background: '#FFF6E9', text: '#1C1410' },
    },
    contact: {
      phone: '+972 3-555-0137',
      whatsapp: '+972 54-555-0137',
      whatsappMessage: 'היי CHISPA, אפשר להזמין?',
      instagram: 'chispa.tlv',
      address: 'אלנבי 72, תל אביב',
      city: 'תל אביב',
      reviewsUrl: 'https://www.google.com/maps/search/?api=1&query=Allenby%2072%2C%20Tel%20Aviv',
      rating: 4.8,
      reviewCount: 1240,
    },
    hours: [
      { open: '11:00', close: '23:30' }, { open: '11:00', close: '23:30' }, { open: '11:00', close: '23:30' },
      { open: '11:00', close: '23:30' }, { open: '11:00', close: '01:00' }, { open: '10:00', close: '15:00' }, { open: '19:30', close: '01:00' },
    ],
    header: { showNav: true, showLanguages: true, cta: { label: 'להזמנה', action: 'catalog', visible: true } },
    footer: { showHours: true, text: 'משלוח חינם בהזמנה מעל ₪ 120 באזור המרכז.', links: [] },
    languages: { enabled: ['he', 'es', 'en', 'ru', 'fr', 'ar'], primary: 'he' },
    design: { font: 'bricolage', buttons: 'pill', radius: 'round' },
    catalog: { enabled: true, label: 'להזמנה אונליין', menuSlug: 'chispa' },
    seo: { title: 'CHISPA · פיצה והמבורגרים באלנבי, תל אביב', description: 'פיצה מתנור אבן, המבורגרים סמאש ומשלוחים עד הבית. מזמינים בוואטסאפ.' },
    sections: [
      {
        id: 'bait', type: 'hero',
        eyebrow: 'פיצה · המבורגרים · משלוחים',
        title: 'פיצה חמה עד הדלת',
        subtitle: 'בצק שתופח 48 שעות, עגבניות שמבשלים כל בוקר ותנור אבן לוהט. בוחרים בתפריט, שולחים בוואטסאפ — ותוך חצי שעה זה אצלכם.',
        images: [
          { src: p(36), alt: 'פיצה פפרוני' },
          { src: p(28), alt: 'מרגריטה' },
          { src: p(18), alt: 'סמאש כפול' },
        ],
        badges: ['תנור אבן', 'עד 30 דק׳', 'בצק 48 שעות'],
        words: ['בצק שתופח 48 שעות', 'משלוח עד 30 דקות', 'מבצע צהריים ₪ 49', 'פתוח עד 1 בלילה'],
        primary: { label: 'להזמנה', action: 'catalog' },
        secondary: { label: 'לתפריט', action: 'section', target: 'tafrit' },
      },
      {
        id: 'misparim', type: 'stats',
        items: [
          { value: 48, label: 'שעות התפחה לבצק' },
          { value: 30, suffix: ' דק׳', label: 'זמן משלוח ממוצע' },
          { value: 4.8, decimals: 1, label: 'דירוג בגוגל' },
          { value: 12, suffix: ' אלף', label: 'הזמנות בשנה' },
        ],
      },
      {
        id: 'tafrit', type: 'services', nav: 'תפריט',
        eyebrow: 'הכי מוזמנים',
        title: 'מה מזמינים היום?',
        intro: 'התפריט המלא, עם תוספות ומידות, מחכה בהזמנה אונליין.',
        cta: 'להזמנה',
        items: [
          { id: 'f1', name: 'פיצה פפרוני', category: 'פיצות', price: '₪ 52', detail: 'אישית · משפחתית', tags: ['הכי נמכרת'], description: 'רוטב עגבניות, מוצרלה ופפרוני חריף.', image: { src: p(36), alt: 'פיצה פפרוני' } },
          { id: 'f2', name: 'מרגריטה', category: 'פיצות', price: '₪ 44', description: 'עגבניות, מוצרלה טרייה, בזיליקום ושמן זית.', image: { src: p(28), alt: 'מרגריטה' } },
          { id: 'f3', name: 'נפוליטנה', category: 'פיצות', price: '₪ 49', tags: ['מומלץ'], description: 'דקה בסגנון נאפולי עם שוליים תפוחים.', image: { src: p(43), alt: 'נפוליטנה' } },
          { id: 'f4', name: 'סמאש כפול', category: 'המבורגרים', price: '₪ 58', description: 'שתי קציצות סמאש, צ׳דר, חמוצים ורוטב הבית.', image: { src: p(18), alt: 'סמאש כפול' } },
          { id: 'f5', name: 'ספייסי', category: 'המבורגרים', price: '₪ 56', tags: ['חריף'], description: 'חלפיניו, מיונז צ׳יפוטלה ובצל פריך.', image: { src: p(17), alt: 'המבורגר חריף' } },
          { id: 'f6', name: 'צ׳יפס', category: 'תוספות', price: '₪ 18', description: 'צ׳יפס פריך עם מלח ים.', image: { src: p(23), alt: 'צ׳יפס' } },
        ],
      },
      {
        id: 'eich', type: 'process', nav: 'איך מזמינים',
        eyebrow: 'פשוט וזריז',
        title: 'שלושה צעדים לפיצה',
        items: [
          { title: 'בוחרים', text: 'נכנסים להזמנה אונליין ובוחרים פיצות, מידות ותוספות.' },
          { title: 'שולחים בוואטסאפ', text: 'ההזמנה נשלחת אלינו מסודרת — עם שם, כתובת והערות.' },
          { title: 'מגיע חם', text: 'יוצא מהתנור ישר לשליח. איסוף עצמי? מוכן תוך 15 דקות.' },
        ],
      },
      {
        id: 'sipur', type: 'about', nav: 'הסיפור',
        eyebrow: 'מי אנחנו',
        title: 'פיצריה שכונתית עם תנור גדול',
        paragraphs: [
          'פתחנו את CHISPA ב־2019 עם תנור אבן אחד ומתכון בצק שעבדנו עליו חודשים. היום אנחנו מוציאים מאות פיצות בערב — ועדיין כל אחת נמתחת ביד.',
          'הרוטב מתבשל כל בוקר, הגבינה מגיעה ממחלבה קטנה בגליל, והקציצות נטחנות אצלנו במקום.',
        ],
        highlights: ['בצק שתופח 48 שעות', 'רוטב טרי כל בוקר', 'אפשרויות טבעוניות'],
        quote: 'פיצה טובה מתחילה בסבלנות.',
        signature: 'אורי, השף',
        images: [
          { src: p(44), alt: 'פיצה ירקות' },
          { src: p(37), alt: 'משולש פיצה' },
        ],
      },
      {
        id: 'yitronot', type: 'features',
        eyebrow: 'למה כאן',
        title: 'עושים את זה כמו שצריך',
        items: [
          { icon: 'flame', title: 'תנור אבן', text: '400 מעלות: שוליים תפוחים ותחתית פריכה.' },
          { icon: 'bolt', title: 'משלוח זריז', text: 'עד 30 דקות ברדיוס של 4 ק״מ.' },
          { icon: 'leaf', title: 'גם טבעוני', text: 'גבינה טבעונית ובצק ללא ביצים.' },
          { icon: 'heart', title: 'מבצעים קבועים', text: 'צהריים, משפחות וימי הולדת.' },
        ],
      },
      {
        id: 'mivtzaim', type: 'pricing', nav: 'מבצעים',
        eyebrow: 'ארוחות משתלמות',
        title: 'מבצעים',
        plans: [
          { name: 'ארוחה אישית', price: '₪ 49', period: 'עד 16:00', features: ['פיצה אישית', 'שתייה קלה', 'רוטב לבחירה'] },
          { name: 'ארוחה זוגית', price: '₪ 119', period: 'כל היום', highlight: true, badge: 'הכי משתלם', features: ['פיצה משפחתית', '2 שתייה', 'צ׳יפס גדול'] },
          { name: 'משפחתית', price: '₪ 189', period: 'כל היום', features: ['2 פיצות משפחתיות', 'בקבוק 1.5 ליטר', 'קינוח לבחירה'] },
        ],
        note: 'אפשר להחליף פיצה בהמבורגר בתוספת ₪ 10.',
      },
      {
        id: 'tmunot', type: 'gallery',
        eyebrow: 'ישר מהתנור',
        title: 'בתיאבון',
        items: [
          { src: p(36), alt: 'פפרוני', caption: 'פפרוני' },
          { src: p(28), alt: 'מרגריטה', caption: 'מרגריטה' },
          { src: p(43), alt: 'נפוליטנה', caption: 'נפוליטנה' },
          { src: p(18), alt: 'סמאש', caption: 'סמאש' },
          { src: p(23), alt: 'צ׳יפס', caption: 'צ׳יפס' },
          { src: p(44), alt: 'ירקות', caption: 'ירקות' },
          { src: p(25), alt: 'מילקשייק', caption: 'שייק' },
          { src: p(37), alt: 'משולש', caption: 'משולש' },
        ],
      },
      {
        id: 'mamlitsim', type: 'testimonials',
        eyebrow: 'ביקורות',
        title: 'מה אומרים עלינו',
        items: [
          { quote: 'הפיצה הכי טובה בתל אביב, והגיעה חמה ממש.', name: 'נועה ל.', detail: 'פפרוני', rating: 5 },
          { quote: 'הסמאש הכפול שווה כל שקל.', name: 'איתי ג.', detail: 'סמאש כפול', rating: 5 },
          { quote: 'מזמינים כל שישי בערב, אף פעם לא אכזבו.', name: 'משפחת כהן', detail: 'משפחתית', rating: 5 },
        ],
      },
      { id: 'bikorot', type: 'reviews', title: 'אכלתם אצלנו?', text: 'ספרו לכולם איך היה — זה עוזר לנו מאוד.', button: 'כתבו ביקורת' },
      {
        id: 'shealot', type: 'faq', nav: 'שאלות',
        eyebrow: 'שאלות נפוצות',
        title: 'לפני שמזמינים',
        items: [
          { q: 'לאן אתם מגיעים?', a: 'עד 4 ק״מ מאלנבי 72. מעבר לזה — איסוף עצמי.' },
          { q: 'יש כשר?', a: 'המטבח חלבי ואינו בהשגחה. אין בשר באותן פיצות.' },
          { q: 'אפשר לשלם במזומן?', a: 'כן, וגם באשראי או בביט לשליח.' },
          { q: 'יש ללא גלוטן?', a: 'יש בצק ללא גלוטן אישי, נאפה באותו תנור.' },
        ],
      },
      { id: 'mikum', type: 'location', nav: 'איך מגיעים', eyebrow: 'הפיצריה', title: 'בואו לאכול חם', text: 'אלנבי 72, פינת נחלת בנימין. 8 מקומות ישיבה ודלפק איסוף.' },
      {
        id: 'kesher', type: 'contact', nav: 'צרו קשר',
        eyebrow: 'אירוע? הזמנה גדולה?',
        title: 'מזמינים לחבר׳ה',
        text: 'ספרו לנו מה צריך ונחזור עם הצעה בוואטסאפ.',
        button: 'שליחה בוואטסאפ',
        questions: [
          { label: 'סוג:', options: ['יום הולדת', 'משרד', 'מסיבה', 'אחר'] },
          { label: 'כמה אנשים:', options: ['עד 10', '10–25', '25+'] },
        ],
      },
    ],
  } as unknown) as SiteContent,
};

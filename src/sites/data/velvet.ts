import type { SiteContent, SiteRecord } from '../types';
import { u } from './photos';

/** Demo 5 · Plantilla "Turnos": estudio de belleza con pedido de turno por WhatsApp.
 *  Escrita solo en hebreo: los demás idiomas los traduce la IA. */
export const velvet: SiteRecord = {
  id: 'site_velvet',
  slug: 'velvet',
  businessId: 'biz_velvet',
  content: ({
    template: 'service',
    brand: {
      name: 'VELVET',
      tagline: 'סטודיו ליופי',
      description: 'סטודיו בוטיק לציפורניים, גבות, ריסים וטיפולי פנים ברמת גן. בוחרים תור באתר ומקבלים אישור בוואטסאפ.',
      colors: { primary: '#E7A6B5', secondary: '#6E3B4A', background: '#120E10', text: '#F5EEF0' },
    },
    contact: {
      phone: '+972 3-555-0129',
      whatsapp: '+972 50-555-0129',
      whatsappMessage: 'היי VELVET,',
      instagram: 'velvet.studio',
      address: 'ביאליק 22, רמת גן',
      city: 'רמת גן',
      reviewsUrl: 'https://www.google.com/maps/search/?api=1&query=Bialik%2022%2C%20Ramat%20Gan',
      rating: 4.9,
      reviewCount: 438,
    },
    hours: [
      { open: '09:00', close: '19:00' }, { open: '09:00', close: '20:00' }, { open: '09:00', close: '20:00' },
      { open: '09:00', close: '20:00' }, { open: '09:00', close: '21:00' }, { open: '08:30', close: '14:00' }, null,
    ],
    header: { showNav: true, showLanguages: true, cta: { label: 'קביעת תור', action: 'section', target: 'tor', visible: true } },
    footer: { showHours: true, text: 'ביטול או שינוי תור — עד 24 שעות לפני.', links: [] },
    languages: { enabled: ['he', 'es', 'en', 'ru', 'fr', 'ar'], primary: 'he' },
    design: { font: 'oswald', buttons: 'square', radius: 'square' },
    catalog: { enabled: true, label: 'למחירון המלא', menuSlug: 'velvet' },
    seo: { title: 'VELVET · סטודיו ליופי ברמת גן', description: 'ציפורניים, גבות, ריסים וטיפולי פנים. קביעת תור אונליין ואישור בוואטסאפ.' },
    sections: [
      {
        id: 'bait', type: 'hero',
        eyebrow: 'רמת גן · ציפורניים · גבות · פנים',
        title: 'יופי בלי לחכות',
        subtitle: 'בוחרים טיפול, יום ושעה — ומקבלים אישור בוואטסאפ תוך כמה דקות.',
        images: [
          { src: u('1600948836101-f9ffda59d250'), alt: 'הסטודיו' },
          { src: u('1616394584738-fc6e612e71b9'), alt: 'טיפול פנים' },
          { src: u('1519415510236-718bdfcd89c8'), alt: 'פדיקור ספא' },
        ],
        primary: { label: 'לקביעת תור', action: 'section', target: 'tor' },
        secondary: { label: 'למחירון', action: 'section', target: 'tipulim' },
      },
      {
        id: 'tipulim', type: 'services', nav: 'טיפולים',
        eyebrow: 'מחירון',
        title: 'הטיפולים שלנו',
        intro: 'כל הטיפולים עם חומרים מקצועיים וסטריליזציה מלאה של הכלים.',
        cta: 'לקביעת תור',
        items: [
          { id: 's1', name: 'לק ג׳ל', category: 'ציפורניים', detail: '60 דק׳', price: '₪ 140', description: 'הסרה, עיצוב ומריחת ג׳ל בצבע לבחירה.' },
          { id: 's2', name: 'בניית ציפורניים', category: 'ציפורניים', detail: '90 דק׳', price: '₪ 220', description: 'בנייה בג׳ל עם צורה ואורך לבחירה.' },
          { id: 's3', name: 'פדיקור ספא', category: 'ציפורניים', detail: '60 דק׳', price: '₪ 160', description: 'אמבט, פילינג, טיפוח עור ולק לבחירה.', image: { src: u('1519415510236-718bdfcd89c8'), alt: 'פדיקור ספא' } },
          { id: 's4', name: 'עיצוב גבות', category: 'גבות וריסים', detail: '30 דק׳', price: '₪ 80', description: 'מדידה, עיצוב בשעווה או חוט והשלמה בעיפרון.' },
          { id: 's5', name: 'הרמת ריסים', category: 'גבות וריסים', detail: '45 דק׳', price: '₪ 180', description: 'ריסים מורמים וצבועים לשישה שבועות.' },
          { id: 's6', name: 'טיפול פנים קלאסי', category: 'פנים', detail: '75 דק׳', price: '₪ 320', description: 'ניקוי עמוק, פילינג, מסכה ועיסוי פנים מרגיע.', image: { src: u('1616394584738-fc6e612e71b9'), alt: 'טיפול פנים' } },
          { id: 's7', name: 'איפור ערב', category: 'איפור', detail: '60 דק׳', price: '₪ 350', description: 'איפור מקצועי לאירוע, כולל ריסים.', image: { src: u('1522335789203-aabd1fc54bc9'), alt: 'פלטת איפור' } },
        ],
      },
      {
        id: 'misparim', type: 'stats',
        items: [
          { value: 9, label: 'שנים בעסק' },
          { value: 4.9, decimals: 1, label: 'דירוג בגוגל' },
          { value: 15, suffix: ' אלף', label: 'לקוחות מרוצות' },
          { value: 6, label: 'מטפלות מוסמכות' },
        ],
      },
      {
        id: 'tzevet', type: 'team', nav: 'הצוות',
        eyebrow: 'הצוות',
        title: 'הידיים שמאחורי VELVET',
        items: [
          { name: 'שירן לוי', role: 'ציפורניים ובנייה', bio: 'עשר שנות ניסיון, מומחית לבנייה טבעית ולעיצובים עדינים.', image: { src: u('1573496359142-b8d87734a5a2'), alt: 'שירן לוי' } },
          { name: 'מאיה כהן', role: 'גבות וריסים', bio: 'יודעת למצוא את צורת הגבה שמתאימה בדיוק לפנים שלך.', image: { src: u('1531123897727-8f129e1688ce'), alt: 'מאיה כהן' } },
          { name: 'נועה פרץ', role: 'טיפולי פנים', bio: 'קוסמטיקאית מוסמכת, מתמחה בעור רגיש ובטיפולי לחות.', image: { src: u('1508214751196-bcfd4ca60f91'), alt: 'נועה פרץ' } },
        ],
      },
      {
        id: 'avodot', type: 'gallery', nav: 'עבודות',
        eyebrow: 'מהסטודיו',
        title: 'קצת מהעבודות',
        items: [
          { src: u('1600948836101-f9ffda59d250'), alt: 'הסטודיו', caption: 'הסטודיו' },
          { src: u('1616394584738-fc6e612e71b9'), alt: 'טיפול פנים', caption: 'טיפול פנים' },
          { src: u('1522335789203-aabd1fc54bc9'), alt: 'פלטת איפור', caption: 'איפור' },
          { src: u('1519415510236-718bdfcd89c8'), alt: 'פדיקור ספא', caption: 'פדיקור' },
          { src: u('1596462502278-27bfdc403348'), alt: 'מברשות איפור', caption: 'מברשות' },
          { src: u('1540555700478-4be289fbecef'), alt: 'סרום ופרחים', caption: 'טיפוח' },
          { src: u('1515377905703-c4788e51af15'), alt: 'שמנים', caption: 'שמנים טבעיים' },
        ],
      },
      {
        id: 'eich', type: 'process',
        eyebrow: 'איך זה עובד',
        title: 'תור בשלושה צעדים',
        items: [
          { title: 'בוחרים טיפול', text: 'מהמחירון, או ישר בטופס קביעת התור.' },
          { title: 'בוחרים יום ושעה', text: 'מוצגות רק שעות שבהן הסטודיו פתוח.' },
          { title: 'מקבלים אישור', text: 'שולחים בוואטסאפ ומאשרות לכם תוך כמה דקות.' },
        ],
      },
      {
        id: 'mamlitsot', type: 'testimonials',
        eyebrow: 'ביקורות',
        title: 'מה אומרות עלינו',
        items: [
          { quote: 'הלק מחזיק לי כמעט חודש. שירן אלופה!', name: 'ליאת ג.', detail: 'לק ג׳ל', rating: 5 },
          { quote: 'קבעתי תור מהטלפון בדקה, וקיבלתי אישור מיד.', name: 'דנה מ.', detail: 'עיצוב גבות', rating: 5 },
          { quote: 'הטיפול פנים הכי מפנק שעשיתי. יצאתי זוהרת.', name: 'אורית ש.', detail: 'טיפול פנים', rating: 5 },
          { quote: 'מקום נקי, אווירה נעימה ויחס אישי. רק לשם.', name: 'קרן ל.', detail: 'פדיקור ספא', rating: 5 },
        ],
      },
      {
        id: 'kartisiyot', type: 'pricing', nav: 'כרטיסיות',
        eyebrow: 'משתלם יותר',
        title: 'כרטיסיות ומנוי',
        plans: [
          { name: 'כרטיסיית לק ג׳ל', price: '₪ 650', period: '/ 5 טיפולים', description: 'חוסכות ₪ 50 ומבטיחות תור קבוע.', features: ['5 טיפולי לק ג׳ל', 'תוקף 6 חודשים', 'עדיפות בתורים'] },
          { name: 'מנוי VELVET', price: '₪ 299', period: '/ לחודש', description: 'כל מה שצריך כדי להיראות טוב כל החודש.', features: ['לק ג׳ל + עיצוב גבות כל חודש', '15% הנחה על שאר הטיפולים', 'מתנה ביום ההולדת'], highlight: true, badge: 'הכי משתלם' },
        ],
        note: 'המחירים כוללים מע״מ.',
      },
      { id: 'bikorot', type: 'reviews', title: 'היית אצלנו?', text: 'נשמח אם תכתבי ביקורת בגוגל — זה עוזר לנו מאוד.', button: 'לכתיבת ביקורת' },
      {
        id: 'shealot', type: 'faq', nav: 'שאלות',
        eyebrow: 'שאלות נפוצות',
        title: 'לפני שמגיעים',
        items: [
          { q: 'התור נקבע מיד?', a: 'הטופס שולח בקשה בוואטסאפ, ואנחנו מאשרות את השעה — בדרך כלל תוך כמה דקות בשעות הפעילות.' },
          { q: 'אפשר לבטל או לשנות?', a: 'כן, עד 24 שעות לפני התור, בהודעה בוואטסאפ.' },
          { q: 'יש חנייה?', a: 'חניון ציבורי במרחק 2 דקות הליכה, וחנייה בכחול־לבן ברחוב.' },
          { q: 'אפשר לשלם בכרטיס?', a: 'כן, באשראי, בביט או במזומן.' },
        ],
      },
      { id: 'mikum', type: 'location', nav: 'איך מגיעים', eyebrow: 'הסטודיו', title: 'מחכות לך בביאליק', text: 'קומה 1, עם מעלית. חניון ציבורי במרחק 2 דקות הליכה.' },
      {
        id: 'tor', type: 'contact', nav: 'קביעת תור',
        eyebrow: 'קביעת תור',
        title: 'בוחרים ומקבלים אישור',
        text: 'בחרי טיפול, יום ושעה. נשלח לך אישור בוואטסאפ — בדרך כלל תוך כמה דקות.',
        button: 'שליחת בקשה לתור',
        image: { src: u('1600948836101-f9ffda59d250'), alt: 'הסטודיו' },
        questions: [{ label: 'ביקור ראשון?', options: ['כן', 'לא'] }],
      },
    ],
  } as unknown) as SiteContent,
};

import { LOCALES } from '@/domain/types';
import type { SeedBusiness } from './index';
import { cat1, demoActions, imgs, prod1, withOrder } from './build';
import { unsplash } from './images';

const im = (...n: number[]) => imgs('sole', ...n);

/** Demo de la estructura "Tienda": local de zapatillas, bolsos y ropa. Escrito en hebreo (el resto lo traduce la IA). */
export const sole: SeedBusiness = {
  demoOwnerEmail: 'sole@demo.menu',
  business: { id: 'biz_sole', slug: 'sole', domains: [], sourceLocale: 'he', defaultLocale: 'he', enabledLocales: [...LOCALES] },
  menu: {
    branding: {
      name: 'SOLE',
      logo: { id: 'sole_logo', url: '/demo/sole-logo.svg' },
      cover: { id: 'sole_cover', url: unsplash(100, 1800) },
      paletteId: 'mar', primaryColor: '#2E5BFF', secondaryColor: '#111318', mode: 'light', typeStyle: 'modern', layout: 'store',
      pair: { template: 'showcase', bg: '#F6F7FB', ink: '#111318', font: 'jakarta' },
    },
    languages: { enabled: [...LOCALES], primary: 'he' },
    info: {
      tagline: 'סניקרס, תיקים וביגוד רחוב — מקוריים בלבד',
      announcement: 'משלוח חינם בקנייה מעל ₪ 299 · החלפה עד 14 יום',
      address: 'דיזנגוף 180, תל אביב',
      mapsUrl: 'https://maps.google.com/?q=Dizengoff+180+Tel+Aviv',
      phone: '+972 3-555-0142', whatsapp: '+972 52-555-0142', instagram: 'sole.tlv',
      reviewsUrl: 'https://www.google.com/maps/search/?api=1&query=Dizengoff%20180%2C%20Tel%20Aviv',
      hours: [
        { open: '10:00', close: '21:00' }, { open: '10:00', close: '21:00' }, { open: '10:00', close: '21:00' },
        { open: '10:00', close: '21:00' }, { open: '10:00', close: '22:00' }, { open: '09:30', close: '15:00' }, null,
      ],
    },
    actions: demoActions({ order: { allProducts: true }, availability: { allProducts: true } }),
    categories: [
      cat1('s_sneakers', 'סניקרס', 0),
      cat1('s_bags', 'תיקים', 1),
      cat1('s_wear', 'ביגוד', 2),
    ],
    products: withOrder([
      prod1('s_red', 's_sneakers', 489, im(101, 102), ['ראנר אדום', 'נעל ריצה קלה עם סוליית קצף רכה ועליונית רשת נושמת. מושלמת לכל היום.'], {
        featured: true, tags: ['popular'], compareAtAgorot: 589_00,
        opts: [{ id: 'r40', price: 489, label: 'מידה 40' }, { id: 'r41', price: 489, label: 'מידה 41' }, { id: 'r42', price: 489, label: 'מידה 42' }, { id: 'r43', price: 489, label: 'מידה 43' }, { id: 'r44', price: 489, label: 'מידה 44' }],
      }),
      prod1('s_classic', 's_sneakers', 429, im(102, 104), ['קלאסיק אפור', 'סניקרס יומיומי בגוון אפור, עור וזמש, עם סוליה עמידה.'], {
        featured: true,
        opts: [{ id: 'c39', price: 429, label: 'מידה 39' }, { id: 'c40', price: 429, label: 'מידה 40' }, { id: 'c41', price: 429, label: 'מידה 41' }, { id: 'c42', price: 429, label: 'מידה 42' }],
      }),
      prod1('s_white', 's_sneakers', 549, im(103, 101), ['לבן־כחול רטרו', 'עיצוב רטרו משנות ה־80 בעור לבן עם פרטים בכחול.'], {
        tags: ['new'],
        opts: [{ id: 'w40', price: 549, label: 'מידה 40' }, { id: 'w41', price: 549, label: 'מידה 41' }, { id: 'w42', price: 549, label: 'מידה 42' }],
      }),
      prod1('s_street', 's_sneakers', 399, im(104, 103), ['סטריט לואו', 'נעל נמוכה וקלה לסטייל עירוני, נוחה מהיום הראשון.'], { soldOut: true }),
      prod1('s_tote', 's_bags', 259, im(105, 106), ['תיק צד בז׳', 'תיק עור בגוון בז׳ עם רצועה מתכווננת ותא פנימי עם רוכסן.'], {
        featured: true, tags: ['limited'],
        opts: [{ id: 'tb', price: 259, label: 'בז׳' }, { id: 'tk', price: 259, label: 'שחור' }],
      }),
      prod1('s_leather', 's_bags', 349, im(106, 105), ['תיק עור חום', 'עור אמיתי שמתיישן יפה עם הזמן. מקום ללפטופ 13״.'], {}),
      prod1('s_mini', 's_bags', 189, im(107, 108), ['מיני באג', 'תיק קטן לערב, מתאים לטלפון, ארנק ומפתחות.'], { compareAtAgorot: 239_00 }),
      prod1('s_tee', 's_wear', 99, im(100, 99), ['טישרט בייסיק', 'כותנה 100% במשקל כבד, גזרה רחבה ונוחה.'], {
        tags: ['popular'],
        opts: [{ id: 'ts', price: 99, label: 'S' }, { id: 'tm', price: 99, label: 'M' }, { id: 'tl', price: 99, label: 'L' }, { id: 'txl', price: 109, label: 'XL' }],
      }),
      prod1('s_dress', 's_wear', 279, im(98, 99), ['שמלת קיץ', 'בד קליל ונושם, מושלמת לימים החמים.'], {
        opts: [{ id: 'ds', price: 279, label: 'S' }, { id: 'dm', price: 279, label: 'M' }, { id: 'dl', price: 279, label: 'L' }],
      }),
      prod1('s_look', 's_wear', 349, im(99, 98), ['סט עונה חדשה', 'חולצה ומכנסיים תואמים מהקולקציה החדשה.'], { tags: ['new'] }),
    ]),
  },
};

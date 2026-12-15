import { LOCALES } from '@/domain/types';
import type { SeedBusiness } from './index';
import { cat1, demoActions, imgs, prod1, withOrder } from './build';
import { unsplash } from './images';

const im = (...n: number[]) => imgs('dulce', ...n);

/** Menú gemelo de la página Dulce (plantilla Pastelería): vitrina y encargos por WhatsApp. Escrito en hebreo. */
export const dulce: SeedBusiness = {
  demoOwnerEmail: 'dulce@demo.rosenstudio',
  business: { id: 'biz_dulce', slug: 'dulce', domains: [], sourceLocale: 'he', defaultLocale: 'he', enabledLocales: [...LOCALES] },
  menu: {
    branding: {
      name: 'Dulce',
      logo: null,
      cover: { id: 'dulce_cover', url: unsplash(10, 1400) },
      paletteId: 'custom', primaryColor: '#D9738B', secondaryColor: '#6B3F2A', mode: 'light', typeStyle: 'classic', layout: 'bakery',
      pair: { template: 'bakery', bg: '#FFF7F1', ink: '#3A2418' },
    },
    languages: { enabled: [...LOCALES], primary: 'he' },
    info: {
      tagline: 'מאפייה וקונדיטוריה בחיפה · נאפה כל בוקר',
      announcement: 'עוגות בהזמנה: לפחות 48 שעות מראש',
      address: 'מסדה 34, חיפה',
      mapsUrl: 'https://maps.google.com/?q=Masada+34+Haifa',
      phone: '+972 4-555-0115', whatsapp: '+972 52-555-0115', instagram: 'dulce.haifa',
      reviewsUrl: 'https://www.google.com/maps/search/?api=1&query=Masada%2034%2C%20Haifa',
      hours: [
        { open: '07:00', close: '19:00' }, { open: '07:00', close: '19:00' }, { open: '07:00', close: '19:00' },
        { open: '07:00', close: '19:00' }, { open: '07:00', close: '19:00' }, { open: '06:30', close: '14:30' }, null,
      ],
    },
    actions: demoActions({}),
    categories: [
      cat1('d_morning', 'מאפי בוקר', 0),
      cat1('d_cakes', 'עוגות', 1),
      cat1('d_cookies', 'עוגיות וקטנים', 2),
      cat1('d_bread', 'לחמים', 3),
      cat1('d_trays', 'מגשי אירוח', 4),
    ],
    products: withOrder([
      prod1('d_croissant', 'd_morning', 14, im(10), ['קרואסון חמאה', 'שלושה ימים של קיפולים, חמאה צרפתית.'], { featured: true, tags: ['popular'] }),
      prod1('d_almond', 'd_morning', 17, im(10), ['קרואסון שקדים', 'במילוי קרם שקדים ופרוסות שקד קלויות.'], {}),
      prod1('d_pancakes', 'd_morning', 32, im(30, 49), ['פנקייק ופירות', 'ערימה רכה עם פירות יער ומייפל.'], {}),
      prod1('d_cheese', 'd_cakes', 26, im(13, 64), ['עוגת גבינה', 'בסגנון ניו יורק עם בסיס פירורים.'], {
        featured: true,
        opts: [{ id: 'cs1', price: 26, label: 'פרוסה' }, { id: 'cs2', price: 180, label: 'עוגה שלמה' }],
      }),
      prod1('d_choco', 'd_cakes', 24, im(12, 65), ['עוגת שוקולד', 'שוקולד מריר וגנאש, בלי קמח.'], {
        featured: true, tags: ['glutenFree'],
        opts: [{ id: 'ch1', price: 24, label: 'פרוסה' }, { id: 'ch2', price: 190, label: 'עוגה שלמה' }],
      }),
      prod1('d_birthday', 'd_cakes', 260, [], ['עוגת יום הולדת', 'בעיצוב אישי, לפחות 48 שעות מראש. מחיר לעוגה של 12 מנות.'], { tags: ['handmade'] }),
      prod1('d_brownie', 'd_cookies', 14, im(65, 69), ['בראוניז', 'לחים במרכז, פריכים בשוליים.'], { featured: true }),
      prod1('d_cookies', 'd_cookies', 9, im(39, 38), ['עוגיית שוקולד צ׳יפס', 'חמאה חומה ומלח ים.'], {
        opts: [{ id: 'ck1', price: 9, label: 'אחת' }, { id: 'ck6', price: 48, label: 'שש' }],
      }),
      prod1('d_donut', 'd_cookies', 12, im(62, 53), ['דונאט', 'בציפוי שמשתנה כל יום.'], { tags: ['new'] }),
      prod1('d_sour', 'd_bread', 28, im(11), ['לחם מחמצת', 'קמח מלא, 36 שעות התפחה.'], {}),
      prod1('d_challah', 'd_bread', 22, [], ['חלה מתוקה', 'רק בימי שישי, קלועה ביד.'], {}),
      prod1('d_tray', 'd_trays', 220, im(10, 39), ['מגש מאפי בוקר', '20 מיני מאפים: קרואסונים, דניש ועוגיות.'], {}),
      prod1('d_sweet', 'd_trays', 280, im(64, 65), ['מגש קינוחים', '24 קינוחים אישיים לאירוע.'], { soldOut: true }),
    ]),
  },
};

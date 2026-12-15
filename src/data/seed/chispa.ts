import { LOCALES } from '@/domain/types';
import type { SeedBusiness } from './index';
import { cat1, demoActions, imgs, prod1, withOrder } from './build';
import { unsplash } from './images';

const im = (...n: number[]) => imgs('chispa', ...n);

/** Menú gemelo de la página Chispa (plantilla Pizzería): pedido por WhatsApp con carrito. Escrito en hebreo (el resto lo traduce la IA). */
export const chispa: SeedBusiness = {
  demoOwnerEmail: 'chispa@demo.menu',
  business: { id: 'biz_chispa', slug: 'chispa', domains: [], sourceLocale: 'he', defaultLocale: 'he', enabledLocales: [...LOCALES] },
  menu: {
    branding: {
      name: 'CHISPA',
      logo: { id: 'chispa_logo', url: '/demo/chispa-logo.svg' },
      cover: { id: 'chispa_cover', url: unsplash(36, 1800) },
      paletteId: 'brasa', primaryColor: '#E63A1F', secondaryColor: '#FFC83D', mode: 'light', typeStyle: 'bold', layout: 'pizza',
      pair: { template: 'pizza', bg: '#FFF6E9', ink: '#1C1410' },
    },
    languages: { enabled: [...LOCALES], primary: 'he' },
    info: {
      tagline: 'פיצה מהתנור, המבורגרים וצ׳יפס — עד הבית',
      announcement: 'מבצע צהריים: פיצה אישית + שתייה ב־₪ 49 · עד 16:00',
      address: 'אלנבי 72, תל אביב',
      mapsUrl: 'https://maps.google.com/?q=Allenby+72+Tel+Aviv',
      phone: '+972 3-555-0137', whatsapp: '+972 54-555-0137', instagram: 'chispa.tlv',
      reviewsUrl: 'https://www.google.com/maps/search/?api=1&query=Allenby%2072%2C%20Tel%20Aviv',
      hours: [
        { open: '11:00', close: '23:30' }, { open: '11:00', close: '23:30' }, { open: '11:00', close: '23:30' },
        { open: '11:00', close: '23:30' }, { open: '11:00', close: '01:00' }, { open: '10:00', close: '15:00' }, { open: '19:30', close: '01:00' },
      ],
    },
    // El pedido se arma con el carrito; no hacen falta botones de acción.
    actions: demoActions({}),
    categories: [
      cat1('x_pizza', 'פיצות', 0),
      cat1('x_burgers', 'המבורגרים', 1),
      cat1('x_sides', 'תוספות', 2),
      cat1('x_drinks', 'שתייה', 3),
      cat1('x_sweet', 'קינוחים', 4),
    ],
    products: withOrder([
      prod1('x_pepperoni', 'x_pizza', 52, im(36, 44), ['פיצה פפרוני', 'רוטב עגבניות, מוצרלה ופפרוני חריף על בצק שהתפיח 48 שעות.'], {
        featured: true, tags: ['popular'],
        opts: [{ id: 'pp_s', price: 52, label: 'אישית' }, { id: 'pp_m', price: 74, label: 'בינונית' }, { id: 'pp_l', price: 92, label: 'משפחתית' }],
      }),
      prod1('x_margherita', 'x_pizza', 44, im(28, 43), ['מרגריטה', 'עגבניות, מוצרלה טרייה, בזיליקום ושמן זית.'], {
        featured: true, tags: ['vegetarian'],
        opts: [{ id: 'mg_s', price: 44, label: 'אישית' }, { id: 'mg_m', price: 64, label: 'בינונית' }, { id: 'mg_l', price: 82, label: 'משפחתית' }],
      }),
      prod1('x_napoli', 'x_pizza', 49, im(43, 28), ['נפוליטנה', 'פיצה דקה בסגנון נאפולי עם שוליים תפוחים ומוצרלה די בופאלה.'], {
        tags: ['recommended'],
        opts: [{ id: 'np_s', price: 49, label: 'אישית' }, { id: 'np_l', price: 88, label: 'משפחתית' }],
      }),
      prod1('x_veggie', 'x_pizza', 48, im(44, 37), ['ירקות מהשוק', 'פלפלים קלויים, בצל סגול, זיתים, פטריות ותירס.'], {
        tags: ['vegetarian'],
        opts: [{ id: 'vg_s', price: 48, label: 'אישית' }, { id: 'vg_l', price: 86, label: 'משפחתית' }],
      }),
      prod1('x_slice', 'x_pizza', 16, im(37, 36), ['משולש פיצה', 'משולש חם מהתנור, תוספת אחת לבחירה בקופה.'], {}),
      prod1('x_smash', 'x_burgers', 58, im(18, 19), ['סמאש כפול', 'שתי קציצות סמאש, צ׳דר, חמוצים ורוטב הבית בלחמניית בריוש.'], {
        featured: true, tags: ['popular'], compareAtAgorot: 66_00,
      }),
      prod1('x_spicy', 'x_burgers', 56, im(17, 16), ['ספייסי', 'חלפיניו, מיונז צ׳יפוטלה ובצל פריך.'], { tags: ['spicy'] }),
      prod1('x_chicken', 'x_burgers', 52, im(21, 72), ['קריספי צ׳יקן', 'שניצל עוף פריך, סלט כרוב ומיונז חריף.'], {}),
      prod1('x_fries', 'x_sides', 18, im(23, 22), ['צ׳יפס', 'צ׳יפס פריך עם מלח ים.'], {
        opts: [{ id: 'fr_s', price: 18, label: 'רגיל' }, { id: 'fr_l', price: 24, label: 'גדול' }],
      }),
      prod1('x_rings', 'x_sides', 22, im(24, 22), ['טבעות בצל', 'טבעות בצל בבלילת בירה עם רוטב צ׳יפוטלה.'], {}),
      prod1('x_nuggets', 'x_sides', 29, im(72, 21), ['נאגטס', '8 נאגטס עוף ושני רטבים לבחירה.'], {}),
      prod1('x_cola', 'x_drinks', 10, im(15, 14), ['שתייה קלה', 'פחית 330 מ״ל.'], {
        opts: [{ id: 'dk_c', price: 10, label: 'קולה' }, { id: 'dk_z', price: 10, label: 'קולה זירו' }, { id: 'dk_s', price: 10, label: 'ספרייט' }],
      }),
      prod1('x_lemonade', 'x_drinks', 14, im(14, 15), ['לימונדה', 'לימונדה ביתית עם נענע.'], {}),
      prod1('x_shake', 'x_drinks', 26, im(25, 26), ['מילקשייק', 'וניל, שוקולד או תות.'], {
        opts: [{ id: 'sh_v', price: 26, label: 'וניל' }, { id: 'sh_c', price: 26, label: 'שוקולד' }, { id: 'sh_s', price: 26, label: 'תות' }],
      }),
      prod1('x_sundae', 'x_sweet', 22, im(34, 35), ['סאנדיי', 'גלידת וניל, רוטב שוקולד ובוטנים.'], {}),
      prod1('x_donut', 'x_sweet', 12, im(62, 53), ['דונאט', 'דונאט טרי בציפוי משתנה.'], { soldOut: true }),
    ]),
  },
};

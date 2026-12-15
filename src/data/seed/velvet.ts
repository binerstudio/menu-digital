import { LOCALES } from '@/domain/types';
import type { SeedBusiness } from './index';
import { cat1, demoActions, photos, photoUrl, prod1, withOrder } from './build';

const P = {
  studio: '1600948836101-f9ffda59d250', facial: '1616394584738-fc6e612e71b9', pedi: '1519415510236-718bdfcd89c8',
  makeup: '1522335789203-aabd1fc54bc9', brushes: '1596462502278-27bfdc403348', serum: '1540555700478-4be289fbecef', oils: '1515377905703-c4788e51af15',
};
const im = (...k: (keyof typeof P)[]) => photos('velvet', ...k.map((x) => P[x]));

/** Menú gemelo de la página Velvet (estilo "Estudio"): mahirón de tratamientos. Solo en hebreo, como su página.
 *  Los nombres coinciden con los servicios de la página: así "לקביעת תור" abre el turno con el servicio elegido. */
export const velvet: SeedBusiness = {
  demoOwnerEmail: 'velvet@demo.rosenstudio',
  business: { id: 'biz_velvet', slug: 'velvet', domains: [], sourceLocale: 'he', defaultLocale: 'he', enabledLocales: [...LOCALES] },
  menu: {
    branding: {
      name: 'VELVET',
      logo: null,
      cover: { id: 'velvet_cover', url: photoUrl(P.studio) },
      paletteId: 'custom', primaryColor: '#E7A6B5', secondaryColor: '#6E3B4A', mode: 'dark', typeStyle: 'bold', layout: 'salon',
      pair: { template: 'service', bg: '#120E10', ink: '#F5EEF0' },
    },
    languages: { enabled: [...LOCALES], primary: 'he' },
    info: {
      tagline: 'מחירון הסטודיו: ציפורניים, גבות, ריסים, פנים ואיפור.',
      announcement: 'תור ראשון? 10% הנחה על כל טיפול.',
      address: 'ביאליק 22, רמת גן',
      mapsUrl: 'https://maps.google.com/?q=Bialik+22+Ramat+Gan',
      phone: '+972 3-555-0129', whatsapp: '+972 50-555-0129', instagram: 'velvet.studio',
      reviewsUrl: 'https://www.google.com/maps/search/?api=1&query=Bialik%2022%2C%20Ramat%20Gan',
      hours: [
        { open: '09:00', close: '19:00' }, { open: '09:00', close: '20:00' }, { open: '09:00', close: '20:00' },
        { open: '09:00', close: '20:00' }, { open: '09:00', close: '20:00' }, { open: '08:30', close: '14:00' }, null,
      ],
    },
    actions: demoActions({ appointment: { allProducts: true } }),
    categories: [
      cat1('v_nails', 'ציפורניים', 0),
      cat1('v_brows', 'גבות וריסים', 1),
      cat1('v_face', 'פנים', 2),
      cat1('v_makeup', 'איפור', 3),
      cat1('v_shop', 'מוצרים לבית', 4),
    ],
    products: withOrder([
      prod1('v_gel', 'v_nails', 140, im('studio'), ['לק ג׳ל', '60 דק׳ · הסרה, עיצוב ומריחת ג׳ל בצבע לבחירה.'], { featured: true, tags: ['popular'] }),
      prod1('v_build', 'v_nails', 220, [], ['בניית ציפורניים', '90 דק׳ · בנייה בג׳ל עם צורה ואורך לבחירה.'], {}),
      prod1('v_pedi', 'v_nails', 160, im('pedi'), ['פדיקור ספא', '60 דק׳ · אמבט, פילינג, טיפוח עור ולק לבחירה.'], { featured: true }),
      prod1('v_russian', 'v_nails', 120, [], ['מניקור רוסי', '50 דק׳ · ניקוי קוטיקולה יבש במכשיר וגימור מושלם.'], { tags: ['new'] }),
      prod1('v_remove', 'v_nails', 40, [], ['הסרת ג׳ל', '20 דק׳ · הסרה עדינה וטיפוח שמן.'], {}),
      prod1('v_brow', 'v_brows', 80, [], ['עיצוב גבות', '30 דק׳ · מדידה, עיצוב בשעווה או חוט והשלמה בעיפרון.'], {}),
      prod1('v_lash', 'v_brows', 180, [], ['הרמת ריסים', '45 דק׳ · ריסים מורמים וצבועים לשישה שבועות.'], { featured: true }),
      prod1('v_tint', 'v_brows', 60, [], ['צביעת גבות', '20 דק׳ · צבע עמיד בגוון שמתאים לך.'], {}),
      prod1('v_facial', 'v_face', 320, im('facial'), ['טיפול פנים קלאסי', '75 דק׳ · ניקוי עמוק, פילינג, מסכה ועיסוי פנים.'], { tags: ['recommended'] }),
      prod1('v_glow', 'v_face', 420, im('serum', 'facial'), ['טיפול פנים זוהר', '90 דק׳ · ויטמין C, מיקרו-מחטים עדינים ומסכת זהב.'], { featured: true }),
      prod1('v_evening', 'v_makeup', 350, im('makeup'), ['איפור ערב', '60 דק׳ · איפור מקצועי לאירוע, כולל ריסים.'], {}),
      prod1('v_bride', 'v_makeup', 1200, im('brushes', 'makeup'), ['איפור כלה', '120 דק׳ · כולל ניסיון מקדים והגעה לאירוע.'], {}),
      prod1('v_oil', 'v_shop', 59, im('oils'), ['שמן לציפורניים', 'שמן הזנה לקוטיקולה, 10 מ״ל.'], {}),
      prod1('v_serum', 'v_shop', 189, im('serum'), ['סרום ויטמין C', 'הסרום מטיפול הזוהר, 30 מ״ל.'], { tags: ['handmade'] }),
      prod1('v_gift', 'v_shop', 200, [], ['כרטיס מתנה', 'לכל טיפול בסטודיו, בתוקף לשנה.'], {
        opts: [{ id: 'g200', price: 200, label: '₪ 200' }, { id: 'g400', price: 400, label: '₪ 400' }],
      }),
    ]),
  },
};

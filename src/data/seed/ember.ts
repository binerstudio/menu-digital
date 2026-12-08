import { LOCALES } from '@/domain/types';
import type { SeedBusiness } from './index';
import { category, demoActions, imgs, infoTranslations, product, withOrder } from './build';
import { unsplash } from './images';

const S = 'en' as const;
const im = (...n: number[]) => imgs('ember', ...n);

/** Demo 2: hamburguesería. Oscura, tipografía fuerte, escrita en inglés y abre en hebreo. */
export const ember: SeedBusiness = {
  demoOwnerEmail: 'ember@demo.menu',
  business: { id: 'biz_ember', slug: 'ember', domains: ['ember.example'], sourceLocale: 'en', defaultLocale: 'he', enabledLocales: [...LOCALES] },
  menu: {
    branding: {
      name: 'EMBER',
      logo: { id: 'ember_logo', url: '/demo/ember-logo.svg' },
      cover: { id: 'ember_cover', url: unsplash(33, 1800) },
      paletteId: 'brasa', primaryColor: '#E5562A', secondaryColor: '#F0BE4C', mode: 'dark', typeStyle: 'bold',
    },
    info: {
      tagline: 'Smash burgers, open fire and loud music',
      announcement: 'Happy hour 17:00–19:00 · 1+1 on every shake',
      address: 'HaMasger St 40, Tel Aviv',
      mapsUrl: 'https://maps.google.com/?q=HaMasger+40+Tel+Aviv',
      phone: '+972 3-555-0199', whatsapp: '+972 52-555-0199', instagram: 'ember.burgers',
      // Demo: en un negocio real se pega el enlace de reseñas de su ficha de Google.
      reviewsUrl: 'https://www.google.com/maps/search/?api=1&query=HaMasger%2040%2C%20Tel%20Aviv',
      hours: [
        { open: '12:00', close: '00:00' }, { open: '12:00', close: '00:00' }, { open: '12:00', close: '00:00' },
        { open: '12:00', close: '00:00' }, { open: '12:00', close: '02:00' }, { open: '12:00', close: '16:00' }, { open: '20:00', close: '02:00' },
      ],
      translations: infoTranslations(
        S,
        { en: 'Smash burgers, open fire and loud music', he: 'סמאש בורגרים, אש פתוחה ומוזיקה רועשת', ru: 'Смэш-бургеры, открытый огонь и громкая музыка', es: 'Hamburguesas smash, fuego abierto y buena música' },
        { en: 'Happy hour 17:00–19:00 · 1+1 on every shake', he: 'הפי האוור 17:00–19:00 · 1+1 על כל השייקים', ru: 'Счастливые часы 17:00–19:00 · 1+1 на все шейки', es: 'Happy hour 17:00–19:00 · 2x1 en todos los batidos' },
      ),
    },
    actions: demoActions({ order: { allProducts: true, showOnHome: false }, customize: { allProducts: false, showOnHome: false } }),
    categories: [
      category(S, 'e_burgers', { en: 'Burgers', he: 'בורגרים', ru: 'Бургеры', es: 'Hamburguesas' }, 0),
      category(S, 'e_chicken', { en: 'Chicken', he: 'עוף', ru: 'Курица', es: 'Pollo' }, 1),
      category(S, 'e_sides', { en: 'Sides', he: 'תוספות', ru: 'Гарниры', es: 'Acompañamientos' }, 2),
      category(S, 'e_drinks', { en: 'Shakes & drinks', he: 'שייקים ומשקאות', ru: 'Шейки и напитки', es: 'Batidos y bebidas' }, 3),
      category(S, 'e_sweet', { en: 'Sweets', he: 'מתוקים', ru: 'Сладкое', es: 'Dulces' }, 4),
    ],
    products: withOrder([
      product(S, 'e_smash', 'e_burgers', 62, im(18, 19), {
        en: ['Classic Smash', 'Two smashed patties, aged cheddar, pickles and house sauce.'],
        he: ['קלאסיק סמאש', 'שתי קציצות סמאש, צ׳דר מיושן, חמוצים ורוטב הבית.'],
        ru: ['Классик смэш', 'Две котлеты смэш, выдержанный чеддер, пикули и фирменный соус.'],
        es: ['Smash clásica', 'Dos medallones smash, cheddar añejo, pepinillos y salsa de la casa.'],
      }, { tags: ['popular'], featured: true }),
      product(S, 'e_double', 'e_burgers', 74, im(75, 73), {
        en: ['Double Smoke', 'Double beef, smoked bacon, onion jam and smoky BBQ.'],
        he: ['דאבל סמוק', 'קציצה כפולה, בייקון מעושן, ריבת בצל ו־BBQ מעושן.'],
        ru: ['Дабл смоук', 'Двойная говядина, копчёный бекон, луковый джем и BBQ.'],
        es: ['Doble ahumada', 'Doble carne, panceta ahumada, mermelada de cebolla y BBQ.'],
      }, { tags: ['new', 'recommended'], featured: true }),
      product(S, 'e_truffle', 'e_burgers', 78, im(16, 20), {
        en: ['Black Truffle', 'Wagyu blend, truffle aioli and caramelized onions on brioche.'],
        he: ['בלאק טראפל', 'תערובת וואגיו, איולי כמהין ובצל מקורמל בבריוש.'],
        ru: ['Чёрный трюфель', 'Смесь вагю, трюфельный айоли и карамелизированный лук на бриоши.'],
        es: ['Trufa negra', 'Blend de wagyu, alioli de trufa y cebolla caramelizada en brioche.'],
      }),
      product(S, 'e_jalapeno', 'e_burgers', 66, im(17, 73), {
        en: ['Jalapeño Heat', 'Pepper jack, fresh jalapeños, chipotle mayo and crispy onion.'],
        he: ['חלפיניו היט', 'גבינת פפר ג׳ק, חלפיניו טרי, מיונז צ׳יפוטלה ובצל פריך.'],
        ru: ['Халапеньо', 'Сыр пеппер-джек, свежий халапеньо, майонез чипотле и хрустящий лук.'],
        es: ['Jalapeño picante', 'Queso pepper jack, jalapeños frescos, mayo chipotle y cebolla crocante.'],
      }, { tags: ['spicy'] }),
      product(S, 'e_chicken', 'e_chicken', 58, im(21, 72), {
        en: ['Crispy Chicken', 'Buttermilk fried chicken, crunchy slaw and spicy mayo.'],
        he: ['קריספי צ׳יקן', 'עוף פריך מטוגן, סלט כרוב ומיונז חריף.'],
        ru: ['Хрустящая курица', 'Курица в пахте, хрустящий коул-слоу и острый майонез.'],
        es: ['Pollo crocante', 'Pollo frito crocante, ensalada de repollo y mayonesa picante.'],
      }),
      product(S, 'e_bucket', 'e_chicken', 49, im(72, 21), {
        en: ['Fried Chicken Bucket', 'Golden fried thighs with two dipping sauces.'],
        he: ['באקט עוף מטוגן', 'פרגיות מטוגנות זהובות עם שני רטבים.'],
        ru: ['Ведёрко курицы', 'Золотистые жареные бёдрышки с двумя соусами.'],
        es: ['Balde de pollo frito', 'Muslos fritos dorados con dos salsas.'],
      }, {
        actions: { mode: 'custom', ids: ['act_order', 'act_customize'] },
        opts: [
          { id: 'p6', price: 49, label: { en: '6 pieces', he: '6 יחידות', ru: '6 штук', es: '6 piezas' } },
          { id: 'p12', price: 89, label: { en: '12 pieces', he: '12 יחידות', ru: '12 штук', es: '12 piezas' } },
        ],
      }),
      product(S, 'e_fries', 'e_sides', 18, im(23, 22), {
        en: ['Ember Fries', 'Double-cooked fries with smoked salt.'],
        he: ['צ׳יפס אמבר', 'צ׳יפס בבישול כפול עם מלח מעושן.'],
        ru: ['Картофель Ember', 'Картофель фри двойной обжарки с копчёной солью.'],
        es: ['Papas Ember', 'Papas fritas de doble cocción con sal ahumada.'],
      }, {
        tags: ['vegan'],
        opts: [
          { id: 'r', price: 18, label: { en: 'Regular', he: 'רגיל', ru: 'Стандарт', es: 'Normal' } },
          { id: 'l', price: 24, label: { en: 'Large', he: 'גדול', ru: 'Большая', es: 'Grande' } },
        ],
      }),
      product(S, 'e_trufflefries', 'e_sides', 32, im(78, 23), {
        en: ['Truffle Parmesan Fries', 'Truffle oil, aged parmesan and parsley.'],
        he: ['צ׳יפס כמהין ופרמזן', 'שמן כמהין, פרמזן מיושן ופטרוזיליה.'],
        ru: ['Фри с трюфелем', 'Трюфельное масло, выдержанный пармезан и петрушка.'],
        es: ['Papas trufa y parmesano', 'Aceite de trufa, parmesano estacionado y perejil.'],
      }, { compareAtAgorot: 3600 }),
      product(S, 'e_rings', 'e_sides', 26, im(24, 22), {
        en: ['Onion Rings', 'Beer-battered onion rings with chipotle dip.'],
        he: ['טבעות בצל', 'טבעות בצל בבלילת בירה עם מטבל צ׳יפוטלה.'],
        ru: ['Луковые кольца', 'Луковые кольца в пивном кляре с соусом чипотле.'],
        es: ['Aros de cebolla', 'Aros de cebolla rebozados en cerveza con dip de chipotle.'],
      }, { soldOut: true }),
      product(S, 'e_oreo', 'e_drinks', 32, im(25, 26), {
        en: ['Cookies & Cream Shake', 'Vanilla ice cream, crushed cookies and whipped cream.'],
        he: ['שייק עוגיות ושמנת', 'גלידת וניל, עוגיות מרוסקות וקצפת.'],
        ru: ['Шейк «Печенье и сливки»', 'Ванильное мороженое, крошка печенья и взбитые сливки.'],
        es: ['Batido cookies & cream', 'Helado de vainilla, galletitas trituradas y crema batida.'],
      }, { tags: ['popular'], featured: true }),
      product(S, 'e_strawberry', 'e_drinks', 30, im(26, 25), {
        en: ['Strawberry Shake', 'Fresh strawberries, vanilla ice cream and whole milk.'],
        he: ['שייק תות', 'תותים טריים, גלידת וניל וחלב מלא.'],
        ru: ['Клубничный шейк', 'Свежая клубника, ванильное мороженое и цельное молоко.'],
        es: ['Batido de frutilla', 'Frutillas frescas, helado de vainilla y leche entera.'],
      }),
      product(S, 'e_pinklemonade', 'e_drinks', 18, im(15, 14), {
        en: ['Pink Lemonade', 'Lemon, raspberry and a touch of rosewater.'],
        he: ['לימונדה ורודה', 'לימון, פטל ונגיעה של מי ורדים.'],
        ru: ['Розовый лимонад', 'Лимон, малина и капля розовой воды.'],
        es: ['Limonada rosa', 'Limón, frambuesa y un toque de agua de rosas.'],
      }, { tags: ['vegan'], actions: { mode: 'none' } }),
      product(S, 'e_sundae', 'e_sweet', 28, im(34, 35), {
        en: ['Salted Caramel Sundae', 'Vanilla soft serve, salted caramel and toasted nuts.'],
        he: ['סנדיי קרמל מלוח', 'גלידה אמריקאית, קרמל מלוח ואגוזים קלויים.'],
        ru: ['Санде с солёной карамелью', 'Мягкое мороженое, солёная карамель и обжаренные орехи.'],
        es: ['Sundae de caramelo salado', 'Helado soft, caramelo salado y frutos secos tostados.'],
      }),
      product(S, 'e_donuts', 'e_sweet', 22, im(62, 53), {
        en: ['Glazed Donuts', 'Two house donuts, glazed to order.'],
        he: ['דונאטס מזוגגים', 'שני דונאטס של הבית, מזוגגים במקום.'],
        ru: ['Пончики в глазури', 'Два фирменных пончика, глазируем при вас.'],
        es: ['Donas glaseadas', 'Dos donas de la casa, glaseadas al momento.'],
      }, { tags: ['new'] }),
    ]),
  },
};

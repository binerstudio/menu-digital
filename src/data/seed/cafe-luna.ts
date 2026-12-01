import type { ImageAsset } from '@/domain/types';
import type { SeedBusiness } from './index';
import { unsplash } from './images';

const img = (...ids: string[]): ImageAsset[] => ids.map((id, i) => ({ id: `luna_${id}_${i}`, url: unsplash(id) }));

/** Negocio de prueba 1: cafetería clara, CON categorías y un producto sin categoría. Escrito en hebreo. */
export const cafeLuna: SeedBusiness = {
  demoOwnerEmail: 'luna@demo.menu',
  business: {
    id: 'biz_luna',
    slug: 'cafe-luna',
    domains: ['menu.cafeluna.example'],
    sourceLocale: 'he',
    defaultLocale: 'he',
    enabledLocales: ['he', 'en', 'ru', 'es'],
  },
  menu: {
    branding: {
      name: 'קפה לונה',
      logo: { id: 'luna_logo', url: '/demo/luna-logo.svg' },
      primaryColor: '#9A5B2E',
      secondaryColor: '#2F4A3A',
      mode: 'light',
    },
    categories: [
      { id: 'cat_coffee', name: 'קפה', sortOrder: 0, translations: { en: { name: 'Coffee' }, ru: { name: 'Кофе' }, es: { name: 'Café' } } },
      { id: 'cat_brunch', name: 'בראנץ׳', sortOrder: 1, translations: { en: { name: 'Brunch' }, ru: { name: 'Бранч' }, es: { name: 'Brunch' } } },
      { id: 'cat_sweets', name: 'מאפים ומתוקים', sortOrder: 2, translations: { en: { name: 'Pastry & Sweets' }, ru: { name: 'Выпечка и десерты' }, es: { name: 'Pastelería y dulces' } } },
    ],
    products: [
      {
        id: 'luna_flatwhite', categoryId: 'cat_coffee', sortOrder: 0, soldOut: false, priceAgorot: 1600,
        name: 'פלאט וייט', description: 'אספרסו כפול עם חלב מוקצף משי וטקסטורה קטיפתית.',
        images: img('1509042239860-f550ce710b93', '1541167760496-1628856ab772', '1495474472287-4d71bcdd2085'),
        translations: {
          en: { name: 'Flat White', description: 'Double espresso with silky micro-foamed milk.' },
          ru: { name: 'Флэт уайт', description: 'Двойной эспрессо с шелковистой молочной микропеной.' },
          es: { name: 'Flat white', description: 'Doble espresso con leche microespumada y sedosa.' },
        },
      },
      {
        id: 'luna_icedlatte', categoryId: 'cat_coffee', sortOrder: 1, soldOut: false, priceAgorot: 1800,
        name: 'אייס לאטה', description: 'אספרסו, חלב קר וקרח, מוגש בכוס גבוהה.',
        images: img('1461023058943-07fcbe16d735', '1517701604599-bb29b565090c'),
        translations: {
          en: { name: 'Iced Latte', description: 'Espresso, cold milk and ice, served tall.' },
          ru: { name: 'Айс латте', description: 'Эспрессо, холодное молоко и лёд в высоком стакане.' },
          es: { name: 'Latte helado', description: 'Espresso, leche fría y hielo, en vaso alto.' },
        },
      },
      {
        id: 'luna_shakshuka', categoryId: 'cat_brunch', sortOrder: 2, soldOut: false, priceAgorot: 5800,
        name: 'שקשוקה', description: 'ביצים ברוטב עגבניות מתובל, טחינה ולחם מחמצת חם.',
        images: img('1590412200988-a436970781fa', '1525351484163-7529414344d8', '1482049016688-2d3e1b311543'),
        translations: {
          en: { name: 'Shakshuka', description: 'Eggs in spiced tomato sauce, tahini and warm sourdough.' },
          ru: { name: 'Шакшука', description: 'Яйца в пряном томатном соусе, тахини и тёплый хлеб на закваске.' },
          es: { name: 'Shakshuka', description: 'Huevos en salsa de tomate especiada, tahini y pan de masa madre.' },
        },
      },
      {
        id: 'luna_avotoast', categoryId: 'cat_brunch', sortOrder: 3, soldOut: false, priceAgorot: 4600,
        name: 'טוסט אבוקדו', description: 'מחמצת קלויה, אבוקדו, ביצה עלומה ופתיתי צ׳ילי.',
        images: img('1482049016688-2d3e1b311543', '1525351484163-7529414344d8'),
        translations: {
          en: { name: 'Avocado Toast', description: 'Toasted sourdough, avocado, poached egg and chili flakes.' },
          ru: { name: 'Тост с авокадо', description: 'Хлеб на закваске, авокадо, яйцо пашот и хлопья чили.' },
          es: { name: 'Tostada de palta', description: 'Masa madre tostada, palta, huevo poché y chile en escamas.' },
        },
      },
      {
        id: 'luna_granola', categoryId: 'cat_brunch', sortOrder: 4, soldOut: false, priceAgorot: 3800,
        name: 'קערת גרנולה', description: 'יוגורט יווני, גרנולה ביתית, פירות יער ודבש.',
        images: img('1488477181946-6428a0291777', '1511690743698-d9d85f2fbf38'),
        translations: {
          en: { name: 'Granola Bowl', description: 'Greek yogurt, house granola, berries and honey.' },
          ru: { name: 'Боул с гранолой', description: 'Греческий йогурт, домашняя гранола, ягоды и мёд.' },
          es: { name: 'Bowl de granola', description: 'Yogur griego, granola casera, frutos rojos y miel.' },
        },
      },
      {
        id: 'luna_croissant', categoryId: 'cat_sweets', sortOrder: 5, soldOut: false, priceAgorot: 1400,
        name: 'קרואסון חמאה', description: 'בצק עלים בעבודת יד, נאפה כל בוקר.',
        images: img('1555507036-ab1f4038808a', '1509440159596-0249088772ff'),
        translations: {
          en: { name: 'Butter Croissant', description: 'Hand-laminated butter pastry, baked every morning.' },
          ru: { name: 'Круассан', description: 'Слоёное тесто ручной работы, выпекается каждое утро.' },
          es: { name: 'Medialuna de manteca', description: 'Hojaldre hecho a mano, horneado cada mañana.' },
        },
      },
      {
        id: 'luna_chococake', categoryId: 'cat_sweets', sortOrder: 6, soldOut: true, priceAgorot: 3200,
        name: 'עוגת שוקולד', description: 'שוקולד מריר 70%, גנאש ומלח ים.',
        images: img('1578985545062-69928b1d9587', '1565958011703-44f9829ba187'),
        translations: {
          en: { name: 'Chocolate Cake', description: '70% dark chocolate, ganache and sea salt.' },
          ru: { name: 'Шоколадный торт', description: 'Тёмный шоколад 70%, ганаш и морская соль.' },
          es: { name: 'Torta de chocolate', description: 'Chocolate amargo 70%, ganache y sal marina.' },
        },
      },
      {
        id: 'luna_lemonade', categoryId: null, sortOrder: 7, soldOut: false, priceAgorot: 1500,
        name: 'לימונדה נענע', description: 'לימון סחוט טרי, נענע וקרח.',
        images: img('1556679343-c7306c1976bc', '1497534446932-c925b458314e'),
        translations: {
          en: { name: 'Mint Lemonade', description: 'Fresh-squeezed lemon, mint and ice.' },
          ru: { name: 'Лимонад с мятой', description: 'Свежевыжатый лимон, мята и лёд.' },
          es: { name: 'Limonada con menta', description: 'Limón exprimido, menta y hielo.' },
        },
      },
    ],
  },
};

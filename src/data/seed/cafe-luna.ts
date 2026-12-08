import { LOCALES } from '@/domain/types';
import type { SeedBusiness } from './index';
import { category, demoActions, imgs, infoTranslations, product, withOrder } from './build';
import { unsplash } from './images';

const S = 'he' as const;
const im = (...n: number[]) => imgs('luna', ...n);

/** Demo 1: cafetería de especialidad. Clara, tipografía editorial, escrita en hebreo. */
export const cafeLuna: SeedBusiness = {
  demoOwnerEmail: 'luna@demo.menu',
  business: { id: 'biz_luna', slug: 'cafe-luna', domains: ['menu.cafeluna.example'], sourceLocale: 'he', defaultLocale: 'he', enabledLocales: [...LOCALES] },
  menu: {
    branding: {
      name: 'קפה לונה',
      logo: { id: 'luna_logo', url: '/demo/luna-logo.svg' },
      cover: { id: 'luna_cover', url: unsplash(61, 1800) },
      paletteId: 'lino', primaryColor: '#A4532B', secondaryColor: '#4F5D3A', mode: 'light', typeStyle: 'editorial',
    },
    info: {
      tagline: 'קפה ספשלטי, מאפים מהתנור ובראנץ׳ כל היום',
      announcement: 'בראנץ׳ שישי עד 14:00 · מומלץ להזמין מקום',
      address: 'דיזנגוף 120, תל אביב',
      mapsUrl: 'https://maps.google.com/?q=Dizengoff+120+Tel+Aviv',
      phone: '+972 3-555-0142', whatsapp: '+972 50-555-0142', instagram: 'cafeluna.tlv',
      // Demo: en un negocio real se pega el enlace de reseñas de su ficha de Google.
      reviewsUrl: 'https://www.google.com/maps/search/?api=1&query=Dizengoff%20120%2C%20Tel%20Aviv',
      hours: [
        { open: '07:30', close: '20:00' }, { open: '07:30', close: '20:00' }, { open: '07:30', close: '20:00' },
        { open: '07:30', close: '20:00' }, { open: '07:30', close: '21:00' }, { open: '07:30', close: '15:00' }, null,
      ],
      translations: infoTranslations(
        S,
        { he: 'קפה ספשלטי, מאפים מהתנור ובראנץ׳ כל היום', en: 'Specialty coffee, oven-fresh pastry and all-day brunch', ru: 'Спешелти-кофе, свежая выпечка и бранч весь день', es: 'Café de especialidad, pastelería de horno y brunch todo el día' },
        { he: 'בראנץ׳ שישי עד 14:00 · מומלץ להזמין מקום', en: 'Friday brunch until 14:00 · booking recommended', ru: 'Бранч в пятницу до 14:00 · лучше забронировать', es: 'Brunch del viernes hasta las 14:00 · conviene reservar' },
      ),
    },
    actions: demoActions({ order: { allProducts: true, showOnHome: false }, table: { allProducts: false, showOnHome: true } }),
    categories: [
      category(S, 'c_coffee', { he: 'קפה', en: 'Coffee', ru: 'Кофе', es: 'Café' }, 0),
      category(S, 'c_cold', { he: 'משקאות קרים', en: 'Cold drinks', ru: 'Холодные напитки', es: 'Bebidas frías' }, 1),
      category(S, 'c_breakfast', { he: 'ארוחות בוקר', en: 'Breakfast', ru: 'Завтраки', es: 'Desayunos' }, 2),
      category(S, 'c_plates', { he: 'מנות', en: 'Plates', ru: 'Блюда', es: 'Platos' }, 3),
      category(S, 'c_bakery', { he: 'מאפים וקינוחים', en: 'Bakery & desserts', ru: 'Выпечка и десерты', es: 'Panadería y postres' }, 4),
    ],
    products: withOrder([
      product(S, 'l_espresso', 'c_coffee', 10, im(56, 57), {
        he: ['אספרסו', 'תערובת הבית, קלייה בינונית עם תווים של שוקולד ואגוזים.'],
        en: ['Espresso', 'House blend, medium roast with notes of chocolate and hazelnut.'],
        ru: ['Эспрессо', 'Фирменный бленд средней обжарки с нотами шоколада и ореха.'],
        es: ['Espresso', 'Blend de la casa, tueste medio con notas a chocolate y avellana.'],
      }),
      product(S, 'l_flatwhite', 'c_coffee', 16, im(1, 0), {
        he: ['פלאט וייט', 'אספרסו כפול עם חלב מוקצף משיי.'],
        en: ['Flat White', 'Double espresso with silky micro-foamed milk.'],
        ru: ['Флэт уайт', 'Двойной эспрессо с шелковистой молочной микропеной.'],
        es: ['Flat white', 'Doble espresso con leche microespumada y sedosa.'],
      }, { tags: ['popular'], featured: true }),
      product(S, 'l_cappuccino', 'c_coffee', 15, im(58, 2), {
        he: ['קפוצ׳ינו', 'אספרסו, חלב חם וקצף עשיר.'],
        en: ['Cappuccino', 'Espresso, steamed milk and a generous foam.'],
        ru: ['Капучино', 'Эспрессо, горячее молоко и густая пенка.'],
        es: ['Capuchino', 'Espresso, leche caliente y espuma abundante.'],
      }),
      product(S, 'l_latte', 'c_coffee', 15, im(0, 54), {
        he: ['לאטה', 'עדין ועשיר בחלב. אפשר עם חלב שיבולת שועל.'],
        en: ['Latte', 'Mild and milky. Oat milk available.'],
        ru: ['Латте', 'Мягкий и молочный. Можно на овсяном молоке.'],
        es: ['Latte', 'Suave y cremoso. Disponible con leche de avena.'],
      }, {
        opts: [
          { id: 's', price: 15, label: { he: 'קטן', en: 'Small', ru: 'Маленький', es: 'Chico' } },
          { id: 'l', price: 19, label: { he: 'גדול', en: 'Large', ru: 'Большой', es: 'Grande' } },
        ],
      }),
      product(S, 'l_v60', 'c_coffee', 19, im(55, 59), {
        he: ['פילטר V60', 'פולים חד־זניים מאתיופיה, מוכן בעבודת יד.'],
        en: ['V60 Pour-over', 'Single-origin Ethiopian beans, brewed by hand.'],
        ru: ['Пуровер V60', 'Моносорт из Эфиопии, заваривается вручную.'],
        es: ['Filtrado V60', 'Granos de origen único de Etiopía, preparado a mano.'],
      }, { tags: ['new'] }),
      product(S, 'l_icedlatte', 'c_cold', 18, im(4, 3), {
        he: ['אייס לאטה', 'אספרסו כפול, חלב קר וקרח.'],
        en: ['Iced Latte', 'Double espresso, cold milk and ice.'],
        ru: ['Айс латте', 'Двойной эспрессо, холодное молоко и лёд.'],
        es: ['Latte helado', 'Doble espresso, leche fría y hielo.'],
      }, { tags: ['popular'] }),
      product(S, 'l_lemonade', 'c_cold', 15, im(14, 79), {
        he: ['לימונענע', 'לימון סחוט טרי, נענע וקרח גרוס.'],
        en: ['Mint Lemonade', 'Fresh-squeezed lemon, mint and crushed ice.'],
        ru: ['Лимонад с мятой', 'Свежевыжатый лимон, мята и колотый лёд.'],
        es: ['Limonada con menta', 'Limón exprimido, menta y hielo frappé.'],
      }, { tags: ['vegan'] }),
      product(S, 'l_oj', 'c_cold', 16, im(71, 50), {
        he: ['מיץ תפוזים', 'סחוט במקום מתפוזים ישראליים.'],
        en: ['Orange Juice', 'Freshly squeezed Israeli oranges.'],
        ru: ['Апельсиновый сок', 'Свежевыжатый из израильских апельсинов.'],
        es: ['Jugo de naranja', 'Exprimido en el momento con naranjas israelíes.'],
      }, { tags: ['vegan'] }),
      product(S, 'l_smoothie', 'c_cold', 24, im(81, 51), {
        he: ['שייק פירות יער', 'תות, פטל, בננה ויוגורט.'],
        en: ['Berry Smoothie', 'Strawberry, raspberry, banana and yogurt.'],
        ru: ['Ягодный смузи', 'Клубника, малина, банан и йогурт.'],
        es: ['Smoothie de frutos rojos', 'Frutilla, frambuesa, banana y yogur.'],
      }, { tags: ['new'], featured: true }),
      product(S, 'l_shakshuka', 'c_breakfast', 58, im(5, 27), {
        he: ['שקשוקה', 'ביצים ברוטב עגבניות מתובל, טחינה ולחם מחמצת חם.'],
        en: ['Shakshuka', 'Eggs in spiced tomato sauce, tahini and warm sourdough.'],
        ru: ['Шакшука', 'Яйца в пряном томатном соусе, тахини и тёплый хлеб на закваске.'],
        es: ['Shakshuka', 'Huevos en salsa de tomate especiada, tahini y pan de masa madre.'],
      }, { tags: ['popular', 'vegetarian'], featured: true }),
      product(S, 'l_avotoast', 'c_breakfast', 46, im(6, 7), {
        he: ['טוסט אבוקדו', 'מחמצת קלויה, אבוקדו, ביצה עלומה ופתיתי צ׳ילי.'],
        en: ['Avocado Toast', 'Toasted sourdough, avocado, poached egg and chili flakes.'],
        ru: ['Тост с авокадо', 'Хлеб на закваске, авокадо, яйцо пашот и хлопья чили.'],
        es: ['Tostada de palta', 'Masa madre tostada, palta, huevo poché y chile en escamas.'],
      }, { tags: ['vegetarian'] }),
      product(S, 'l_granola', 'c_breakfast', 38, im(8, 51), {
        he: ['יוגורט וגרנולה', 'יוגורט יווני, גרנולה ביתית, פירות יער ודבש.'],
        en: ['Yogurt & Granola', 'Greek yogurt, house granola, berries and honey.'],
        ru: ['Йогурт с гранолой', 'Греческий йогурт, домашняя гранола, ягоды и мёд.'],
        es: ['Yogur con granola', 'Yogur griego, granola casera, frutos rojos y miel.'],
      }, { tags: ['vegetarian'] }),
      product(S, 'l_pancakes', 'c_breakfast', 44, im(30, 49), {
        he: ['פנקייק', 'ערימת פנקייק אווריריים, חמאה וסירופ מייפל.'],
        en: ['Pancakes', 'A stack of fluffy pancakes, butter and maple syrup.'],
        ru: ['Панкейки', 'Стопка пышных панкейков, масло и кленовый сироп.'],
        es: ['Panqueques', 'Pila de panqueques esponjosos, manteca y jarabe de arce.'],
      }),
      product(S, 'l_frenchtoast', 'c_breakfast', 48, im(49, 30), {
        he: ['פרנץ׳ טוסט', 'חלה מטוגנת בחמאה, פירות יער ומסקרפונה.'],
        en: ['French Toast', 'Butter-fried challah, berries and mascarpone.'],
        ru: ['Французский тост', 'Хала, обжаренная на масле, ягоды и маскарпоне.'],
        es: ['Torrejas', 'Jalá dorada en manteca, frutos rojos y mascarpone.'],
      }, { compareAtAgorot: 5400 }),
      product(S, 'l_salmon', 'c_plates', 64, im(9, 31), {
        he: ['קערת סלמון', 'סלמון צלוי, אורז מלא, אבוקדו, אדממה ושומשום.'],
        en: ['Salmon Bowl', 'Seared salmon, brown rice, avocado, edamame and sesame.'],
        ru: ['Боул с лососем', 'Обжаренный лосось, бурый рис, авокадо, эдамаме и кунжут.'],
        es: ['Bowl de salmón', 'Salmón grillado, arroz integral, palta, edamame y sésamo.'],
      }, { tags: ['recommended', 'glutenFree'], featured: true }),
      product(S, 'l_buddha', 'c_plates', 52, im(32, 29), {
        he: ['קערת בודהה', 'קינואה, חומוס צלוי, ירקות קלויים ורוטב טחינה־לימון.'],
        en: ['Buddha Bowl', 'Quinoa, roasted chickpeas, charred vegetables and lemon tahini.'],
        ru: ['Будда-боул', 'Киноа, запечённый нут, овощи гриль и лимонный тахини.'],
        es: ['Buddha bowl', 'Quinoa, garbanzos asados, vegetales grillados y tahini al limón.'],
      }, { tags: ['vegan'] }),
      product(S, 'l_pasta', 'c_plates', 72, im(42, 41), {
        he: ['פסטה שרימפס', 'לינגוויני, שרימפס, שום, צ׳ילי ועגבניות שרי.'],
        en: ['Shrimp Pasta', 'Linguine, shrimp, garlic, chili and cherry tomatoes.'],
        ru: ['Паста с креветками', 'Лингвини, креветки, чеснок, чили и томаты черри.'],
        es: ['Pasta con langostinos', 'Linguine, langostinos, ajo, chile y tomates cherry.'],
      }, { tags: ['spicy'] }),
      product(S, 'l_croissant', 'c_bakery', 14, im(10, 11), {
        he: ['קרואסון חמאה', 'בצק עלים בעבודת יד, נאפה כל בוקר.'],
        en: ['Butter Croissant', 'Hand-laminated pastry, baked every morning.'],
        ru: ['Круассан', 'Слоёное тесто ручной работы, выпекается каждое утро.'],
        es: ['Medialuna de manteca', 'Hojaldre hecho a mano, horneado cada mañana.'],
      }, { tags: ['handmade'] }),
      product(S, 'l_sourdough', 'c_bakery', 16, im(11, 10), {
        he: ['לחם מחמצת', 'תסיסה של 36 שעות, קרום פריך ופנים לח.'],
        en: ['Sourdough Loaf', '36-hour ferment, crackly crust and a moist crumb.'],
        ru: ['Хлеб на закваске', 'Брожение 36 часов, хрустящая корка и влажный мякиш.'],
        es: ['Pan de masa madre', 'Fermentación de 36 horas, corteza crocante y miga húmeda.'],
      }, {
        tags: ['handmade'],
        opts: [
          { id: 'half', price: 16, label: { he: 'חצי כיכר', en: 'Half loaf', ru: 'Половина', es: 'Media hogaza' } },
          { id: 'whole', price: 28, label: { he: 'כיכר שלמה', en: 'Whole loaf', ru: 'Целый', es: 'Hogaza entera' } },
        ],
      }),
      product(S, 'l_cheesecake', 'c_bakery', 34, im(13, 64), {
        he: ['עוגת גבינה ופטל', 'גבינה אפויה על בסיס פירורים, רוטב פטל טרי.'],
        en: ['Raspberry Cheesecake', 'Baked cheesecake on a crumb base, fresh raspberry coulis.'],
        ru: ['Чизкейк с малиной', 'Запечённый чизкейк на песочной основе, свежий малиновый соус.'],
        es: ['Cheesecake de frambuesa', 'Cheesecake horneado sobre base de galleta, coulis de frambuesa.'],
      }, { tags: ['recommended'], featured: true }),
      product(S, 'l_chococake', 'c_bakery', 32, im(12, 65), {
        he: ['עוגת שוקולד', 'שוקולד מריר 70%, גנאש ומלח ים.'],
        en: ['Chocolate Cake', '70% dark chocolate, ganache and sea salt.'],
        ru: ['Шоколадный торт', 'Тёмный шоколад 70%, ганаш и морская соль.'],
        es: ['Torta de chocolate', 'Chocolate amargo 70%, ganache y sal marina.'],
      }, { soldOut: true }),
      product(S, 'l_brownie', 'c_bakery', 18, im(65, 69), {
        he: ['בראוניז', 'רך במרכז, עם אגוזי מלך קלויים.'],
        en: ['Brownie', 'Fudgy center with toasted walnuts.'],
        ru: ['Брауни', 'Влажная серединка и обжаренные грецкие орехи.'],
        es: ['Brownie', 'Húmedo por dentro, con nueces tostadas.'],
      }),
      product(S, 'l_cookies', 'c_bakery', 9, im(39, 38), {
        he: ['עוגיית שוקולד צ׳יפס', 'חמאה חומה ושוקולד בלגי.'],
        en: ['Chocolate Chip Cookie', 'Brown butter and Belgian chocolate.'],
        ru: ['Печенье с шоколадом', 'Топлёное масло и бельгийский шоколад.'],
        es: ['Cookie con chips', 'Manteca noisette y chocolate belga.'],
      }),
    ]),
  },
};

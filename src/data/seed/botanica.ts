import { LOCALES } from '@/domain/types';
import type { SeedBusiness } from './index';
import { category, demoActions, imgs, infoTranslations, product, withOrder } from './build';
import { unsplash } from './images';

const S = 'es' as const;
const im = (...n: number[]) => imgs('bot', ...n);

/** Demo 3: catálogo que NO es restaurante (florería + cosmética). Escrito en español, abre en hebreo. */
export const botanica: SeedBusiness = {
  demoOwnerEmail: 'botanica@demo.menu',
  business: { id: 'biz_botanica', slug: 'botanica', domains: ['botanica.example'], sourceLocale: 'es', defaultLocale: 'he', enabledLocales: [...LOCALES] },
  menu: {
    branding: {
      name: 'Botánica',
      logo: { id: 'bot_logo', url: '/demo/botanica-logo.svg' },
      cover: { id: 'bot_cover', url: unsplash(91, 1800) },
      paletteId: 'rosa', primaryColor: '#9C3D52', secondaryColor: '#5F7A64', mode: 'light', typeStyle: 'modern',
    },
    info: {
      tagline: 'Flores de estación y cosmética natural',
      announcement: 'Envíos en el día en todo Jerusalén · pedidos hasta las 13:00',
      address: 'Emek Refaim 33, Jerusalén',
      mapsUrl: 'https://maps.google.com/?q=Emek+Refaim+33+Jerusalem',
      phone: '+972 2-555-0177', whatsapp: '+972 54-555-0177', instagram: 'botanica.jlm',
      // Demo: en un negocio real se pega el enlace de reseñas de su ficha de Google.
      reviewsUrl: 'https://www.google.com/maps/search/?api=1&query=Emek%20Refaim%2033%2C%20Jerusalem',
      hours: [
        { open: '09:00', close: '19:00' }, { open: '09:00', close: '19:00' }, { open: '09:00', close: '19:00' },
        { open: '09:00', close: '19:00' }, { open: '09:00', close: '20:00' }, { open: '08:00', close: '14:00' }, null,
      ],
      translations: infoTranslations(
        S,
        { es: 'Flores de estación y cosmética natural', he: 'פרחי עונה וקוסמטיקה טבעית', en: 'Seasonal flowers and natural skincare', ru: 'Сезонные цветы и натуральная косметика' },
        { es: 'Envíos en el día en todo Jerusalén · pedidos hasta las 13:00', he: 'משלוחים באותו יום בכל ירושלים · הזמנות עד 13:00', en: 'Same-day delivery across Jerusalem · order by 13:00', ru: 'Доставка в день заказа по Иерусалиму · заказы до 13:00' },
      ),
    },
    actions: demoActions({ order: { allProducts: true }, availability: { allProducts: true }, booking: { allProducts: false, showOnHome: true, label: 'Reservar asesoría', questions: [{ id: 'q_srv', type: 'select', required: true, label: '¿Qué servicio te interesa?', options: ['Ramo para evento', 'Decoración floral', 'Asesoría de cuidado de piel'] }, { id: 'q_date', type: 'date', required: true, labelKey: 'date' }, { id: 'q_time', type: 'time', required: true, labelKey: 'time' }, { id: 'q_name', type: 'text', required: true, labelKey: 'name' }] } }),
    categories: [
      category(S, 'b_bouquets', { es: 'Ramos', he: 'זרים', en: 'Bouquets', ru: 'Букеты' }, 0),
      category(S, 'b_stems', { es: 'Flores por tallo', he: 'פרחים לפי גבעול', en: 'Single stems', ru: 'Цветы поштучно' }, 1),
      category(S, 'b_skin', { es: 'Cosmética natural', he: 'קוסמטיקה טבעית', en: 'Natural skincare', ru: 'Натуральная косметика' }, 2),
    ],
    products: withOrder([
      product(S, 'b_primavera', 'b_bouquets', 140, im(94, 95), {
        es: ['Ramo Primavera', 'Flores de estación elegidas cada mañana, envueltas en papel kraft.'],
        he: ['זר אביב', 'פרחי עונה שנבחרים כל בוקר, עטופים בנייר קראפט.'],
        en: ['Spring Bouquet', 'Seasonal flowers picked every morning, wrapped in kraft paper.'],
        ru: ['Букет «Весна»', 'Сезонные цветы, отобранные утром, в крафтовой упаковке.'],
      }, {
        tags: ['popular'], featured: true,
        opts: [
          { id: 's', price: 140, label: { es: 'Chico', he: 'קטן', en: 'Small', ru: 'Маленький' } },
          { id: 'm', price: 180, label: { es: 'Mediano', he: 'בינוני', en: 'Medium', ru: 'Средний' } },
          { id: 'l', price: 240, label: { es: 'Grande', he: 'גדול', en: 'Large', ru: 'Большой' } },
        ],
      }),
      product(S, 'b_pastel', 'b_bouquets', 160, im(95, 92), {
        es: ['Ramo Pastel', 'Rosas de jardín, eucalipto y tonos suaves.'],
        he: ['זר פסטל', 'ורדי גן, אקליפטוס וגוונים רכים.'],
        en: ['Pastel Bouquet', 'Garden roses, eucalyptus and soft tones.'],
        ru: ['Пастельный букет', 'Садовые розы, эвкалипт и нежные оттенки.'],
      }, { tags: ['new'], featured: true }),
      product(S, 'b_tulips', 'b_bouquets', 120, im(92, 96), {
        es: ['Tulipanes rosados', 'Diez tulipanes holandeses en florero de vidrio.'],
        he: ['צבעונים ורודים', 'עשרה צבעונים מהולנד באגרטל זכוכית.'],
        en: ['Pink Tulips', 'Ten Dutch tulips in a glass vase.'],
        ru: ['Розовые тюльпаны', 'Десять голландских тюльпанов в стеклянной вазе.'],
      }),
      product(S, 'b_rainbow', 'b_bouquets', 220, im(93, 94), {
        es: ['Rosas arcoíris', 'Doce rosas teñidas a mano, una pieza única.'],
        he: ['ורדי קשת', 'שתים־עשרה ורדים שנצבעו ביד, יצירה ייחודית.'],
        en: ['Rainbow Roses', 'Twelve hand-dyed roses, one of a kind.'],
        ru: ['Радужные розы', 'Двенадцать роз, окрашенных вручную. Уникальный букет.'],
      }, { tags: ['limited'] }),
      product(S, 'b_wild', 'b_bouquets', 95, im(90, 97), {
        es: ['Flores silvestres', 'Ramo suelto, alegre y lleno de color.'],
        he: ['פרחי בר', 'זר חופשי, שמח ומלא צבע.'],
        en: ['Wildflowers', 'A loose, cheerful and colorful bunch.'],
        ru: ['Полевые цветы', 'Свободный, яркий и радостный букет.'],
      }, { compareAtAgorot: 11500 }),
      product(S, 'b_tulip1', 'b_stems', 18, im(96, 92), {
        es: ['Tulipán', 'Por tallo. Armá tu propio ramo.'],
        he: ['צבעוני', 'לפי גבעול. הרכיבו זר משלכם.'],
        en: ['Tulip', 'Per stem. Build your own bouquet.'],
        ru: ['Тюльпан', 'Поштучно. Соберите свой букет.'],
      }),
      product(S, 'b_rose1', 'b_stems', 22, im(97, 95), {
        es: ['Rosa de jardín', 'Por tallo, perfumada y de pétalos abiertos.'],
        he: ['ורד גן', 'לפי גבעול, ריחני ועם עלי כותרת פתוחים.'],
        en: ['Garden Rose', 'Per stem, fragrant with open petals.'],
        ru: ['Садовая роза', 'Поштучно, ароматная, с раскрытыми лепестками.'],
      }),
      product(S, 'b_serum', 'b_skin', 149, im(88, 85), {
        es: ['Sérum facial', 'Ácido hialurónico y aceite de rosa mosqueta. 30 ml.'],
        he: ['סרום פנים', 'חומצה היאלורונית ושמן ורדים. 30 מ״ל.'],
        en: ['Face Serum', 'Hyaluronic acid and rosehip oil. 30 ml.'],
        ru: ['Сыворотка для лица', 'Гиалуроновая кислота и масло шиповника. 30 мл.'],
      }, { tags: ['organic', 'vegan'], compareAtAgorot: 17900, featured: true }),
      product(S, 'b_kit', 'b_skin', 289, im(85, 89), {
        es: ['Kit rutina diaria', 'Limpiador, tónico, sérum y crema en una caja de regalo.'],
        he: ['ערכת שגרה יומית', 'תכשיר ניקוי, טונר, סרום וקרם בקופסת מתנה.'],
        en: ['Daily Ritual Kit', 'Cleanser, toner, serum and cream in a gift box.'],
        ru: ['Набор для ежедневного ухода', 'Очищающее средство, тоник, сыворотка и крем в подарочной коробке.'],
      }, { tags: ['popular'] }),
      product(S, 'b_cream', 'b_skin', 129, im(89, 88), {
        es: ['Crema hidratante', 'Manteca de karité y aloe. Para todo tipo de piel.'],
        he: ['קרם לחות', 'חמאת שיאה ואלוורה. לכל סוגי העור.'],
        en: ['Moisturizer', 'Shea butter and aloe. For every skin type.'],
        ru: ['Увлажняющий крем', 'Масло ши и алоэ. Для всех типов кожи.'],
      }, { tags: ['vegan'] }),
      product(S, 'b_palette', 'b_skin', 119, im(87, 86), {
        es: ['Paleta de sombras', 'Nueve tonos tierra, mates y satinados.'],
        he: ['פלטת צלליות', 'תשעה גווני אדמה, מט וסאטן.'],
        en: ['Eyeshadow Palette', 'Nine earthy shades, matte and satin.'],
        ru: ['Палетка теней', 'Девять землистых оттенков, матовые и сатиновые.'],
      }, { tags: ['new'] }),
      product(S, 'b_brushes', 'b_skin', 99, im(86, 87), {
        es: ['Set de pinceles', 'Cinco pinceles de fibra suave con estuche.'],
        he: ['סט מברשות', 'חמש מברשות בסיבים רכים עם נרתיק.'],
        en: ['Brush Set', 'Five soft-fiber brushes with a case.'],
        ru: ['Набор кистей', 'Пять кистей из мягкого ворса с футляром.'],
      }, { tags: ['handmade'] }),
    ]),
  },
};

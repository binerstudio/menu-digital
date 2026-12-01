import type { ImageAsset } from '@/domain/types';
import type { SeedBusiness } from './index';
import { unsplash } from './images';

const img = (...ids: string[]): ImageAsset[] => ids.map((id, i) => ({ id: `ember_${id}_${i}`, url: unsplash(id) }));

/** Negocio de prueba 2: hamburguesería oscura, SIN categorías. Escrito en inglés, abre en hebreo. */
export const ember: SeedBusiness = {
  demoOwnerEmail: 'ember@demo.menu',
  business: {
    id: 'biz_ember',
    slug: 'ember',
    domains: ['ember.example'],
    sourceLocale: 'en',
    defaultLocale: 'he',
    enabledLocales: ['he', 'en', 'ru', 'es'],
  },
  menu: {
    branding: {
      name: 'EMBER',
      logo: { id: 'ember_logo', url: '/demo/ember-logo.svg' },
      primaryColor: '#E8572A',
      secondaryColor: '#F2C14E',
      mode: 'dark',
    },
    categories: [],
    products: [
      {
        id: 'ember_smash', categoryId: null, sortOrder: 0, soldOut: false, priceAgorot: 6200,
        name: 'Classic Smash', description: 'Two smashed patties, aged cheddar, pickles and house sauce.',
        images: img('1568901346375-23c9450c58cd', '1550547660-d9450f859349', '1571091718767-18b5b1457add'),
        translations: {
          he: { name: 'קלאסיק סמאש', description: 'שתי קציצות סמאש, צ׳דר מיושן, חמוצים ורוטב הבית.' },
          ru: { name: 'Классик смэш', description: 'Две котлеты смэш, выдержанный чеддер, пикули и фирменный соус.' },
          es: { name: 'Smash clásica', description: 'Dos medallones smash, cheddar añejo, pepinillos y salsa de la casa.' },
        },
      },
      {
        id: 'ember_truffle', categoryId: null, sortOrder: 1, soldOut: false, priceAgorot: 7800,
        name: 'Black Truffle', description: 'Wagyu blend, truffle aioli, caramelized onions on brioche.',
        images: img('1561758033-d89a9ad46330', '1551782450-a2132b4ba21d'),
        translations: {
          he: { name: 'בלאק טראפל', description: 'תערובת וואגיו, איולי כמהין ובצל מקורמל בלחמניית בריוש.' },
          ru: { name: 'Чёрный трюфель', description: 'Смесь вагю, трюфельный айоли и карамелизированный лук на бриоши.' },
          es: { name: 'Trufa negra', description: 'Blend de wagyu, alioli de trufa y cebolla caramelizada en brioche.' },
        },
      },
      {
        id: 'ember_chicken', categoryId: null, sortOrder: 2, soldOut: false, priceAgorot: 5800,
        name: 'Crispy Chicken', description: 'Buttermilk fried chicken, crunchy slaw and spicy mayo.',
        images: img('1606755962773-d324e0a13086', '1550547660-d9450f859349'),
        translations: {
          he: { name: 'קריספי צ׳יקן', description: 'עוף פריך מטוגן, סלט כרוב ומיונז חריף.' },
          ru: { name: 'Хрустящая курица', description: 'Курица в пахте, хрустящий коул-слоу и острый майонез.' },
          es: { name: 'Pollo crocante', description: 'Pollo frito crocante, ensalada de repollo y mayonesa picante.' },
        },
      },
      {
        id: 'ember_fries', categoryId: null, sortOrder: 3, soldOut: false, priceAgorot: 2400,
        name: 'Ember Fries', description: 'Double-cooked fries with smoked salt.',
        images: img('1573080496219-bb080dd4f877', '1541592106381-b31e9677c0e5'),
        translations: {
          he: { name: 'צ׳יפס אמבר', description: 'צ׳יפס בבישול כפול עם מלח מעושן.' },
          ru: { name: 'Картофель Ember', description: 'Картофель фри двойной обжарки с копчёной солью.' },
          es: { name: 'Papas Ember', description: 'Papas fritas de doble cocción con sal ahumada.' },
        },
      },
      {
        id: 'ember_rings', categoryId: null, sortOrder: 4, soldOut: true, priceAgorot: 2600,
        name: 'Onion Rings', description: 'Beer-battered onion rings with chipotle dip.',
        images: img('1639024471283-03518883512d', '1573080496219-bb080dd4f877'),
        translations: {
          he: { name: 'טבעות בצל', description: 'טבעות בצל בבלילת בירה עם מטבל צ׳יפוטלה.' },
          ru: { name: 'Луковые кольца', description: 'Луковые кольца в пивном кляре с соусом чипотле.' },
          es: { name: 'Aros de cebolla', description: 'Aros de cebolla rebozados en cerveza con dip de chipotle.' },
        },
      },
      {
        id: 'ember_shake', categoryId: null, sortOrder: 5, soldOut: false, priceAgorot: 2800,
        name: 'Vanilla Shake', description: 'Madagascar vanilla, whole milk and whipped cream.',
        images: img('1572490122747-3968b75cc699', '1579954115545-a95591f28bfc'),
        translations: {
          he: { name: 'מילקשייק וניל', description: 'וניל מדגסקר, חלב מלא וקצפת.' },
          ru: { name: 'Ванильный шейк', description: 'Мадагаскарская ваниль, цельное молоко и взбитые сливки.' },
          es: { name: 'Batido de vainilla', description: 'Vainilla de Madagascar, leche entera y crema batida.' },
        },
      },
    ],
  },
};

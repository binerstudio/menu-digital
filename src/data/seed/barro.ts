import { LOCALES } from '@/domain/types';
import type { SeedBusiness } from './index';
import { cat1, demoActions, imgs, photos, photoUrl, prod1, withOrder } from './build';

const P = {
  wheel: '1493106641515-6b5631de4bb9', shelves: '1513519245088-0e12902e5a38', darkvases: '1565193566173-7a0ee3dbe261',
  plates: '1578749556568-bc2c40e68b61', branch: '1581783342308-f792dbdd27c5', cupsStack: '1590422749897-47036da0b0ff',
  pot: '1603204077779-bed963ea7d0e', glazed: '1605883705077-8d3d3cebe78c', cups: '1610701596007-11502861dcfa',
  table: '1610701596061-2ecf227e85b2', white: '1612196808214-b8e1d6145a8c', long: '1618221195710-dd6b41faaea6',
};
const clay = (...k: (keyof typeof P)[]) => photos('barro', ...k.map((x) => P[x]));
const im = (...n: number[]) => imgs('barro', ...n);

/** Menú gemelo de la página Barro (estilo "Revista"): café del taller y piezas a la venta. En español, como su página. */
export const barro: SeedBusiness = {
  demoOwnerEmail: 'barro@demo.rosenstudio',
  business: { id: 'biz_barro', slug: 'barro', domains: [], sourceLocale: 'es', defaultLocale: 'he', enabledLocales: [...LOCALES] },
  menu: {
    branding: {
      name: 'Barro',
      logo: null,
      cover: { id: 'barro_cover', url: photoUrl(P.long) },
      paletteId: 'custom', primaryColor: '#B4532A', secondaryColor: '#2F3B30', mode: 'light', typeStyle: 'editorial', layout: 'magazine',
      pair: { template: 'editorial', bg: '#F1EBE1', ink: '#1D1A16' },
    },
    languages: { enabled: [...LOCALES], primary: 'es' },
    info: {
      tagline: 'Café de especialidad, cocina de mercado y las piezas que salen de nuestro horno.',
      announcement: 'Todo lo que se sirve acá se sirve en vajilla hecha en el taller.',
      address: 'Florentin 12, Tel Aviv',
      mapsUrl: 'https://maps.google.com/?q=Florentin+12+Tel+Aviv',
      phone: '+972 3-555-0166', whatsapp: '+972 54-555-0166', instagram: 'barro.taller',
      reviewsUrl: 'https://www.google.com/maps/search/?api=1&query=Florentin%2012%2C%20Tel%20Aviv',
      hours: [
        { open: '08:00', close: '19:00' }, { open: '08:00', close: '19:00' }, { open: '08:00', close: '19:00' },
        { open: '08:00', close: '19:00' }, { open: '08:00', close: '20:00' }, { open: '08:00', close: '15:00' }, null,
      ],
    },
    actions: demoActions({ order: { allProducts: true }, booking: { allProducts: false, showOnHome: true, label: 'Reservar una clase' } }),
    categories: [
      cat1('b_coffee', 'Café de especialidad', 0),
      cat1('b_drinks', 'Té y otras bebidas', 1),
      cat1('b_bakery', 'Horno dulce', 2),
      cat1('b_kitchen', 'Cocina de mercado', 3),
      cat1('b_pieces', 'Piezas del taller', 4),
    ],
    products: withOrder([
      prod1('b_flat', 'b_coffee', 16, im(1, 0), ['Flat white', 'Doble ristretto con leche texturizada, en taza de gres esmaltada.'], { featured: true, tags: ['popular'] }),
      prod1('b_esp', 'b_coffee', 11, im(56), ['Espresso', 'Blend de Etiopía y Brasil, notas de cacao y frutos rojos.'], {}),
      prod1('b_cap', 'b_coffee', 15, im(58), ['Cappuccino', 'Espuma sedosa y canela, si la querés.'], {}),
      prod1('b_v60', 'b_coffee', 19, im(55, 59), ['Filtrado V60', 'Origen único que cambia cada semana. Preguntá cuál tenemos hoy.'], { tags: ['recommended'] }),
      prod1('b_iced', 'b_coffee', 17, im(4), ['Latte frío', 'Espresso sobre hielo y leche fría.'], {}),
      prod1('b_tea', 'b_drinks', 14, [], ['Té de la casa', 'Hojas sueltas: verde, negro con bergamota o rooibos.'], {}),
      prod1('b_lemon', 'b_drinks', 15, im(14), ['Limonada con menta', 'Exprimida en el momento, con poco azúcar.'], {}),
      prod1('b_oj', 'b_drinks', 16, im(71), ['Jugo de naranja', 'Naranjas de temporada, recién exprimidas.'], {}),
      prod1('b_croissant', 'b_bakery', 14, im(10), ['Croissant de manteca', 'Hojaldrado durante tres días. Sale del horno a las 8.'], { featured: true }),
      prod1('b_cheese', 'b_bakery', 26, im(13), ['Tarta de queso', 'Al estilo vasco, tostada por arriba y cremosa adentro.'], {}),
      prod1('b_choco', 'b_bakery', 24, im(12), ['Torta de chocolate', 'Chocolate amargo, sin harina.'], { tags: ['glutenFree'] }),
      prod1('b_cookie', 'b_bakery', 10, im(39), ['Galleta de avena', 'Con chips de chocolate y sal marina.'], {}),
      prod1('b_shak', 'b_kitchen', 52, im(5), ['Shakshuka del taller', 'Tomates asados, huevos, feta y pan de masa madre.'], { tags: ['vegetarian'] }),
      prod1('b_avo', 'b_kitchen', 44, im(6), ['Tostada de palta', 'Palta, limón, rabanitos y semillas tostadas.'], { tags: ['vegan'] }),
      prod1('b_bowl', 'b_kitchen', 56, im(32), ['Bowl de mercado', 'Granos, verduras asadas, hummus y huevo marinado.'], { featured: true }),
      prod1('b_pasta', 'b_kitchen', 58, im(42), ['Pasta del día', 'Pasta fresca con lo que trae el mercado esa mañana.'], {}),
      prod1('b_mug', 'b_pieces', 85, clay('cups', 'cupsStack'), ['Taza Arena', 'Gres esmaltado a mano, 300 ml. Cada una es distinta.'], { featured: true, tags: ['handmade'] }),
      prod1('b_plate', 'b_pieces', 120, clay('glazed', 'plates'), ['Plato playo', 'Esmalte de ceniza, 27 cm. Apto lavavajillas.'], { tags: ['handmade'] }),
      prod1('b_vase', 'b_pieces', 240, clay('white', 'branch'), ['Jarrón Blanco', 'Torneado y bruñido, 28 cm de alto.'], {}),
      prod1('b_pot', 'b_pieces', 140, clay('pot'), ['Maceta con plato', 'Terracota sin esmaltar, respira como debe.'], {}),
      prod1('b_set', 'b_pieces', 680, clay('table', 'plates'), ['Set de vajilla para 4', 'Platos, cuencos y tazas a juego, hechos por encargo.'], { soldOut: true }),
    ]),
  },
};

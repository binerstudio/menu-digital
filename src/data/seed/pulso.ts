import { LOCALES } from '@/domain/types';
import type { SeedBusiness } from './index';
import { cat1, demoActions, imgs, photos, photoUrl, prod1, withOrder } from './build';

const P = {
  bar: '1517836357463-d25dfeac3438', ropes: '1599058917212-d750089bc07e', room: '1540497077202-7c8a3999166f',
  personal: '1594737625785-a6cbdabd333c', kettle: '1517963879433-6ad2b056d712', dumbbell: '1534438327276-14e5300c3a48',
  rack: '1576678927484-cc907957088c', bands: '1584735935682-2f2b69dff9d2',
};
const gym = (...k: (keyof typeof P)[]) => photos('pulso', ...k.map((x) => P[x]));
const im = (...n: number[]) => imgs('pulso', ...n);

/** Menú gemelo de la página Pulso (estilo "Neón"): barra de batidos, comida, suplementos y pases. En español, como su página. */
export const pulso: SeedBusiness = {
  demoOwnerEmail: 'pulso@demo.rosenstudio',
  business: { id: 'biz_pulso', slug: 'pulso', domains: [], sourceLocale: 'es', defaultLocale: 'he', enabledLocales: [...LOCALES] },
  menu: {
    branding: {
      name: 'Pulso',
      logo: null,
      cover: { id: 'pulso_cover', url: photoUrl(P.room) },
      paletteId: 'custom', primaryColor: '#C8FF3E', secondaryColor: '#7C5CFF', mode: 'dark', typeStyle: 'bold', layout: 'neon',
      pair: { template: 'futurist', bg: '#0A0B0D', ink: '#ECEFF3' },
    },
    languages: { enabled: [...LOCALES], primary: 'es' },
    info: {
      tagline: 'Fuel bar del lab: batidos, comida para rendir, suplementos y pases.',
      announcement: 'Mostrá tu pase en la barra: 10% en batidos después de entrenar.',
      address: 'HaArba\'a 21, Tel Aviv',
      mapsUrl: 'https://maps.google.com/?q=HaArbaa+21+Tel+Aviv',
      phone: '+972 3-555-0171', whatsapp: '+972 52-555-0171', instagram: 'pulso.lab',
      reviewsUrl: 'https://www.google.com/maps/search/?api=1&query=HaArbaa%2021%2C%20Tel%20Aviv',
      hours: [
        { open: '06:00', close: '23:00' }, { open: '06:00', close: '23:00' }, { open: '06:00', close: '23:00' },
        { open: '06:00', close: '23:00' }, { open: '06:00', close: '21:00' }, { open: '08:00', close: '15:00' }, null,
      ],
    },
    actions: demoActions({ order: { allProducts: true }, contact: { allProducts: false, showOnHome: true, label: 'Pedir una clase de prueba' } }),
    categories: [
      cat1('x_shakes', 'Batidos', 0),
      cat1('x_food', 'Comida', 1),
      cat1('x_boost', 'Café y shots', 2),
      cat1('x_supps', 'Suplementos', 3),
      cat1('x_pass', 'Pases y planes', 4),
      cat1('x_merch', 'Merch', 5),
    ],
    products: withOrder([
      prod1('x_berry', 'x_shakes', 32, im(81, 51), ['Berry Rush', 'Frutos rojos, whey de vainilla, yogur griego y avena. 32 g de proteína.'], { featured: true, tags: ['popular'] }),
      prod1('x_choco', 'x_shakes', 34, im(25, 26), ['Choco Power', 'Cacao, banana, mantequilla de maní y whey de chocolate. 35 g de proteína.'], { featured: true }),
      prod1('x_straw', 'x_shakes', 32, im(26, 25), ['Recovery rosa', 'Frutilla, colágeno, leche de almendras y dátiles. Ideal después de entrenar.'], { tags: ['new'] }),
      prod1('x_vegan', 'x_shakes', 33, im(81), ['Green Plant', 'Proteína de arveja, espinaca, mango y leche de avena. 100% vegetal.'], { tags: ['vegan'] }),
      prod1('x_bowl', 'x_food', 54, im(32, 29), ['Bowl proteico', 'Pollo grillado, quinoa, palta, garbanzos y salsa de yogur.'], { featured: true }),
      prod1('x_salmon', 'x_food', 62, im(9, 31), ['Salmón y arroz', 'Salmón al horno, arroz integral y verduras al vapor.'], {}),
      prod1('x_toast', 'x_food', 38, im(6, 7), ['Tostada de palta', 'Pan de masa madre, palta, huevo poché y semillas.'], {}),
      prod1('x_pancakes', 'x_food', 36, im(30, 49), ['Pancakes proteicos', 'Avena, claras y whey, con frutos rojos y yogur.'], {}),
      prod1('x_granola', 'x_food', 29, im(8), ['Yogur y granola', 'Yogur griego, granola casera sin azúcar y miel.'], { tags: ['vegetarian'] }),
      prod1('x_espresso', 'x_boost', 12, im(56), ['Espresso doble', 'El pre-entreno de siempre.'], {}),
      prod1('x_cold', 'x_boost', 16, im(4), ['Cold brew', 'Extracción en frío de 18 horas, sin azúcar.'], {}),
      prod1('x_shot', 'x_boost', 10, im(14), ['Shot cítrico', 'Jengibre, limón y cúrcuma. Despierta todo.'], {}),
      prod1('x_whey', 'x_supps', 189, [], ['Whey isolate 1 kg', 'Vainilla o chocolate. 27 g de proteína por porción.'], {
        opts: [{ id: 'wv', price: 189, label: 'Vainilla' }, { id: 'wc', price: 189, label: 'Chocolate' }],
      }),
      prod1('x_crea', 'x_supps', 99, [], ['Creatina 300 g', 'Monohidrato micronizado, sin sabor.'], {}),
      prod1('x_elec', 'x_supps', 69, [], ['Electrolitos x20', 'Sobres para mezclar con agua, sabor limón.'], {}),
      prod1('x_bars', 'x_supps', 54, [], ['Barritas x6', 'Barritas de proteína con 20 g cada una.'], { compareAtAgorot: 66_00 }),
      prod1('x_single', 'x_pass', 70, gym('bar'), ['Clase suelta', 'Cualquier clase del horario: fuerza, HIIT o movilidad.'], {}),
      prod1('x_ten', 'x_pass', 590, gym('ropes'), ['Pase de 10 clases', 'Válido por 3 meses, para usar en cualquier horario.'], {}),
      prod1('x_month', 'x_pass', 390, gym('room', 'rack'), ['Mensual ilimitado', 'Todas las clases y la sala libre, todos los días.'], { featured: true, tags: ['recommended'] }),
      prod1('x_pt', 'x_pass', 320, gym('personal'), ['Personal 1:1', 'Sesión privada con plan propio y objetivos medibles.'], {}),
      prod1('x_tee', 'x_merch', 89, [], ['Remera Pulso', 'Algodón técnico, negra con logo lima.'], {
        opts: [{ id: 'ts', price: 89, label: 'S' }, { id: 'tm', price: 89, label: 'M' }, { id: 'tl', price: 89, label: 'L' }],
      }),
      prod1('x_bottle', 'x_merch', 59, [], ['Botella 750 ml', 'Acero inoxidable, mantiene el frío 24 horas.'], {}),
      prod1('x_towel', 'x_merch', 45, [], ['Toalla de microfibra', 'Liviana y de secado rápido.'], {}),
    ]),
  },
};

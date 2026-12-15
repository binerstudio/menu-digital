import { LOCALES } from '@/domain/types';
import type { SeedBusiness } from './index';
import { cat1, demoActions, photos, photoUrl, prod1, withOrder } from './build';

const P = {
  stones: '1600334129128-685c5582fd35', facial: '1616394584738-fc6e612e71b9', massage: '1519823551278-64ac92734fb1',
  flowers: '1544161515-4ab6ce6db874', feet: '1519415510236-718bdfcd89c8', consult: '1552693673-1bf958298935',
  water: '1560750588-73207b1ef5b8', bath: '1507652313519-d4e9174996dd', beauty: '1600948836101-f9ffda59d250',
  cabin: '1584622650111-993a426fbf0a', oils: '1515377905703-c4788e51af15', serum: '1540555700478-4be289fbecef',
  cosmetic: '1571875257727-256c39da42af', cream: '1620916566398-39f1143ab7be', breath: '1544367567-0f2fcb009e0b',
};
const im = (...k: (keyof typeof P)[]) => photos('aurea', ...k.map((x) => P[x]));

/** Menú gemelo de la página Aurea (estilo "Cine"): carta de rituales. Escrito en español, como su página. */
export const aurea: SeedBusiness = {
  demoOwnerEmail: 'aurea@demo.rosenstudio',
  business: { id: 'biz_aurea', slug: 'aurea', domains: [], sourceLocale: 'es', defaultLocale: 'he', enabledLocales: [...LOCALES] },
  menu: {
    branding: {
      name: 'Aurea',
      logo: null,
      cover: { id: 'aurea_cover', url: photoUrl(P.water) },
      paletteId: 'custom', primaryColor: '#C9A979', secondaryColor: '#7A5C3E', mode: 'dark', typeStyle: 'editorial', layout: 'cinema',
      pair: { template: 'cinematic', bg: '#0E0C0A', ink: '#F2ECE3' },
    },
    languages: { enabled: [...LOCALES], primary: 'es' },
    info: {
      tagline: 'Carta de rituales de cuerpo y rostro. Cada uno empieza con una breve consulta.',
      announcement: 'Tarjetas de regalo para cualquier ritual, válidas por 12 meses.',
      address: 'Sderot Rothschild 88, Tel Aviv',
      mapsUrl: 'https://maps.google.com/?q=Rothschild+88+Tel+Aviv',
      phone: '+972 3-555-0188', whatsapp: '+972 52-555-0188', instagram: 'aurea.spa',
      reviewsUrl: 'https://www.google.com/maps/search/?api=1&query=Sderot%20Rothschild%2088%2C%20Tel%20Aviv',
      hours: [
        { open: '09:00', close: '21:00' }, { open: '09:00', close: '21:00' }, { open: '09:00', close: '21:00' },
        { open: '09:00', close: '21:00' }, { open: '09:00', close: '22:00' }, { open: '08:00', close: '14:00' }, null,
      ],
    },
    actions: demoActions({ appointment: { allProducts: true, showOnHome: true, label: 'Reservar un ritual' } }),
    categories: [
      cat1('a_rituals', 'Rituales de autor', 0),
      cat1('a_face', 'Faciales', 1),
      cat1('a_body', 'Masajes', 2),
      cat1('a_hands', 'Manos y pies', 3),
      cat1('a_med', 'Medicina estética', 4),
      cat1('a_shop', 'Botica de la casa', 5),
    ],
    products: withOrder([
      prod1('a_ritual', 'a_rituals', 890, im('stones', 'oils'), ['Ritual Aurea', 'Exfoliación de sales, masaje con piedras calientes y facial hidratante de oro. 120 minutos.'], { featured: true, tags: ['recommended'] }),
      prod1('a_couple', 'a_rituals', 1290, im('flowers', 'bath'), ['Ritual en pareja', 'Suite privada con baño de inmersión, masaje simultáneo y té de cierre para dos. 90 minutos.'], { featured: true }),
      prod1('a_deadsea', 'a_rituals', 690, im('bath', 'water'), ['Ritual Mar Muerto', 'Envoltura de barro mineral, baño de sales y masaje relajante. 100 minutos.'], {}),
      prod1('a_moon', 'a_rituals', 750, im('breath', 'cabin'), ['Ritual de luna', 'Solo los jueves de noche: respiración guiada, masaje lento y sala de descanso. 90 minutos.'], { tags: ['limited'] }),
      prod1('a_glow', 'a_face', 520, im('facial'), ['Facial luminosidad', 'Limpieza profunda, vitamina C y radiofrecuencia suave. 75 minutos.'], { tags: ['popular'] }),
      prod1('a_gold', 'a_face', 640, im('serum', 'facial'), ['Facial de oro 24k', 'Máscara de oro, masaje facial esculpido y sérum de la casa. 80 minutos.'], { featured: true }),
      prod1('a_calm', 'a_face', 450, im('cream'), ['Facial calma', 'Para pieles sensibles: activos suaves, frío y mucha hidratación. 60 minutos.'], {}),
      prod1('a_clean', 'a_face', 380, im('beauty'), ['Limpieza profunda', 'Extracción cuidadosa, peeling enzimático y máscara purificante. 50 minutos.'], {}),
      prod1('a_deep', 'a_body', 380, im('massage'), ['Masaje profundo', 'Presión firme para espalda, cuello y piernas cansadas.'], {
        opts: [{ id: 'd60', price: 380, label: '60 minutos' }, { id: 'd90', price: 520, label: '90 minutos' }],
      }),
      prod1('a_stones', 'a_body', 460, im('stones'), ['Piedras calientes', 'Basalto tibio y aceites prensados en frío. 75 minutos.'], { featured: true }),
      prod1('a_aroma', 'a_body', 360, im('oils'), ['Relajante aromático', 'Movimientos largos con aceites de lavanda y naranja. 60 minutos.'], {}),
      prod1('a_lymph', 'a_body', 420, im('cabin'), ['Drenaje linfático', 'Técnica manual suave para piernas livianas. 60 minutos.'], {}),
      prod1('a_spa', 'a_hands', 290, im('feet'), ['Manos y pies spa', 'Baño de flores, exfoliación, masaje y esmaltado semipermanente. 60 minutos.'], {}),
      prod1('a_pedi', 'a_hands', 220, im('feet'), ['Pedicura de spa', 'Baño tibio, tratamiento de durezas y esmaltado. 50 minutos.'], {}),
      prod1('a_mani', 'a_hands', 180, [], ['Manicura rusa', 'Cutículas en seco con torno y esmaltado prolijo. 60 minutos.'], {}),
      prod1('a_consult', 'a_med', 250, im('consult'), ['Consulta médica', 'Evaluación personalizada con la Dra. Tamar Levi. Se descuenta del tratamiento. 30 minutos.'], {}),
      prod1('a_botox', 'a_med', 1200, [], ['Toxina botulínica', 'Líneas de expresión de frente y ojos, con control a las dos semanas.'], {
        opts: [{ id: 'b1', price: 1200, label: '1 zona' }, { id: 'b3', price: 2400, label: '3 zonas' }],
      }),
      prod1('a_filler', 'a_med', 1600, [], ['Ácido hialurónico', 'Labios, pómulos o surco, con resultado natural.'], {}),
      prod1('a_laser', 'a_med', 900, im('cabin'), ['Láser de rejuvenecimiento', 'Textura, manchas y poros en una sesión de 45 minutos.'], {}),
      prod1('a_serum', 'a_shop', 340, im('serum'), ['Sérum de oro', 'El de nuestro facial insignia, 30 ml.'], { featured: true, tags: ['handmade'] }),
      prod1('a_oil', 'a_shop', 190, im('oils'), ['Aceite de la casa', 'Lavanda, naranja y almendras dulces, 100 ml.'], {}),
      prod1('a_night', 'a_shop', 280, im('cream'), ['Crema de noche', 'Reparadora con péptidos y manteca de karité, 50 ml.'], {}),
      prod1('a_salts', 'a_shop', 120, im('cosmetic'), ['Sales del Mar Muerto', 'Para un baño en casa como en Aurea, 500 g.'], {}),
      prod1('a_gift', 'a_shop', 300, [], ['Tarjeta de regalo', 'Para cualquier ritual, válida por 12 meses.'], {
        opts: [{ id: 'g300', price: 300, label: '₪ 300' }, { id: 'g500', price: 500, label: '₪ 500' }, { id: 'g890', price: 890, label: 'Ritual Aurea' }],
      }),
    ]),
  },
};

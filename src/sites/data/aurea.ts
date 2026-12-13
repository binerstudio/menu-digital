import type { SiteContent, SiteRecord } from '../types';
import { u } from './photos';

/** Demo 1 · Plantilla cinemática: spa y estética de alta gama. */
export const aurea: SiteRecord = {
  id: 'site_aurea',
  slug: 'aurea',
  businessId: 'biz_aurea',
  // Los ids de cada elemento los completa normalizeSite (las traducciones se guardan por id).
  content: ({
    template: 'cinematic',
    brand: {
      name: 'Aurea',
      tagline: 'Spa & Estética',
      description: 'Rituales de spa, faciales de autor y medicina estética en una casa silenciosa del bulevar Rothschild.',
      colors: { primary: '#C9A979', secondary: '#7A5C3E', background: '#0E0C0A', text: '#F2ECE3' },
    },
    contact: {
      phone: '+972 3-555-0188',
      whatsapp: '+972 52-555-0188',
      whatsappMessage: 'Hola Aurea, quisiera reservar un ritual.',
      email: 'hola@aurea-spa.co.il',
      instagram: 'aurea.spa',
      facebook: 'aurea.spa',
      address: 'Sderot Rothschild 88, Tel Aviv',
      city: 'Tel Aviv',
      reviewsUrl: 'https://www.google.com/maps/search/?api=1&query=Sderot%20Rothschild%2088%2C%20Tel%20Aviv',
      rating: 4.9,
      reviewCount: 1284,
    },
    hours: [
      { open: '09:00', close: '21:00' }, { open: '09:00', close: '21:00' }, { open: '09:00', close: '21:00' },
      { open: '09:00', close: '21:00' }, { open: '09:00', close: '22:00' }, { open: '08:00', close: '14:00' }, null,
    ],
    // Ejemplo de conexión con un menú/catálogo existente: en la demo lleva al catálogo de Botánica.
    header: { showNav: true, showLanguages: true, cta: { label: 'Reservar', action: 'whatsapp', visible: true } },
    footer: { showHours: true, text: 'Rituales de autor desde 2014.', links: [] },
    languages: { enabled: ['he', 'es', 'en', 'ru', 'fr', 'ar'], primary: 'es' },
    design: {},
    catalog: { enabled: true, label: 'Ver productos', menuSlug: 'botanica' },
    seo: { title: 'Aurea · Spa & Estética en Tel Aviv', description: 'Rituales de spa, faciales de autor y medicina estética en Rothschild 88, Tel Aviv.' },
    sections: [
      {
        id: 'inicio', type: 'hero',
        eyebrow: 'Spa & Estética · Tel Aviv',
        title: 'El lujo de detener el tiempo',
        subtitle: 'Rituales de cuerpo y rostro diseñados a medida, en nueve cabinas privadas donde lo único que importa sos vos.',
        images: [
          { src: u('1515377905703-c4788e51af15'), alt: 'Aceites de la casa sobre las manos' },
          { src: u('1560750588-73207b1ef5b8'), alt: 'Patio de agua con plantas' },
          { src: u('1600334129128-685c5582fd35'), alt: 'Masaje con piedras calientes' },
        ],
        primary: { label: 'Reservar un ritual', action: 'whatsapp' },
        secondary: { label: 'Descubrir los rituales', action: 'section', target: 'rituales' },
      },
      {
        id: 'casa', type: 'about', nav: 'La casa',
        eyebrow: 'Nuestra filosofía',
        title: 'Una casa pensada para el silencio',
        paragraphs: [
          'Aurea nació en 2014 con una idea simple: que una hora de cuidado se sienta como un viaje. Por eso no hay música alta, ni apuro, ni dos clientes en la misma sala.',
          'Trabajamos con aceites prensados en frío, sales del Mar Muerto y protocolos que combinan técnicas orientales con dermocosmética clínica.',
        ],
        quote: 'No vendemos tratamientos. Diseñamos el momento exacto que tu cuerpo necesita hoy.',
        signature: 'Dra. Tamar Levi, fundadora',
        images: [
          { src: u('1544367567-0f2fcb009e0b'), alt: 'Respiración al atardecer' },
          { src: u('1620916566398-39f1143ab7be'), alt: 'Crema de la casa' },
        ],
      },
      {
        id: 'cifras', type: 'stats',
        items: [
          { value: 12, label: 'años cuidando de Tel Aviv' },
          { value: 4.9, decimals: 1, label: 'promedio en Google' },
          { value: 18, suffix: ' mil', label: 'rituales realizados' },
          { value: 9, label: 'cabinas privadas' },
        ],
      },
      {
        id: 'rituales', type: 'services', nav: 'Rituales',
        eyebrow: 'Rituales de autor',
        title: 'Elegí cómo querés sentirte',
        intro: 'Cada ritual empieza con una breve consulta para adaptar presión, aromas y productos.',
        cta: 'Reservar este ritual',
        items: [
          { id: 'r1', name: 'Ritual Aurea', detail: '120 min', price: '₪ 890', description: 'Nuestro ritual insignia: exfoliación de sales, masaje con piedras calientes y facial hidratante de oro.', image: { src: u('1600334129128-685c5582fd35'), alt: 'Piedras calientes' } },
          { id: 'r2', name: 'Facial Luminosidad', detail: '75 min', price: '₪ 520', description: 'Limpieza profunda, vitamina C y radiofrecuencia suave para una piel firme y encendida.', image: { src: u('1616394584738-fc6e612e71b9'), alt: 'Tratamiento facial' } },
          { id: 'r3', name: 'Masaje Profundo', detail: '60 / 90 min', price: 'desde ₪ 380', description: 'Descontracturante de presión firme para espalda, cuello y piernas cansadas.', image: { src: u('1519823551278-64ac92734fb1'), alt: 'Masaje' } },
          { id: 'r4', name: 'Ritual en Pareja', detail: '90 min', price: '₪ 1.290', description: 'Suite privada con baño de inmersión, masaje simultáneo y té de cierre para dos.', image: { src: u('1544161515-4ab6ce6db874'), alt: 'Ritual con flores' } },
          { id: 'r5', name: 'Manos & Pies Spa', detail: '60 min', price: '₪ 290', description: 'Baño de flores, exfoliación, masaje y esmaltado semipermanente.', image: { src: u('1519415510236-718bdfcd89c8'), alt: 'Pies spa' } },
          { id: 'r6', name: 'Medicina Estética', detail: 'Consulta 30 min', price: '₪ 250', description: 'Evaluación médica personalizada para tratamientos inyectables y láser.', image: { src: u('1552693673-1bf958298935'), alt: 'Consulta médica estética' } },
        ],
      },
      {
        id: 'visita', type: 'process', nav: 'Tu visita',
        eyebrow: 'Tu visita, paso a paso',
        title: 'Así es un día en Aurea',
        items: [
          { title: 'Reservá', text: 'Escribinos por WhatsApp y elegí ritual, día y horario.' },
          { title: 'Llegá 15 minutos antes', text: 'Te recibimos con bata, pantuflas y un té de hierbas.' },
          { title: 'Consulta breve', text: 'Tu terapeuta ajusta el ritual a lo que tu cuerpo necesita.' },
          { title: 'Tiempo de descanso', text: 'Después, sala de relajación sin límite de tiempo.' },
        ],
      },
      {
        id: 'espacios', type: 'gallery', nav: 'Espacios',
        eyebrow: 'Los espacios',
        title: 'Recorré la casa',
        items: [
          { src: u('1560750588-73207b1ef5b8'), alt: 'Patio de agua con plantas', caption: 'Patio de agua' },
          { src: u('1507652313519-d4e9174996dd'), alt: 'Baño de inmersión', caption: 'Suite de inmersión' },
          { src: u('1600948836101-f9ffda59d250'), alt: 'Sala de belleza', caption: 'Estudio de belleza' },
          { src: u('1584622650111-993a426fbf0a'), alt: 'Cabina clínica', caption: 'Cabina clínica' },
          { src: u('1515377905703-c4788e51af15'), alt: 'Aceites de la casa', caption: 'Aceites de la casa' },
          { src: u('1540555700478-4be289fbecef'), alt: 'Sérum con flores', caption: 'Cosmética propia' },
          { src: u('1571875257727-256c39da42af'), alt: 'Cosmética natural', caption: 'Botica' },
        ],
      },
      {
        id: 'equipo', type: 'team', nav: 'Equipo',
        eyebrow: 'Las manos detrás',
        title: 'Un equipo que escucha',
        items: [
          { name: 'Dra. Tamar Levi', role: 'Directora médica', bio: 'Dermatóloga con 15 años en medicina estética. Diseñó todos nuestros protocolos faciales.', image: { src: u('1573496359142-b8d87734a5a2'), alt: 'Dra. Tamar Levi' } },
          { name: 'Noa Ben-David', role: 'Terapeuta de cuerpo', bio: 'Especialista en masaje tailandés y piedras calientes. La favorita de los rituales en pareja.', image: { src: u('1531123897727-8f129e1688ce'), alt: 'Noa Ben-David' } },
          { name: 'Sofía Mizrahi', role: 'Cosmetóloga', bio: 'Formada en París. Experta en faciales de luminosidad y pieles sensibles.', image: { src: u('1508214751196-bcfd4ca60f91'), alt: 'Sofía Mizrahi' } },
          { name: 'Daniel Katz', role: 'Masajista deportivo', bio: 'Ex fisioterapeuta del Maccabi. Presión firme y técnica impecable.', image: { src: u('1500648767791-00dcc994a43e'), alt: 'Daniel Katz' } },
        ],
      },
      {
        id: 'opiniones', type: 'testimonials',
        eyebrow: 'Lo que dicen',
        title: 'Palabras de quienes vinieron',
        items: [
          { quote: 'Salí flotando. Es el único lugar de Tel Aviv donde realmente me desconecto.', name: 'Maya R.', detail: 'Ritual Aurea', rating: 5 },
          { quote: 'El facial de luminosidad cambió mi piel en una sola sesión. La atención es de otro nivel.', name: 'Laura G.', detail: 'Facial Luminosidad', rating: 5 },
          { quote: 'Le regalé el ritual en pareja a mi esposa y ahora vamos cada aniversario.', name: 'Ariel S.', detail: 'Ritual en Pareja', rating: 5 },
          { quote: 'Detalles por todos lados: el té, las toallas tibias, el silencio. Vale cada shekel.', name: 'Dana K.', detail: 'Masaje Profundo', rating: 5 },
        ],
      },
      {
        id: 'resenas', type: 'reviews',
        title: '¿Ya nos visitaste?',
        text: 'Tu opinión nos ayuda a seguir mejorando y a que más personas descubran Aurea.',
        button: 'Dejanos tu reseña',
      },
      {
        id: 'preguntas', type: 'faq', nav: 'Preguntas',
        eyebrow: 'Antes de venir',
        title: 'Preguntas frecuentes',
        items: [
          { q: '¿Necesito reservar con anticipación?', a: 'Sí. Recomendamos reservar con 48 horas para fines de semana. Para el mismo día, escribinos por WhatsApp y te decimos qué hay disponible.' },
          { q: '¿Qué tengo que traer?', a: 'Nada. Te damos bata, pantuflas, toallas y todos los productos. Si venís a la sala de agua, podés traer traje de baño.' },
          { q: '¿Puedo regalar un ritual?', a: 'Sí, tenemos tarjetas de regalo digitales y físicas con validez de 12 meses para cualquier ritual.' },
          { q: '¿Hay rituales para embarazadas?', a: 'Sí, a partir del segundo trimestre, con camilla adaptada y aceites seguros. Avisanos al reservar.' },
          { q: '¿Cuál es la política de cancelación?', a: 'Podés cambiar o cancelar sin costo hasta 24 horas antes de tu horario.' },
          { q: '¿Hay estacionamiento?', a: 'Sí, a 50 metros, en el estacionamiento de Rothschild 82, con descuento para clientes.' },
        ],
      },
      { id: 'visitanos', type: 'location', nav: 'Visitanos', eyebrow: 'Dónde estamos', title: 'Visitanos en Rothschild', text: 'A dos cuadras de Habima, con entrada privada por el jardín.' },
      {
        id: 'reservar', type: 'contact', nav: 'Reservar',
        eyebrow: 'Reservas',
        title: 'Reservá tu ritual',
        text: 'Elegí el ritual y te respondemos por WhatsApp con los horarios disponibles.',
        button: 'Continuar por WhatsApp',
        questions: [{ label: 'Ritual:', options: ['Ritual Aurea', 'Facial Luminosidad', 'Masaje Profundo', 'Ritual en Pareja', 'Manos & Pies Spa', 'Medicina Estética'] }],
      },
    ],
  } as unknown) as SiteContent,
};

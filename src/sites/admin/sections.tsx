/** Editores de cada tipo de sección y secciones nuevas. */
import type { ReactNode } from 'react';
import type { Icon } from '../shared/Icon';
import type {
  ContactQuestion, FaqItem, FeatureItem, GalleryItem, PricingPlan, ProcessItem, ServiceItem, SiteContent, SiteIconName, SiteSection,
  SiteSectionType, StatItem, TeamMember, Testimonial,
} from '../types';
import { SITE_ICONS } from '../types';
import { ButtonEditor, Card, Choice, ImageField, Images, Items, Num, Select, Strings, Text, Toggle } from './ui';
import { useAT } from './i18n';

type IconName = Parameters<typeof Icon>[0]['n'];
export const SECTION_ICON: Record<SiteSectionType, IconName> = {
  hero: 'layout', about: 'heart', stats: 'chart', services: 'sparkle', features: 'star', process: 'list', gallery: 'image',
  team: 'users', testimonials: 'quote', reviews: 'star', faq: 'help', pricing: 'gift', location: 'pin', contact: 'whatsapp',
};
export const SECTION_NAME: Record<SiteSectionType, string> = {
  hero: 'Portada', about: 'Sobre nosotros', stats: 'Estadísticas', services: 'Servicios', features: 'Características y beneficios',
  process: 'Paso a paso', gallery: 'Galería', team: 'Equipo', testimonials: 'Testimonios', reviews: 'Reseñas de Google',
  faq: 'Preguntas frecuentes', pricing: 'Planes y precios', location: 'Ubicación y horarios', contact: 'Contacto',
};
export const SECTION_HELP: Record<SiteSectionType, string> = {
  hero: 'Lo primero que ve el visitante: título, fotos y botones principales.',
  about: 'Quiénes son, su historia y lo que los hace especiales.',
  stats: 'Números que generan confianza (años, clientes, calificación…).',
  services: 'Lo que ofrecen, con foto, precio y botón para consultar por WhatsApp.',
  features: 'Por qué elegirlos: ventajas con un ícono cada una.',
  process: 'Cómo es trabajar con ustedes, en pocos pasos.',
  gallery: 'Fotos del lugar, productos o trabajos. Las destacadas aparecen primero.',
  team: 'Las personas que atienden, con foto y una breve descripción.',
  testimonials: 'Opiniones de clientes.',
  reviews: 'Invitación a dejar una reseña en Google (el enlace se carga en la pestaña Local).',
  faq: 'Respuestas a las dudas más comunes.',
  pricing: 'Planes o paquetes con su precio.',
  location: 'Mapa, dirección y horarios (se completan en la pestaña Local).',
  contact: 'Formulario rápido que arma el mensaje de WhatsApp.',
};

/** Secciones nuevas: con un contenido de ejemplo que el dueño reemplaza (se traduce solo). */
export function newSection(type: SiteSectionType, tr: (es: string) => string = (x) => x): SiteSection {
  const id = `${type}-${Date.now().toString(36)}`;
  const base = { id, visible: true, nav: tr(SECTION_NAME[type]) };
  switch (type) {
    case 'about': return { ...base, type, eyebrow: tr('Sobre nosotros'), title: tr('Nuestra historia'), paragraphs: [tr('Contá acá quiénes son, cómo empezaron y qué los hace especiales.')], images: [] };
    case 'stats': return { ...base, type, nav: undefined, items: [{ id: `${id}-1`, value: 10, label: tr('años de experiencia') }, { id: `${id}-2`, value: 500, suffix: '+', label: tr('clientes felices') }] };
    case 'services': return { ...base, type, eyebrow: tr('Servicios'), title: tr('Lo que hacemos'), cta: tr('Consultar'), items: [{ id: `${id}-1`, name: tr('Nuevo servicio'), description: tr('Describí el servicio en una o dos frases.'), active: true }] };
    case 'features': return { ...base, type, eyebrow: tr('Por qué elegirnos'), title: tr('Lo que nos diferencia'), items: [{ id: `${id}-1`, icon: 'sparkle', title: tr('Atención personalizada'), text: tr('Cada cliente recibe una propuesta a su medida.') }] };
    case 'process': return { ...base, type, eyebrow: tr('Paso a paso'), title: tr('Cómo trabajamos'), items: [{ id: `${id}-1`, title: tr('Contacto'), text: tr('Nos escribís por WhatsApp.') }, { id: `${id}-2`, title: tr('Propuesta'), text: tr('Te enviamos opciones y precios.') }] };
    case 'gallery': return { ...base, type, eyebrow: tr('Galería'), title: tr('Nuestro trabajo'), items: [] };
    case 'team': return { ...base, type, eyebrow: tr('Equipo'), title: tr('Quiénes somos'), items: [] };
    case 'testimonials': return { ...base, type, eyebrow: tr('Opiniones'), title: tr('Lo que dicen nuestros clientes'), items: [{ id: `${id}-1`, quote: tr('Excelente atención, muy recomendable.'), name: tr('Cliente'), rating: 5 }] };
    case 'reviews': return { ...base, type, nav: undefined, title: tr('¿Ya nos visitaste?'), text: tr('Tu opinión nos ayuda a mejorar.'), button: tr('Dejanos tu reseña') };
    case 'faq': return { ...base, type, eyebrow: tr('Preguntas'), title: tr('Preguntas frecuentes'), items: [{ id: `${id}-1`, q: tr('¿Cómo reservo?'), a: tr('Escribinos por WhatsApp y te respondemos enseguida.') }] };
    case 'pricing': return { ...base, type, eyebrow: tr('Planes'), title: tr('Elegí tu plan'), plans: [{ id: `${id}-1`, name: tr('Básico'), price: '₪ 100', period: tr('/ mes'), features: [tr('Beneficio 1'), tr('Beneficio 2')] }] };
    case 'location': return { ...base, type, eyebrow: tr('Dónde estamos'), title: tr('Visitanos'), text: '' };
    case 'contact': return { ...base, type, eyebrow: tr('Contacto'), title: tr('Escribinos'), text: tr('Te respondemos por WhatsApp.'), button: tr('Enviar por WhatsApp'), questions: [] };
    default: return { ...base, type: 'hero', title: tr('Título'), subtitle: '', images: [] };
  }
}

/** Campos que aparecen en casi todas las secciones. */
function Common({ s, set, sections, title = true, intro = true }: { s: SiteSection; set: (p: Partial<SiteSection>) => void; sections: { id: string; label: string }[]; title?: boolean; intro?: boolean }) {
  const t = useAT();
  void sections;
  return (
    <Card title={t('Títulos')}>
      <Text label={t('Antetítulo (texto chico arriba del título)')} value={s.eyebrow} onChange={(v) => set({ eyebrow: v })} maxLength={60} />
      {title && <Text label={t('Título')} value={s.title} onChange={(v) => set({ title: v })} maxLength={120} />}
      {intro && <Text label={t('Texto de introducción')} value={s.intro} onChange={(v) => set({ intro: v })} multiline rows={2} />}
    </Card>
  );
}

export function SectionEditor({ s, site, set, sections }: { s: SiteSection; site: SiteContent; set: (p: Partial<SiteSection>) => void; sections: { id: string; label: string }[] }) {
  const t = useAT();
  const tpl = site.template;
  const body: ReactNode = (() => {
    switch (s.type) {
      case 'hero':
        return (
          <>
            <Card title={t('Textos de la portada')}>
              <Text label={t('Antetítulo')} value={s.eyebrow} onChange={(v) => set({ eyebrow: v })} maxLength={60} />
              <Text label={t('Título principal')} value={s.title} onChange={(v) => set({ title: v })} maxLength={80} hint={tpl === 'futurist' ? t('La primera palabra va arriba y el resto abajo, con las palabras que rotan en el medio.') : undefined} />
              <Text label={t('Descripción')} value={s.subtitle} onChange={(v) => set({ subtitle: v })} multiline rows={3} />
              {tpl === 'futurist' && <Strings label={t('Palabras que rotan')} value={s.words ?? []} onChange={(v) => set({ words: v })} addLabel={t('Agregar palabra')} />}
              {(tpl === 'showcase' || tpl === 'pizza' || tpl === 'bakery') && <Strings label={t('Frases de la cinta debajo de la portada')} value={s.words ?? []} onChange={(v) => set({ words: v })} addLabel={t('Agregar frase')} />}
              {tpl === 'futurist' && <Strings label={t('Etiquetas que giran alrededor de la foto')} value={s.badges ?? []} onChange={(v) => set({ badges: v })} addLabel={t('Agregar etiqueta')} />}
            </Card>
            <Card title={t('Fotos y video')}>
              <Images
                label={tpl === 'cinematic' || tpl === 'service' ? t('Fotos de fondo (se van alternando)') : tpl === 'futurist' ? t('Fotos de la tarjeta 3D (se alternan)') : tpl === 'showcase' ? t('Fotos del estante (se alternan)') : t('Fotos del collage (las 3 primeras)')}
                value={s.images}
                onChange={(v) => set({ images: v })}
                max={tpl === 'editorial' ? 3 : 6}
              />
              {(tpl === 'cinematic' || tpl === 'futurist') && (
                <Text label={t('Video de portada (opcional)')} value={s.video} onChange={(v) => set({ video: v.trim() || undefined })} dir="ltr" placeholder="https://…/video.mp4" hint={t('Enlace directo a un archivo .mp4 o .webm. Si hay video, reemplaza a las fotos (la primera foto se usa mientras carga).')} />
              )}
            </Card>
            <Card title={t('Botones')}>
              <ButtonEditor label={t('Botón principal')} value={s.primary} onChange={(v) => set({ primary: v })} sections={sections} />
              <ButtonEditor label={t('Botón secundario')} value={s.secondary} onChange={(v) => set({ secondary: v })} sections={sections} />
            </Card>
          </>
        );
      case 'about':
        return (
          <>
            <Common s={s} set={set} sections={sections} intro={false} />
            <Card title={t('Texto')}>
              <Strings label={t('Párrafos')} value={s.paragraphs} onChange={(v) => set({ paragraphs: v })} addLabel={t('Agregar párrafo')} multiline />
              <Text label={t('Frase destacada')} value={s.quote} onChange={(v) => set({ quote: v })} multiline rows={2} hint={tpl === 'cinematic' ? t('Se ilumina palabra por palabra al bajar.') : undefined} />
              <Text label={t('Firma de la frase')} value={s.signature} onChange={(v) => set({ signature: v })} />
              <Strings label={t('Datos destacados')} value={s.highlights ?? []} onChange={(v) => set({ highlights: v })} addLabel={t('Agregar dato')} />
            </Card>
            <Card title={t('Fotos')}>
              <Images label={t('Fotos (2 recomendadas)')} value={s.images} onChange={(v) => set({ images: v })} max={3} />
            </Card>
          </>
        );
      case 'stats':
        return (
          <Card title={t('Números')} hint={t('Se animan contando desde cero cuando aparecen en pantalla.')}>
            <Items<StatItem>
              items={s.items}
              onChange={(v) => set({ items: v })}
              title={(it) => `${it.prefix ?? ''}${it.value}${it.suffix ?? ''} · ${it.label}`}
              create={() => ({ id: '', value: 100, label: 'clientes' })}
              addLabel={t('Agregar número')}
              max={6}
              render={(it, up) => (
                <>
                  <div className="sa-grid3">
                    <Text label={t('Antes')} value={it.prefix} onChange={(v) => up({ prefix: v })} maxLength={4} />
                    <Num label={t('Número')} value={it.value} onChange={(v) => up({ value: v })} />
                    <Text label={t('Después')} value={it.suffix} onChange={(v) => up({ suffix: v })} maxLength={8} />
                  </div>
                  <Num label={t('Decimales')} value={it.decimals ?? 0} onChange={(v) => up({ decimals: Math.max(0, Math.min(2, v)) })} min={0} max={2} />
                  <Text label={t('Descripción')} value={it.label} onChange={(v) => up({ label: v })} />
                </>
              )}
            />
          </Card>
        );
      case 'services':
        return (
          <>
            <Common s={s} set={set} sections={sections} />
            <Card title={t('Servicios')} hint={t('Arrastrá para cambiar el orden. Los desactivados no se muestran.')}>
              <Text label={t('Texto del botón de cada servicio (abre WhatsApp)')} value={s.cta} onChange={(v) => set({ cta: v })} maxLength={40} />
              <Items<ServiceItem>
                items={s.items}
                onChange={(v) => set({ items: v })}
                title={(it) => it.name}
                thumb={(it) => it.image?.src ?? ''}
                badge={(it) => (it.active === false ? <em className="sa-badge sa-badge--off">{t('Oculto')}</em> : it.price ? <em className="sa-badge">{it.price}</em> : null)}
                create={() => ({ id: '', name: 'Nuevo servicio', description: '', active: true })}
                addLabel={t('Agregar servicio')}
                render={(it, up) => (
                  <>
                    <Toggle label={t('Visible en la página')} checked={it.active !== false} onChange={(v) => up({ active: v })} />
                    <Text label={t('Nombre')} value={it.name} onChange={(v) => up({ name: v })} maxLength={80} />
                    <Text label={t('Descripción')} value={it.description} onChange={(v) => up({ description: v })} multiline />
                    <div className="sa-grid2">
                      <Text label={t('Precio')} value={it.price} onChange={(v) => up({ price: v })} placeholder="₪ 250" />
                      <Text label={t('Detalle (duración, cupo…)')} value={it.detail} onChange={(v) => up({ detail: v })} />
                    </div>
                    <Text label={t('Categoría (para los filtros)')} value={it.category} onChange={(v) => up({ category: v })} />
                    <Text label={t('Etiquetas (separadas por coma)')} value={(it.tags ?? []).join(', ')} onChange={(v) => up({ tags: v.split(',').map((x) => x.trim()).filter(Boolean) })} />
                    <ImageField label={t('Foto')} value={it.image} onChange={(v) => up({ image: v })} />
                  </>
                )}
              />
            </Card>
          </>
        );
      case 'features':
        return (
          <>
            <Common s={s} set={set} sections={sections} />
            <Card title={t('Características')}>
              <Items<FeatureItem>
                items={s.items}
                onChange={(v) => set({ items: v })}
                title={(it) => it.title}
                create={() => ({ id: '', icon: 'sparkle', title: 'Nueva característica', text: '' })}
                addLabel={t('Agregar característica')}
                max={12}
                render={(it, up) => (
                  <>
                    <Select label={t('Ícono')} value={it.icon ?? 'sparkle'} options={SITE_ICONS.map((i) => ({ value: i, label: i }))} onChange={(v) => up({ icon: v as SiteIconName })} />
                    <Text label={t('Título')} value={it.title} onChange={(v) => up({ title: v })} />
                    <Text label={t('Texto')} value={it.text} onChange={(v) => up({ text: v })} multiline rows={2} />
                  </>
                )}
              />
            </Card>
          </>
        );
      case 'process':
        return (
          <>
            <Common s={s} set={set} sections={sections} intro={false} />
            <Card title={t('Pasos')}>
              <Items<ProcessItem>
                items={s.items}
                onChange={(v) => set({ items: v })}
                title={(it) => it.title}
                thumb={tpl === 'editorial' ? (it) => it.image?.src ?? '' : undefined}
                create={() => ({ id: '', title: 'Nuevo paso', text: '' })}
                addLabel={t('Agregar paso')}
                max={8}
                render={(it, up) => (
                  <>
                    <Text label={t('Título')} value={it.title} onChange={(v) => up({ title: v })} />
                    <Text label={t('Texto')} value={it.text} onChange={(v) => up({ text: v })} multiline rows={2} />
                    {tpl === 'editorial' && <ImageField label={t('Foto del paso')} value={it.image} onChange={(v) => up({ image: v })} />}
                  </>
                )}
              />
            </Card>
          </>
        );
      case 'gallery':
        return (
          <>
            <Common s={s} set={set} sections={sections} intro={false} />
            <Card title={t('Fotos')} hint={t('Marcá con ★ las destacadas: aparecen primero. Arrastrá para ordenar.')}>
              <Items<GalleryItem>
                items={s.items}
                onChange={(v) => set({ items: v })}
                title={(it) => it.caption || it.alt}
                thumb={(it) => it.src}
                badge={(it) => (it.featured ? <em className="sa-badge sa-badge--star">★</em> : null)}
                create={() => ({ id: '', src: '', alt: '' })}
                addLabel={t('Agregar foto')}
                max={40}
                render={(it, up) => (
                  <>
                    <ImageField label={t('Foto')} value={it.src ? it : undefined} removable={false} onChange={(v) => v && up({ src: v.src, alt: v.alt, storageKey: v.storageKey })} />
                    <Toggle label={t('★ Destacada')} checked={!!it.featured} onChange={(v) => up({ featured: v })} />
                    <Text label={t('Título de la foto')} value={it.caption} onChange={(v) => up({ caption: v })} />
                    <Text label={t('Categoría (para los filtros)')} value={it.category} onChange={(v) => up({ category: v })} />
                  </>
                )}
              />
            </Card>
          </>
        );
      case 'team':
        return (
          <>
            <Common s={s} set={set} sections={sections} intro={false} />
            <Card title={t('Personas')}>
              <Items<TeamMember>
                items={s.items}
                onChange={(v) => set({ items: v })}
                title={(it) => it.name}
                thumb={(it) => it.image?.src ?? ''}
                create={() => ({ id: '', name: 'Nombre', role: 'Puesto', bio: '', image: { src: '', alt: '' } })}
                addLabel={t('Agregar persona')}
                max={16}
                render={(it, up) => (
                  <>
                    <Text label={t('Nombre')} value={it.name} onChange={(v) => up({ name: v })} />
                    <Text label={t('Puesto')} value={it.role} onChange={(v) => up({ role: v })} />
                    <Text label={t('Descripción')} value={it.bio} onChange={(v) => up({ bio: v })} multiline rows={2} />
                    <ImageField label={t('Foto')} value={it.image?.src ? it.image : undefined} onChange={(v) => up({ image: v ?? { src: '', alt: '' } })} />
                  </>
                )}
              />
            </Card>
          </>
        );
      case 'testimonials':
        return (
          <>
            <Common s={s} set={set} sections={sections} intro={false} />
            <Card title={t('Testimonios')}>
              <Items<Testimonial>
                items={s.items}
                onChange={(v) => set({ items: v })}
                title={(it) => `${it.name} — ${it.quote.slice(0, 40)}`}
                create={() => ({ id: '', quote: '', name: '', rating: 5 })}
                addLabel={t('Agregar testimonio')}
                render={(it, up) => (
                  <>
                    <Text label={t('Testimonio')} value={it.quote} onChange={(v) => up({ quote: v })} multiline rows={3} />
                    <div className="sa-grid2">
                      <Text label={t('Nombre')} value={it.name} onChange={(v) => up({ name: v })} />
                      <Text label={t('Detalle (servicio, ciudad…)')} value={it.detail} onChange={(v) => up({ detail: v })} />
                    </div>
                    <Choice label={t('Estrellas')} value={String(it.rating ?? 5)} options={['3', '4', '5'].map((n) => ({ value: n, label: '★'.repeat(Number(n)) }))} onChange={(v) => up({ rating: Number(v) })} />
                  </>
                )}
              />
            </Card>
          </>
        );
      case 'reviews':
        return (
          <Card title={t('Reseñas de Google')} hint={t('El botón aparece solo si cargaste el enlace de reseñas en la pestaña “Local”.')}>
            <Text label={t('Título')} value={s.title} onChange={(v) => set({ title: v })} />
            <Text label={t('Texto')} value={s.text} onChange={(v) => set({ text: v })} multiline rows={2} />
            <Text label={t('Texto del botón')} value={s.button} onChange={(v) => set({ button: v })} maxLength={40} />
          </Card>
        );
      case 'faq':
        return (
          <>
            <Common s={s} set={set} sections={sections} intro={false} />
            <Card title={t('Preguntas')}>
              <Items<FaqItem>
                items={s.items}
                onChange={(v) => set({ items: v })}
                title={(it) => it.q}
                create={() => ({ id: '', q: '¿Nueva pregunta?', a: '' })}
                addLabel={t('Agregar pregunta')}
                render={(it, up) => (
                  <>
                    <Text label={t('Pregunta')} value={it.q} onChange={(v) => up({ q: v })} />
                    <Text label={t('Respuesta')} value={it.a} onChange={(v) => up({ a: v })} multiline rows={3} />
                  </>
                )}
              />
            </Card>
          </>
        );
      case 'pricing':
        return (
          <>
            <Common s={s} set={set} sections={sections} intro={false} />
            <Card title={t('Planes')}>
              <Items<PricingPlan>
                items={s.plans}
                onChange={(v) => set({ plans: v })}
                title={(it) => `${it.name} · ${it.price}`}
                badge={(it) => (it.highlight ? <em className="sa-badge sa-badge--star">★</em> : null)}
                create={() => ({ id: '', name: 'Nuevo plan', price: '₪ 0', period: '/ mes', features: [] })}
                addLabel={t('Agregar plan')}
                max={6}
                render={(it, up) => (
                  <>
                    <Text label={t('Nombre')} value={it.name} onChange={(v) => up({ name: v })} />
                    <div className="sa-grid2">
                      <Text label={t('Precio')} value={it.price} onChange={(v) => up({ price: v })} />
                      <Text label={t('Período')} value={it.period} onChange={(v) => up({ period: v })} />
                    </div>
                    <Text label={t('Descripción')} value={it.description} onChange={(v) => up({ description: v })} />
                    <Strings label={t('Incluye')} value={it.features} onChange={(v) => up({ features: v })} addLabel={t('Agregar')} />
                    <Toggle label={t('★ Plan destacado')} checked={!!it.highlight} onChange={(v) => up({ highlight: v })} />
                    {it.highlight && <Text label={t('Etiqueta del destacado')} value={it.badge} onChange={(v) => up({ badge: v })} />}
                  </>
                )}
              />
              <Text label={t('Nota debajo de los planes')} value={s.note} onChange={(v) => set({ note: v })} multiline rows={2} />
            </Card>
          </>
        );
      case 'location':
        return (
          <>
            <Common s={s} set={set} sections={sections} intro={false} />
            <Card title={t('Texto')} hint={t('La dirección, el mapa y los horarios se cargan en la pestaña “Local” y se actualizan solos acá.')}>
              <Text label={t('Indicaciones para llegar')} value={s.text} onChange={(v) => set({ text: v })} multiline rows={2} />
            </Card>
          </>
        );
      case 'contact':
        return (
          <>
            <Common s={s} set={set} sections={sections} intro={false} />
            <Card title={t('Formulario de WhatsApp')} hint={t('El visitante elige opciones y se abre WhatsApp con el mensaje armado. Él lo revisa y lo envía.')}>
              <Text label={t('Texto')} value={s.text} onChange={(v) => set({ text: v })} multiline rows={2} />
              <Text label={t('Texto del botón')} value={s.button} onChange={(v) => set({ button: v })} maxLength={40} />
              <Items<ContactQuestion>
                items={s.questions ?? []}
                onChange={(v) => set({ questions: v })}
                title={(it) => it.label}
                create={() => ({ id: '', label: 'Me interesa:', options: ['Opción 1', 'Opción 2'] })}
                addLabel={t('Agregar pregunta')}
                max={4}
                render={(it, up) => (
                  <>
                    <Text label={t('Pregunta (aparece en el mensaje)')} value={it.label} onChange={(v) => up({ label: v })} />
                    <Strings label={t('Opciones')} value={it.options} onChange={(v) => up({ options: v })} addLabel={t('Agregar opción')} />
                  </>
                )}
              />
              {tpl === 'cinematic' && <ImageField label={t('Foto de fondo')} value={s.image} onChange={(v) => set({ image: v })} hint={t('Si no elegís una, se usa una foto de la portada.')} />}
              {tpl === 'service' && <ImageField label={t('Foto al lado del pedido de turno')} value={s.image} onChange={(v) => set({ image: v })} />}
            </Card>
          </>
        );
      default:
        return null;
    }
  })();
  return <>{body}</>;
}

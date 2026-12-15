/**
 * Registro de plantillas: cada una se descarga por separado (código y estilos)
 * solo cuando alguien abre un sitio que la usa. También define las parejas de
 * tipografías que el dueño puede elegir en el panel (opciones cerradas).
 */
import { lazy, type ComponentType } from 'react';
import type { SiteContent, SiteTemplateId } from './types';

export interface TemplateProps {
  site: SiteContent;
}

export const TEMPLATE_COMPONENTS: Record<SiteTemplateId, ComponentType<TemplateProps>> = {
  cinematic: lazy(() => import('./templates/cinematic/Cinematic')),
  futurist: lazy(() => import('./templates/futurist/Futurist')),
  editorial: lazy(() => import('./templates/editorial/Editorial')),
  showcase: lazy(() => import('./templates/showcase/Showcase')),
  service: lazy(() => import('./templates/service/Service')),
  pizza: lazy(() => import('./templates/pizza/Pizza')),
  bakery: lazy(() => import('./templates/bakery/Bakery')),
};

export interface FontPair {
  id: string;
  name: string;
  url: string;
  display: string;
  body: string;
  mono?: string;
  /** Ruso: reemplazo con letras cirílicas para las tipografías que no las tienen (se descarga solo si se elige ruso). */
  ru?: { url: string; display?: string; body?: string };
}

const G = 'https://fonts.googleapis.com/css2?family=';
const MONO = 'family=JetBrains+Mono:wght@400;600';
const RU = {
  ptSans: { url: `${G}PT+Sans:wght@400;700&display=swap`, body: "'PT Sans', system-ui, sans-serif" },
  playfair: { url: `${G}Playfair+Display:ital,wght@0,400;0,500;1,400&display=swap`, display: "'Playfair Display', Georgia, serif" },
  manrope: { url: `${G}Manrope:wght@400;500;600&display=swap`, body: "'Manrope', system-ui, sans-serif" },
};

/** Parejas tipográficas por plantilla (la primera es la original). Hebreo y árabe usan sus propias fuentes; ruso, `ru` cuando la pareja no tiene cirílico. */
export const FONT_PAIRS: Record<SiteTemplateId, FontPair[]> = {
  cinematic: [
    { id: 'cormorant', name: 'Cormorant · Jost', url: `${G}Cormorant:ital,wght@0,300;0,400;0,500;0,600;1,300;1,400;1,500&family=Jost:wght@300;400;500&display=swap`, display: "'Cormorant', Georgia, serif", body: "'Jost', system-ui, sans-serif" },
    { id: 'playfair', name: 'Playfair · Lato', url: `${G}Playfair+Display:ital,wght@0,400;0,500;1,400&family=Lato:wght@300;400;700&display=swap`, display: "'Playfair Display', Georgia, serif", body: "'Lato', system-ui, sans-serif", ru: RU.ptSans },
    { id: 'bodoni', name: 'Bodoni · Montserrat', url: `${G}Bodoni+Moda:ital,wght@0,400;0,500;1,400&family=Montserrat:wght@300;400;500&display=swap`, display: "'Bodoni Moda', Georgia, serif", body: "'Montserrat', system-ui, sans-serif", ru: RU.playfair },
  ],
  futurist: [
    { id: 'unbounded', name: 'Unbounded · Space Grotesk', url: `${G}Unbounded:wght@400;600;800&family=Space+Grotesk:wght@400;500;600&${MONO}&display=swap`, display: "'Unbounded', system-ui, sans-serif", body: "'Space Grotesk', system-ui, sans-serif", mono: "'JetBrains Mono', ui-monospace, monospace", ru: RU.manrope },
    { id: 'syne', name: 'Syne · Inter', url: `${G}Syne:wght@600;700;800&family=Inter:wght@400;500;600&${MONO}&display=swap`, display: "'Syne', system-ui, sans-serif", body: "'Inter', system-ui, sans-serif", mono: "'JetBrains Mono', ui-monospace, monospace", ru: { url: `${G}Unbounded:wght@600;700;800&display=swap`, display: "'Unbounded', system-ui, sans-serif" } },
    { id: 'michroma', name: 'Michroma · Space Grotesk', url: `${G}Michroma&family=Space+Grotesk:wght@400;500;600&${MONO}&display=swap`, display: "'Michroma', system-ui, sans-serif", body: "'Space Grotesk', system-ui, sans-serif", mono: "'JetBrains Mono', ui-monospace, monospace", ru: { url: `${G}Russo+One&family=Manrope:wght@400;500;600&display=swap`, display: "'Russo One', system-ui, sans-serif", body: RU.manrope.body } },
  ],
  editorial: [
    { id: 'fraunces', name: 'Fraunces · Inter Tight', url: `${G}Fraunces:ital,opsz,wght@0,9..144,300..700;1,9..144,300..600&family=Inter+Tight:wght@400;500;600&display=swap`, display: "'Fraunces', Georgia, serif", body: "'Inter Tight', system-ui, sans-serif", ru: { url: `${G}Literata:ital,opsz,wght@0,7..72,300..700;1,7..72,300..600&display=swap`, display: "'Literata', Georgia, serif" } },
    { id: 'dmserif', name: 'DM Serif · DM Sans', url: `${G}DM+Serif+Display:ital@0;1&family=DM+Sans:wght@400;500;600&display=swap`, display: "'DM Serif Display', Georgia, serif", body: "'DM Sans', system-ui, sans-serif", ru: { url: `${G}Playfair+Display:ital,wght@0,400;0,500;1,400&family=Manrope:wght@400;500;600&display=swap`, display: RU.playfair.display, body: RU.manrope.body } },
    { id: 'instrument', name: 'Instrument Serif · Sans', url: `${G}Instrument+Serif:ital@0;1&family=Instrument+Sans:wght@400;500;600&display=swap`, display: "'Instrument Serif', Georgia, serif", body: "'Instrument Sans', system-ui, sans-serif", ru: { url: `${G}Cormorant:ital,wght@0,400;0,500;1,400&family=Inter+Tight:wght@400;500;600&display=swap`, display: "'Cormorant', Georgia, serif", body: "'Inter Tight', system-ui, sans-serif" } },
  ],
  showcase: [
    { id: 'jakarta', name: 'Plus Jakarta Sans', url: `${G}Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap`, display: "'Plus Jakarta Sans', system-ui, sans-serif", body: "'Plus Jakarta Sans', system-ui, sans-serif", ru: { url: `${G}Manrope:wght@400;500;600;700;800&display=swap`, display: "'Manrope', system-ui, sans-serif", body: "'Manrope', system-ui, sans-serif" } },
    { id: 'outfit', name: 'Outfit · Inter', url: `${G}Outfit:wght@500;600;700;800&family=Inter:wght@400;500;600;700&display=swap`, display: "'Outfit', system-ui, sans-serif", body: "'Inter', system-ui, sans-serif", ru: { url: `${G}Manrope:wght@600;700;800&display=swap`, display: "'Manrope', system-ui, sans-serif" } },
    { id: 'sora', name: 'Sora · DM Sans', url: `${G}Sora:wght@500;600;700;800&family=DM+Sans:wght@400;500;600;700&display=swap`, display: "'Sora', system-ui, sans-serif", body: "'DM Sans', system-ui, sans-serif", ru: { url: `${G}Manrope:wght@400;500;600;700;800&display=swap`, display: "'Manrope', system-ui, sans-serif", body: "'Manrope', system-ui, sans-serif" } },
  ],
  service: [
    { id: 'bebas', name: 'Bebas Neue · Barlow', url: `${G}Bebas+Neue&family=Barlow:wght@400;500;600;700&display=swap`, display: "'Bebas Neue', Impact, sans-serif", body: "'Barlow', system-ui, sans-serif", ru: { url: `${G}Oswald:wght@400;500;600&family=PT+Sans:wght@400;700&display=swap`, display: "'Oswald', Impact, sans-serif", body: "'PT Sans', system-ui, sans-serif" } },
    { id: 'oswald', name: 'Oswald · Inter', url: `${G}Oswald:wght@400;500;600&family=Inter:wght@400;500;600;700&display=swap`, display: "'Oswald', Impact, sans-serif", body: "'Inter', system-ui, sans-serif" },
    { id: 'anton', name: 'Anton · Manrope', url: `${G}Anton&family=Manrope:wght@400;500;600;700&display=swap`, display: "'Anton', Impact, sans-serif", body: "'Manrope', system-ui, sans-serif", ru: { url: `${G}Oswald:wght@400;500;600&display=swap`, display: "'Oswald', Impact, sans-serif" } },
  ],
  pizza: [
    { id: 'bricolage', name: 'Bricolage · DM Sans', url: `${G}Bricolage+Grotesque:opsz,wght@12..96,500..800&family=DM+Sans:wght@400;500;600;700;800&display=swap`, display: "'Bricolage Grotesque', system-ui, sans-serif", body: "'DM Sans', system-ui, sans-serif", ru: { url: `${G}Rubik:wght@500;700;800&display=swap`, display: "'Rubik', system-ui, sans-serif", body: "'Rubik', system-ui, sans-serif" } },
    { id: 'bowlby', name: 'Bowlby One · Archivo', url: `${G}Bowlby+One&family=Archivo:wght@400;500;600;700;800&display=swap`, display: "'Bowlby One', Impact, sans-serif", body: "'Archivo', system-ui, sans-serif", ru: { url: `${G}Rubik:wght@500;700;800&display=swap`, display: "'Rubik', system-ui, sans-serif" } },
    { id: 'titan', name: 'Titan One · Nunito', url: `${G}Titan+One&family=Nunito:wght@400;600;700;800&display=swap`, display: "'Titan One', system-ui, sans-serif", body: "'Nunito', system-ui, sans-serif", ru: { url: `${G}Rubik:wght@500;700;800&display=swap`, display: "'Rubik', system-ui, sans-serif" } },
  ],
  bakery: [
    { id: 'yeseva', name: 'Yeseva One · Nunito', url: `${G}Yeseva+One&family=Nunito:wght@400;600;700;800&family=Varela+Round&display=swap`, display: "'Yeseva One', Georgia, serif", body: "'Nunito', system-ui, sans-serif" },
    { id: 'playfair', name: 'Playfair · Quicksand', url: `${G}Playfair+Display:ital,wght@0,400;0,600;1,400;1,600&family=Quicksand:wght@400;500;600;700&family=Varela+Round&display=swap`, display: "'Playfair Display', Georgia, serif", body: "'Quicksand', system-ui, sans-serif", ru: { url: `${G}Nunito:wght@400;600;700&display=swap`, body: "'Nunito', system-ui, sans-serif" } },
    { id: 'caprasimo', name: 'Caprasimo · Nunito', url: `${G}Caprasimo&family=Nunito:wght@400;600;700;800&family=Varela+Round&display=swap`, display: "'Caprasimo', Georgia, serif", body: "'Nunito', system-ui, sans-serif", ru: { url: `${G}Lora:ital,wght@0,500;1,500&display=swap`, display: "'Lora', Georgia, serif" } },
  ],
};

export function fontPair(c: SiteContent): FontPair {
  const list = FONT_PAIRS[c.template];
  const base = list.find((p) => p.id === c.design?.font) ?? list[0];
  if (!c.brand.fonts?.display && !c.brand.fonts?.body) return base;
  return {
    ...base,
    url: c.brand.fonts.googleUrl || base.url,
    display: c.brand.fonts.display ? `'${c.brand.fonts.display}', ${base.display}` : base.display,
    body: c.brand.fonts.body ? `'${c.brand.fonts.body}', ${base.body}` : base.body,
  };
}

/** Compatibilidad: tipografías por defecto de cada plantilla. */
export const TEMPLATE_FONTS = Object.fromEntries(
  (Object.keys(FONT_PAIRS) as SiteTemplateId[]).map((t) => [t, FONT_PAIRS[t][0]]),
) as Record<SiteTemplateId, FontPair>;

/**
 * Registro de plantillas: cada una se descarga por separado (código y estilos)
 * solo cuando alguien abre un sitio que la usa.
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
};

/** Tipografías por defecto de cada plantilla (Google Fonts) y sus familias. */
export const TEMPLATE_FONTS: Record<SiteTemplateId, { url: string; display: string; body: string; mono?: string }> = {
  cinematic: {
    url: 'https://fonts.googleapis.com/css2?family=Cormorant:ital,wght@0,300;0,400;0,500;0,600;1,300;1,400;1,500&family=Jost:wght@300;400;500&display=swap',
    display: "'Cormorant', 'Cormorant Garamond', Georgia, serif",
    body: "'Jost', 'Manrope', system-ui, sans-serif",
  },
  futurist: {
    url: 'https://fonts.googleapis.com/css2?family=Unbounded:wght@400;600;800&family=Space+Grotesk:wght@400;500;600&family=JetBrains+Mono:wght@400;600&display=swap',
    display: "'Unbounded', 'Space Grotesk', system-ui, sans-serif",
    body: "'Space Grotesk', system-ui, sans-serif",
    mono: "'JetBrains Mono', ui-monospace, monospace",
  },
  editorial: {
    url: 'https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300..700;1,9..144,300..600&family=Inter+Tight:wght@400;500;600&display=swap',
    display: "'Fraunces', Georgia, serif",
    body: "'Inter Tight', 'Manrope', system-ui, sans-serif",
  },
};

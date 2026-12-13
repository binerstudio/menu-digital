/**
 * Pone al día el contenido de un sitio: ids estables en cada elemento (las traducciones
 * se guardan por id), valores por defecto y formatos anteriores de los botones.
 * Imports relativos: también se usa en /functions.
 */
import type { SiteButton, SiteContent, SiteSection } from './types';

type Legacy = { primaryCta?: string; secondaryCta?: { label: string; target: string } };

export function normalizeSite(input: SiteContent): SiteContent {
  const c: SiteContent = structuredClone(input);
  c.sections = (c.sections ?? []).map((s, si) => fixSection({ ...s, id: s.id || `s${si + 1}` } as SiteSection));
  c.catalog ??= { enabled: false, label: 'Ver catálogo' };
  c.contact.others ??= [];
  c.contact.others.forEach((o, k) => (o.id ||= `red${k + 1}`));
  const hero = c.sections.find((s) => s.type === 'hero');
  c.header ??= {
    showNav: true,
    showLanguages: true,
    cta: { label: hero && hero.type === 'hero' ? hero.primary?.label ?? 'WhatsApp' : 'WhatsApp', action: 'whatsapp', visible: true },
  };
  c.header.showNav ??= true;
  c.header.showLanguages ??= true;
  c.footer ??= { showHours: true, links: [] };
  c.footer.links ??= [];
  c.footer.links.forEach((l, k) => (l.id ||= `link${k + 1}`));
  c.design ??= {};
  c.manual ??= {};
  return c;
}

function ids<T extends { id?: string }>(list: T[] | undefined, prefix: string): (T & { id: string })[] {
  return (list ?? []).map((it, k) => ({ ...it, id: it.id || `${prefix}-${k + 1}` }));
}

function fixSection(s: SiteSection): SiteSection {
  switch (s.type) {
    case 'hero': {
      const old = s as typeof s & Legacy;
      if (!s.primary && old.primaryCta) s.primary = { label: old.primaryCta, action: 'whatsapp' } satisfies SiteButton;
      if (!s.secondary && old.secondaryCta) s.secondary = { label: old.secondaryCta.label, action: 'section', target: old.secondaryCta.target };
      delete old.primaryCta;
      delete old.secondaryCta;
      return s;
    }
    case 'stats': return { ...s, items: ids(s.items, `${s.id}-n`) };
    case 'services': return { ...s, items: ids(s.items, `${s.id}-s`) };
    case 'features': return { ...s, items: ids(s.items, `${s.id}-f`) };
    case 'process': return { ...s, items: ids(s.items, `${s.id}-p`) };
    case 'gallery': return { ...s, items: ids(s.items, `${s.id}-g`) };
    case 'team': return { ...s, items: ids(s.items, `${s.id}-t`) };
    case 'testimonials': return { ...s, items: ids(s.items, `${s.id}-r`) };
    case 'faq': return { ...s, items: ids(s.items, `${s.id}-q`) };
    case 'pricing': return { ...s, plans: ids(s.plans, `${s.id}-plan`) };
    case 'contact': return { ...s, questions: ids(s.questions, `${s.id}-q`) };
    default: return s;
  }
}

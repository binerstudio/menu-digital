import { menuPath } from '../hostBase';
import type { DayHours } from '@/domain/types';
import { openStatus } from '@/lib/hours';
import { instagramHref, telHref, whatsappHref } from '@/lib/contact';
import type { Locale } from '@/domain/types';
import type { SiteButton, SiteCatalog, SiteContent, SiteSection, SiteSectionType, SectionOf } from '../types';
import { reducedMotion } from './motion';
import { dayNames } from '../i18n/strings';

export { instagramHref, telHref, whatsappHref };

/** Fotos de Unsplash al tamaño justo; las fotos propias del negocio se usan tal cual. */
export function img(src: string, w: number, h?: number) {
  if (!src.includes('images.unsplash.com')) return src;
  return `${src.split('?')[0]}?auto=format&fit=crop&w=${w}${h ? `&h=${h}` : ''}&q=70`;
}

export function srcSet(src: string, widths = [480, 800, 1200, 1800], ratio?: number) {
  if (!src.includes('images.unsplash.com')) return undefined;
  return widths.map((w) => `${img(src, w, ratio ? Math.round(w * ratio) : undefined)} ${w}w`).join(', ');
}

export const visibleSections = (c: SiteContent) => c.sections.filter((s) => s.visible !== false);
export const navVisible = (c: SiteContent) => c.header?.showNav !== false;
export const findSection = <T extends SiteSectionType>(c: SiteContent, type: T) =>
  visibleSections(c).find((s): s is SectionOf<T> => s.type === type);
export const navItems = (c: SiteContent) =>
  visibleSections(c).filter((s): s is SiteSection & { nav: string } => !!s.nav).map((s) => ({ id: s.id, label: s.nav }));

/** Botón "Ver catálogo": lleva al menú digital existente del negocio (o a una URL). Vacío = sin botón. */
export function catalogHref(c: SiteCatalog) {
  if (!c.enabled) return '';
  const url = c.url?.trim() ?? '';
  if (url) return /^https?:\/\/[^/\s]+\.[^\s]+$/i.test(url) ? url : '';
  return c.menuSlug?.trim() ? menuPath(c.menuSlug.trim()) : '';
}

const isUrl = (s?: string) => !!s && /^https?:\/\//i.test(s.trim());
/** Texto que se muestra en el mapa (si el dueño pegó un enlace de Google Maps, se usa la dirección para el mapa). */
export const mapQuery = (c: SiteContent) => (c.contact.mapQuery && !isUrl(c.contact.mapQuery) ? c.contact.mapQuery : c.contact.address).trim();
/** Enlace "Cómo llegar": el de Google Maps que pegó el dueño o uno armado con la dirección. */
export const mapLink = (c: SiteContent) => (isUrl(c.contact.mapQuery) ? c.contact.mapQuery!.trim() : directionsHref(mapQuery(c)));
export const mapEmbed = (q: string, hl = 'es') => `https://www.google.com/maps?q=${encodeURIComponent(q)}&hl=${hl}&z=16&output=embed`;
export const directionsHref = (q: string) => `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(q)}`;

/** Enlace de WhatsApp con mensaje preparado. Sin número válido devuelve ''. */
export function waHref(c: SiteContent, extra?: string | [string, string][]) {
  const first = c.contact.whatsappMessage || `Hola ${c.brand.name}, quisiera hacer una consulta.`;
  let text = first;
  if (typeof extra === 'string' && extra) text = extra;
  else if (Array.isArray(extra)) {
    const lines = extra.filter(([, v]) => v).map(([k, v]) => (k ? `${k} ${v}` : v));
    if (lines.length) text = `${first}\n\n${lines.join('\n')}`;
  }
  return c.contact.whatsapp.replace(/\D/g, '').length >= 9 ? whatsappHref(c.contact.whatsapp, text) : '';
}


export function todayIndex() {
  const wd = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Jerusalem', weekday: 'short' }).format(new Date());
  return ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(wd);
}

/** Filas de la semana (domingo primero, como en Israel) con el día de hoy marcado, en el idioma del visitante. */
export function weekRows(hours: DayHours[], locale: Locale = 'es') {
  const t = todayIndex();
  const long = dayNames(locale, 'long');
  const short = dayNames(locale, 'short');
  return long.map((name, day) => ({ day, name, short: short[day], h: hours[day] ?? null, today: day === t }));
}

/** En ruso, "в" + día pide otra forma (в среду, в пятницу…). Empieza en domingo, como dayNames. */
const RU_ON_DAY = ['воскресенье', 'понедельник', 'вторник', 'среду', 'четверг', 'пятницу', 'субботу'];
type T = (k: 'openNow' | 'closedOpens' | 'whenToday' | 'whenTomorrow' | 'whenDay' | 'closed', v?: Record<string, string | number>) => string;
export function openLabel(hours: DayHours[], t: T, locale: Locale = 'es'): { open: boolean; text: string } | null {
  const s = openStatus(hours);
  if (!s.known) return null;
  if (s.open) return { open: true, text: t('openNow', { t: s.closesAt ?? '' }) };
  const today = todayIndex();
  if (s.opensAt == null || s.opensDay == null) return { open: false, text: t('closed') };
  const when = s.opensDay === today ? t('whenToday') : s.opensDay === (today + 1) % 7 ? t('whenTomorrow') : t('whenDay', { day: locale === 'ru' ? RU_ON_DAY[s.opensDay] : dayNames(locale)[s.opensDay] });
  return { open: false, text: t('closedOpens', { when, t: s.opensAt }) };
}

/**
 * Destino de un botón configurable desde el panel.
 * section → desplazamiento dentro de la página; catalog → menú del negocio; el resto, enlaces normales.
 */
export function buttonLink(c: SiteContent, b: SiteButton | undefined): { href: string; section?: string; external?: boolean; catalog?: boolean } | null {
  if (!b || b.visible === false || !b.label?.trim()) return null;
  const target = b.target?.trim() ?? '';
  switch (b.action) {
    case 'whatsapp': {
      const href = waHref(c);
      return href ? { href, external: true } : null;
    }
    case 'section':
      return target ? { href: `#${target}`, section: target } : null;
    case 'url':
      return target ? { href: target, external: /^https?:/i.test(target) } : null;
    case 'phone':
      return (target || c.contact.phone) ? { href: telHref(target || c.contact.phone) } : null;
    case 'email':
      return (target || c.contact.email) ? { href: `mailto:${target || c.contact.email}` } : null;
    case 'catalog': {
      const href = catalogHref(c.catalog);
      return href ? { href, catalog: href.startsWith('/') } : null;
    }
    default:
      return null;
  }
}

/** Lo que ve el visitante: sin secciones ocultas, sin servicios desactivados y con las fotos destacadas primero. */
export function publicView(c: SiteContent): SiteContent {
  const sections = c.sections
    .filter((s) => s.visible !== false)
    .map((s) => {
      if (s.type === 'services') return { ...s, items: s.items.filter((i) => i.active !== false) };
      if (s.type === 'gallery') return { ...s, items: [...s.items.filter((i) => i.featured), ...s.items.filter((i) => !i.featured)] };
      return s;
    });
  return { ...c, sections };
}

/** Desplazamiento a una sección (sin tocar la URL: el router de la app usa solo la ruta). */
export function scrollToId(id: string, offset = 0, instant = false) {
  const el = document.getElementById(id);
  if (!el) return;
  const top = el.getBoundingClientRect().top + window.scrollY - offset;
  window.scrollTo({ top, behavior: instant || reducedMotion() ? 'auto' : 'smooth' });
}

export const pad2 = (n: number) => String(n).padStart(2, '0');
export const roman = (n: number) => ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV'][n - 1] ?? String(n);

/** Precios siempre en shekels: "120" → "₪ 120"; "ILS"/"NIS"/"ש״ח" → "₪". Texto como "desde ₪ 90" queda igual. */
export function shekel(price?: string): string {
  if (!price) return '';
  let s = price.replace(/\b(?:ILS|NIS)\b/gi, '₪').replace(/ש["״'׳]?ח/g, '₪').replace(/\s{2,}/g, ' ').trim();
  if (!s.includes('₪') && /\d/.test(s) && !/\p{L}/u.test(s)) s = `₪ ${s}`;
  return s;
}

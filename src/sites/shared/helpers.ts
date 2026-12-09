import type { DayHours } from '@/domain/types';
import { openStatus } from '@/lib/hours';
import { instagramHref, telHref, whatsappHref } from '@/lib/contact';
import type { SiteCatalog, SiteContent, SiteSection, SiteSectionType, SectionOf } from '../types';
import { reducedMotion } from './motion';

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
export const findSection = <T extends SiteSectionType>(c: SiteContent, type: T) =>
  visibleSections(c).find((s): s is SectionOf<T> => s.type === type);
export const navItems = (c: SiteContent) =>
  visibleSections(c).filter((s): s is SiteSection & { nav: string } => !!s.nav).map((s) => ({ id: s.id, label: s.nav }));

/** Botón "Ver catálogo": lleva al menú digital existente del negocio (o a una URL). Vacío = sin botón. */
export function catalogHref(c: SiteCatalog) {
  if (!c.enabled) return '';
  return c.url?.trim() || (c.menuSlug?.trim() ? `/m/${c.menuSlug.trim()}` : '');
}

export const mapQuery = (c: SiteContent) => (c.contact.mapQuery || c.contact.address).trim();
export const mapEmbed = (q: string) => `https://www.google.com/maps?q=${encodeURIComponent(q)}&hl=es&z=16&output=embed`;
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

export const DAYS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
export const DAYS_SHORT = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

export function todayIndex() {
  const wd = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Jerusalem', weekday: 'short' }).format(new Date());
  return ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(wd);
}

/** Filas de la semana (domingo primero, como en Israel) con el día de hoy marcado. */
export function weekRows(hours: DayHours[]) {
  const t = todayIndex();
  return DAYS.map((name, day) => ({ day, name, short: DAYS_SHORT[day], h: hours[day] ?? null, today: day === t }));
}

export function openLabel(hours: DayHours[]): { open: boolean; text: string } | null {
  const s = openStatus(hours);
  if (!s.known) return null;
  if (s.open) return { open: true, text: `Abierto ahora · cierra ${s.closesAt}` };
  const t = todayIndex();
  if (s.opensAt == null || s.opensDay == null) return { open: false, text: 'Cerrado' };
  const when = s.opensDay === t ? 'hoy' : s.opensDay === (t + 1) % 7 ? 'mañana' : `el ${DAYS[s.opensDay].toLowerCase()}`;
  return { open: false, text: `Cerrado · abre ${when} a las ${s.opensAt}` };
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

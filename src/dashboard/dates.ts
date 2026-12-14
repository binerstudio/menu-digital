/** Fechas como 'AAAA-MM-DD' (día calendario en Israel), sin horas ni zonas que molesten. */
import type { DashLocale } from './i18n';
import { intlOf } from './i18n';

export type PeriodKind = 'day' | 'week' | 'month' | 'year';
export interface Range { from: string; to: string }
export interface Bucket extends Range { label: string; long: string }

const pad = (n: number) => String(n).padStart(2, '0');
export const iso = (d: Date) => `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
export const parse = (s: string) => {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d));
};
export const addDays = (s: string, n: number) => {
  const d = parse(s);
  d.setUTCDate(d.getUTCDate() + n);
  return iso(d);
};
const monthStart = (s: string) => s.slice(0, 8) + '01';
const addMonths = (s: string, n: number) => {
  const d = parse(monthStart(s));
  d.setUTCMonth(d.getUTCMonth() + n);
  return iso(d);
};
const monthEnd = (s: string) => addDays(addMonths(s, 1), -1);

export function todayIL(): string {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Jerusalem', year: 'numeric', month: 'numeric', day: 'numeric' }).formatToParts(new Date()).map((x) => [x.type, x.value]));
  return `${p.year}-${pad(+p.month)}-${pad(+p.day)}`;
}

/** Rango del período que contiene `anchor` (la semana empieza el domingo, como en Israel). */
export function periodRange(kind: PeriodKind, anchor: string): Range {
  if (kind === 'day') return { from: anchor, to: anchor };
  if (kind === 'week') {
    const from = addDays(anchor, -parse(anchor).getUTCDay());
    return { from, to: addDays(from, 6) };
  }
  if (kind === 'month') return { from: monthStart(anchor), to: monthEnd(anchor) };
  return { from: `${anchor.slice(0, 4)}-01-01`, to: `${anchor.slice(0, 4)}-12-31` };
}

/** Mueve el ancla un período hacia atrás (-1) o adelante (+1). */
export function shift(kind: PeriodKind, anchor: string, dir: number): string {
  if (kind === 'day') return addDays(anchor, dir);
  if (kind === 'week') return addDays(anchor, 7 * dir);
  if (kind === 'month') return addMonths(anchor, dir);
  return `${Number(anchor.slice(0, 4)) + dir}-${anchor.slice(5)}`;
}

const fmt = (l: DashLocale, o: Intl.DateTimeFormatOptions, s: string) => new Intl.DateTimeFormat(intlOf(l), { ...o, timeZone: 'UTC' }).format(parse(s));

/** Título del período ("lunes 14 de diciembre", "diciembre de 2026", "2026"…). */
export function periodTitle(kind: PeriodKind, r: Range, l: DashLocale): string {
  if (kind === 'day') return fmt(l, { weekday: 'long', day: 'numeric', month: 'long' }, r.from);
  if (kind === 'week') return `${fmt(l, { day: 'numeric', month: 'short' }, r.from)} – ${fmt(l, { day: 'numeric', month: 'short' }, r.to)}`;
  if (kind === 'month') return fmt(l, { month: 'long', year: 'numeric' }, r.from);
  return r.from.slice(0, 4);
}

/** Barras del gráfico: últimos 7 días (día), días de la semana, semanas del mes o meses del año. */
export function buckets(kind: PeriodKind, r: Range, l: DashLocale): Bucket[] {
  if (kind === 'day' || kind === 'week') {
    const start = kind === 'day' ? addDays(r.from, -6) : r.from;
    return Array.from({ length: 7 }, (_, i) => {
      const d = addDays(start, i);
      return { from: d, to: d, label: fmt(l, { weekday: 'short' }, d), long: fmt(l, { weekday: 'long', day: 'numeric', month: 'short' }, d) };
    });
  }
  if (kind === 'month') {
    const out: Bucket[] = [];
    for (let d = r.from; d <= r.to; d = addDays(d, 7)) {
      const to = addDays(d, 6) > r.to ? r.to : addDays(d, 6);
      out.push({ from: d, to, label: `${Number(d.slice(8))}–${Number(to.slice(8))}`, long: `${fmt(l, { day: 'numeric', month: 'short' }, d)} – ${fmt(l, { day: 'numeric', month: 'short' }, to)}` });
    }
    return out;
  }
  return Array.from({ length: 12 }, (_, i) => {
    const from = `${r.from.slice(0, 4)}-${pad(i + 1)}-01`;
    return { from, to: monthEnd(from), label: fmt(l, { month: 'narrow' }, from), long: fmt(l, { month: 'long', year: 'numeric' }, from) };
  });
}

/** Meses (primer día) entre dos fechas, ambos incluidos. */
export function monthsBetween(from: string, to: string): string[] {
  const out: string[] = [];
  for (let m = monthStart(from); m <= to; m = addMonths(m, 1)) out.push(m);
  return out;
}
export const daysInMonth = (m: string) => Number(monthEnd(m).slice(8));
export { monthStart };

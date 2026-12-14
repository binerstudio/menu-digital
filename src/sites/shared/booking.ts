/**
 * Pedido de turno (plantilla "Turnos"): días y horarios a partir de los horarios del negocio.
 * No es una agenda real: el cliente elige y lo envía por WhatsApp; el negocio confirma.
 */
import type { DayHours, Locale } from '@/domain/types';
import { numberLocale } from '../i18n/strings';

export interface BookDay {
  key: string;
  date: Date;
  weekday: number;
  offset: number;
  hours: DayHours;
}

/** Fecha y hora actuales en Israel. */
function nowIL() {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Jerusalem', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' })
      .formatToParts(new Date())
      .map((x) => [x.type, x.value]),
  );
  return { y: +p.year, m: +p.month - 1, d: +p.day, min: +p.hour * 60 + +p.minute };
}

/** Los próximos `n` días (hoy incluido), con el horario de cada uno. */
export function nextDays(hours: DayHours[], n = 14): BookDay[] {
  const { y, m, d } = nowIL();
  return Array.from({ length: n }, (_, i) => {
    const date = new Date(Date.UTC(y, m, d + i, 12));
    const weekday = date.getUTCDay();
    return { key: date.toISOString().slice(0, 10), date, weekday, offset: i, hours: hours[weekday] ?? null };
  });
}

const toMin = (s: string) => {
  const [h, mm] = s.split(':').map(Number);
  return (h || 0) * 60 + (mm || 0);
};
const fmt = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;

/** Horarios cada `step` minutos, hasta media hora antes del cierre (hoy: solo los que faltan). */
export function slotsFor(day: BookDay, step = 30): string[] {
  if (!day.hours) return [];
  const open = toMin(day.hours.open);
  let close = toMin(day.hours.close);
  if (close <= open) close = 24 * 60; // cierra después de medianoche: hasta las 23:30
  const from = day.offset === 0 ? Math.max(open, Math.ceil((nowIL().min + 30) / step) * step) : open;
  const out: string[] = [];
  for (let t = from; t <= close - step; t += step) out.push(fmt(t));
  return out;
}

export function dayChip(day: BookDay, l: Locale) {
  const loc = numberLocale(l);
  return {
    top: new Intl.DateTimeFormat(loc, { weekday: 'short', timeZone: 'UTC' }).format(day.date),
    num: new Intl.DateTimeFormat(loc, { day: 'numeric', timeZone: 'UTC' }).format(day.date),
    month: new Intl.DateTimeFormat(loc, { month: 'short', timeZone: 'UTC' }).format(day.date),
  };
}

export const dayLong = (day: BookDay, l: Locale) =>
  new Intl.DateTimeFormat(numberLocale(l), { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(day.date);

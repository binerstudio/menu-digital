import type { DayHours } from '@/domain/types';

/** Zona horaria de los negocios (Israel). */
const TZ = 'Asia/Jerusalem';

function nowInTz(d = new Date()) {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone: TZ, weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(d);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? '';
  const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'));
  return { day, minutes: Number(get('hour')) * 60 + Number(get('minute')) };
}

const toMin = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + (m || 0);
};

export type OpenStatus =
  | { known: false }
  | { known: true; open: true; closesAt: string }
  | { known: true; open: false; opensAt: string | null; opensDay: number | null };

/** ¿Está abierto ahora? Soporta horarios que pasan la medianoche (ej. 18:00–02:00). */
export function openStatus(hours: DayHours[], date?: Date): OpenStatus {
  if (!hours?.length || hours.every((h) => !h)) return { known: false };
  const { day, minutes } = nowInTz(date);
  const today = hours[day];
  const yesterday = hours[(day + 6) % 7];
  if (yesterday && toMin(yesterday.close) < toMin(yesterday.open) && minutes < toMin(yesterday.close))
    return { known: true, open: true, closesAt: yesterday.close };
  if (today) {
    const o = toMin(today.open), c = toMin(today.close);
    const overnight = c <= o;
    if (minutes >= o && (overnight || minutes < c)) return { known: true, open: true, closesAt: today.close };
    if (minutes < o) return { known: true, open: false, opensAt: today.open, opensDay: day };
  }
  for (let i = 1; i <= 7; i++) {
    const d = (day + i) % 7;
    if (hours[d]) return { known: true, open: false, opensAt: hours[d]!.open, opensDay: d };
  }
  return { known: true, open: false, opensAt: null, opensDay: null };
}

export function todayIndex(date?: Date) {
  return nowInTz(date).day;
}

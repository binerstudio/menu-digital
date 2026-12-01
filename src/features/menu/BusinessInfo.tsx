import { useState } from 'react';
import type { BusinessInfo } from '@/domain/types';
import { DAY_NAMES, useLocale } from '@/i18n';
import { openStatus, todayIndex } from '@/lib/hours';
import { instagramHref, mapsHref, telHref, whatsappHref } from '@/lib/contact';
import { Sheet } from '@/ui/Sheet';
import { IconClock, IconInstagram, IconPhone, IconPin, IconWhatsapp } from '@/ui/icons';

/** Indicador "Abierto ahora · cierra a las…" que abre la tabla de horarios. */
export function OpenBadge({ info, onClick }: { info: BusinessInfo; onClick: () => void }) {
  const { t, locale } = useLocale();
  const s = openStatus(info.hours);
  if (!s.known) return null;
  const detail = s.open
    ? t('closesAt').replace('{t}', s.closesAt)
    : s.opensAt
      ? `${t('opensAt').replace('{t}', s.opensAt)}${s.opensDay !== null && s.opensDay !== todayIndex() ? ` · ${DAY_NAMES[locale][s.opensDay]}` : ''}`
      : '';
  return (
    <button type="button" className={`open-badge ${s.open ? 'is-open' : 'is-closed'}`} onClick={onClick}>
      <i className="open-badge__dot" />
      <span className="open-badge__state">{s.open ? t('open') : t('closed')}</span>
      {detail && <span className="open-badge__detail">{detail}</span>}
    </button>
  );
}

export function HoursTable({ info }: { info: BusinessInfo }) {
  const { t, locale } = useLocale();
  const today = todayIndex();
  // Semana empezando el domingo (como en Israel).
  return (
    <ul className="hours">
      {info.hours.map((h, d) => (
        <li key={d} className={d === today ? 'is-today' : ''}>
          <span>{DAY_NAMES[locale][d]}{d === today && <em> · {t('today')}</em>}</span>
          <span className="hours__time">{h ? `${h.open} – ${h.close}` : t('closedDay')}</span>
        </li>
      ))}
    </ul>
  );
}

export function HoursSheet({ info, open, onClose }: { info: BusinessInfo; open: boolean; onClose: () => void }) {
  const { t } = useLocale();
  return (
    <Sheet open={open} onClose={onClose} title={t('hours')} closeLabel={t('close')}>
      <HoursTable info={info} />
      {info.address && <p className="sheet__note">{info.address}</p>}
    </Sheet>
  );
}

/** Botones de contacto (solo los que el dueño completó). */
export function QuickActions({ info, variant = 'bar' }: { info: BusinessInfo; variant?: 'bar' | 'stack' }) {
  const { t } = useLocale();
  const items = [
    { href: whatsappHref(info.whatsapp), label: t('whatsapp'), icon: <IconWhatsapp size={19} />, ext: true },
    { href: telHref(info.phone), label: t('call'), icon: <IconPhone size={18} />, ext: false },
    { href: mapsHref(info.mapsUrl, info.address), label: t('directions'), icon: <IconPin size={19} />, ext: true },
    { href: instagramHref(info.instagram), label: t('instagram'), icon: <IconInstagram size={19} />, ext: true },
  ].filter((i) => i.href);
  if (!items.length) return null;
  return (
    <nav className={`qa qa--${variant}`} aria-label={t('contact')}>
      {items.map((i) => (
        <a key={i.label} href={i.href} className="qa__item" {...(i.ext ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
          {i.icon}
          <span>{i.label}</span>
        </a>
      ))}
    </nav>
  );
}

export function useHoursSheet() {
  const [open, setOpen] = useState(false);
  return { open, show: () => setOpen(true), hide: () => setOpen(false) };
}

export { IconClock };

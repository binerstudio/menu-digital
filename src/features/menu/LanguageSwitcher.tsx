import { useEffect, useRef, useState } from 'react';
import type { Locale } from '@/domain/types';
import { LOCALE_META, useLocale } from '@/i18n';
import { IconCheck, IconGlobe } from '@/ui/icons';

export function LanguageSwitcher({ locales }: { locales: Locale[] }) {
  const { locale, setLocale, t } = useLocale();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  if (locales.length < 2) return null;

  return (
    <div className="lang" ref={ref}>
      <button
        type="button"
        className="lang__btn"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={t('language')}
        onClick={() => setOpen((o) => !o)}
      >
        <IconGlobe size={17} />
        <span>{locale.toUpperCase()}</span>
      </button>
      {open && (
        <ul className="lang__menu" role="listbox" aria-label={t('language')}>
          {locales.map((l) => (
            <li key={l}>
              <button
                type="button"
                role="option"
                aria-selected={l === locale}
                lang={l}
                dir={LOCALE_META[l].dir}
                className="lang__opt"
                onClick={() => {
                  setLocale(l);
                  setOpen(false);
                }}
              >
                <span>{LOCALE_META[l].native}</span>
                {l === locale && <IconCheck size={16} />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

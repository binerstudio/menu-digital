/**
 * Contexto de la página pública: idioma actual, textos de interfaz, dirección (RTL/LTR)
 * y piezas comunes a las tres plantillas (selector de idioma y acceso del dueño),
 * que cada plantilla dibuja con su propio estilo.
 */
import { createContext, useContext, useEffect, useRef, useState } from 'react';
import type { Locale } from '@/domain/types';
import { LOCALE_META } from '@/i18n';
import { navigate } from '@/app/router';
import { siteT } from './i18n/strings';
import { Icon } from './shared/Icon';

export interface SiteUi {
  locale: Locale;
  locales: Locale[];
  setLocale: (l: Locale) => void;
  t: ReturnType<typeof siteT>;
  dir: 'rtl' | 'ltr';
  /** Acceso al panel del dueño. */
  adminHref: string;
  /** Hay textos traduciéndose en este momento (indicador discreto). */
  translating: boolean;
  /** true dentro de la vista previa del panel. */
  preview: boolean;
}

export const SiteUiContext = createContext<SiteUi>({
  locale: 'es', locales: ['es'], setLocale: () => {}, t: siteT('es'), dir: 'ltr', adminHref: '', translating: false, preview: false,
});
export const useSiteUi = () => useContext(SiteUiContext);

/** Selector de idioma (cada plantilla le da su estilo con `className`). */
export function LangSwitch({ className = '' }: { className?: string }) {
  const { locale, locales, setLocale, t } = useSiteUi();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: Event) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const key = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('pointerdown', close);
    window.addEventListener('keydown', key);
    return () => {
      document.removeEventListener('pointerdown', close);
      window.removeEventListener('keydown', key);
    };
  }, [open]);
  if (locales.length < 2) return null;
  return (
    <div ref={ref} className={`ws-lang ${className}${open ? ' is-open' : ''}`}>
      <button type="button" className="ws-lang__btn" aria-haspopup="listbox" aria-expanded={open} aria-label={`${t('language')}: ${LOCALE_META[locale].native}`} onClick={() => setOpen(!open)}>
        <Icon n="globe" size={16} />
        <span className="ws-lang__cur">{LOCALE_META[locale].native}</span>
        <Icon n="chevronDown" size={14} className="ws-lang__chev" />
      </button>
      <ul className="ws-lang__menu" role="listbox" aria-label={t('language')}>
        {locales.map((l) => (
          <li key={l}>
            <button
              type="button"
              role="option"
              aria-selected={l === locale}
              className={l === locale ? 'is-on' : ''}
              lang={l}
              dir={LOCALE_META[l].dir}
              onClick={() => {
                setLocale(l);
                setOpen(false);
              }}
            >
              {LOCALE_META[l].native}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Acceso discreto del dueño en el pie de página. */
export function AdminLink({ className = '' }: { className?: string }) {
  const { adminHref, t, preview } = useSiteUi();
  if (!adminHref || preview) return null;
  return (
    <a
      className={`ws-admin ${className}`}
      href={adminHref}
      rel="nofollow"
      onClick={(e) => {
        e.preventDefault();
        navigate(adminHref);
      }}
    >
      <Icon n="lock" size={13} />
      {t('admin')}
    </a>
  );
}

/** Aviso mínimo mientras llegan traducciones que faltaban. */
export function TranslatingNote() {
  const { translating, t } = useSiteUi();
  return (
    <div className={`ws-translating${translating ? ' is-on' : ''}`} role="status" aria-live="polite">
      {translating ? <><i />{t('translating')}</> : null}
    </div>
  );
}

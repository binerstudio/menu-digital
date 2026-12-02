import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Locale } from '@/domain/types';
import { LOCALE_META, applyDocumentLocale, isLocale } from '@/i18n';
import { ED_DICT } from './i18n-dict';

/**
 * Idioma del editor, elegido por el dueño (independiente del idioma del menú).
 * Los textos se escriben en español en el código y se traducen con ED_DICT.
 */
const KEY = 'editor.locale';

function initial(): Locale {
  try {
    const saved = localStorage.getItem(KEY);
    if (isLocale(saved)) return saved;
  } catch {
    /* nada */
  }
  const nav = (navigator.language || 'es').slice(0, 2);
  return isLocale(nav) ? nav : 'es';
}

interface Ctx {
  locale: Locale;
  setLocale: (l: Locale) => void;
}
const EdLocaleContext = createContext<Ctx>({ locale: 'es', setLocale: () => {} });

export function EditorLocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLoc] = useState<Locale>(initial);
  useEffect(() => applyDocumentLocale(locale), [locale]);
  const setLocale = (l: Locale) => {
    setLoc(l);
    try {
      localStorage.setItem(KEY, l);
    } catch {
      /* nada */
    }
  };
  return <EdLocaleContext.Provider value={{ locale, setLocale }}>{children}</EdLocaleContext.Provider>;
}

export const useEdLocale = () => useContext(EdLocaleContext);

const norm = (s: string) => s.replace(/\s+/g, ' ').trim();

export function translateEd(locale: Locale, es: string, vars?: Record<string, string | number>) {
  const key = norm(es);
  let out = locale === 'es' ? key : ED_DICT[key]?.[locale] ?? key;
  if (vars) for (const [k, v] of Object.entries(vars)) out = out.replace(`{${k}}`, String(v));
  return out;
}

/** t('Texto en español', { n: 3 }) → texto en el idioma del editor. */
export function useT() {
  const { locale } = useEdLocale();
  return (es: string, vars?: Record<string, string | number>) => translateEd(locale, es, vars);
}

/** Selector compacto de idioma del editor. */
export function EdLangSwitch() {
  const { locale, setLocale } = useEdLocale();
  return (
    <label className="ed-lang" title="Language">
      <select value={locale} onChange={(e) => setLocale(e.target.value as Locale)} aria-label="Language">
        {(['he', 'es', 'en', 'ru'] as Locale[]).map((l) => (
          <option key={l} value={l}>{LOCALE_META[l].native}</option>
        ))}
      </select>
      <span aria-hidden>{locale.toUpperCase()}</span>
    </label>
  );
}

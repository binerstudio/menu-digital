import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Locale } from '@/domain/types';
import { LOCALE_META, applyDocumentLocale, isLocale } from '@/i18n';
import { ED_DICT } from './i18n-dict';
import { config } from '@/config/env';
import { getAccessToken } from '@/services/supabase/client';

/**
 * Hebreo, inglés y ruso están traducidos a mano (ED_DICT). Francés y árabe se traducen una sola vez
 * con la IA (misma que el menú) cuando el dueño elige ese idioma, y se guardan en el dispositivo.
 */
const AUTO_LOCALES: Locale[] = ['fr', 'ar'];
const runtime: Partial<Record<Locale, Record<string, string>>> = {};
const autoKey = (l: Locale) => `editor.i18n.v1.${l}`;

function loadAuto(l: Locale) {
  if (runtime[l]) return runtime[l]!;
  try {
    runtime[l] = JSON.parse(localStorage.getItem(autoKey(l)) ?? '{}');
  } catch {
    runtime[l] = {};
  }
  return runtime[l]!;
}

async function fillAuto(l: Locale): Promise<boolean> {
  if (config.translationProvider !== 'cloudflare') return false;
  const token = await getAccessToken();
  if (!token) return false;
  const have = loadAuto(l);
  const missing = Object.keys(ED_DICT).filter((k) => !have[k]);
  if (!missing.length) return false;
  for (let i = 0; i < missing.length; i += 40) {
    const batch = missing.slice(i, i + 40);
    try {
      const res = await fetch('/api/translate', {
        method: 'POST',
        headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
        body: JSON.stringify({ texts: batch, from: 'es', to: l, context: 'Control panel of a digital menu app for business owners' }),
      });
      if (!res.ok) break;
      const { translations } = (await res.json()) as { translations: string[] };
      batch.forEach((k, j) => translations[j] && (have[k] = translations[j]));
      localStorage.setItem(autoKey(l), JSON.stringify(have));
    } catch {
      break;
    }
  }
  return true;
}

/**
 * Idioma del editor, elegido por el dueño (independiente del idioma del menú).
 * Los textos se escriben en español en el código y se traducen con ED_DICT.
 */
const KEY = 'editor.locale';

function initial(storageKey: string, fallback?: Locale): Locale {
  try {
    const saved = localStorage.getItem(storageKey);
    if (isLocale(saved)) return saved;
  } catch {
    /* nada */
  }
  if (fallback) return fallback;
  const nav = (navigator.language || 'es').slice(0, 2);
  return isLocale(nav) ? nav : 'es';
}

interface Ctx {
  locale: Locale;
  setLocale: (l: Locale) => void;
}
const EdLocaleContext = createContext<Ctx>({ locale: 'es', setLocale: () => {} });

/** storageKey/fallback: el panel de las páginas web guarda su propio idioma y empieza en hebreo. Los menús usan los valores de siempre. */
export function EditorLocaleProvider({ children, storageKey = KEY, fallback }: { children: ReactNode; storageKey?: string; fallback?: Locale }) {
  const [locale, setLoc] = useState<Locale>(() => initial(storageKey, fallback));
  const [, setTick] = useState(0);
  useEffect(() => applyDocumentLocale(locale), [locale]);
  // Francés/árabe: traducir los textos del panel la primera vez (y cuando haya textos nuevos).
  useEffect(() => {
    if (!AUTO_LOCALES.includes(locale)) return;
    let alive = true;
    let tries = 0;
    // Reintenta unas pocas veces (por ejemplo, hasta que el dueño inicie sesión) y después se detiene.
    const run = () => {
      if (++tries > 6) return window.clearInterval(id);
      fillAuto(locale).then((changed) => {
        if (!alive) return;
        if (changed) {
          setTick((t) => t + 1);
          window.clearInterval(id);
        }
      });
    };
    const id = window.setInterval(run, 15000);
    run();
    return () => {
      alive = false;
      window.clearInterval(id);
    };
  }, [locale]);
  const setLocale = (l: Locale) => {
    setLoc(l);
    try {
      localStorage.setItem(storageKey, l);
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
  let out =
    locale === 'es' ? key
    : AUTO_LOCALES.includes(locale) ? loadAuto(locale)[key] ?? key
    : (ED_DICT[key] as Record<string, string> | undefined)?.[locale] ?? key;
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
        {(['he', 'es', 'en', 'ru', 'fr', 'ar'] as Locale[]).map((l) => (
          <option key={l} value={l}>{LOCALE_META[l].native}</option>
        ))}
      </select>
      <span aria-hidden>{locale.toUpperCase()}</span>
    </label>
  );
}

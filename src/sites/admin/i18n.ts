/**
 * Idioma del panel de las páginas web: empieza en hebreo y el dueño lo cambia con el selector.
 * Los textos se escriben en español; el hebreo es fijo (diccionario de los menús + dict-he.ts)
 * y los demás idiomas reutilizan el diccionario de los menús y traducen el resto una vez
 * con la misma IA (solo con sesión iniciada), guardándolo en el dispositivo.
 */
import { useEffect, useState } from 'react';
import type { Locale } from '@/domain/types';
import { config } from '@/config/env';
import { useEdLocale } from '@/features/editor/i18n';
import { ED_DICT } from '@/features/editor/i18n-dict';
import { getAccessToken } from '@/services/supabase/client';
import { SITE_HE } from './dict-he';

const seen = new Set<string>();
const mem: Partial<Record<Locale, Record<string, string>>> = {};
const listeners = new Set<() => void>();
const key = (l: Locale) => `site-admin.i18n.v1.${l}`;
const norm = (s: string) => s.replace(/\s+/g, ' ').trim();

function load(l: Locale) {
  if (!mem[l]) {
    try {
      mem[l] = JSON.parse(localStorage.getItem(key(l)) ?? '{}');
    } catch {
      mem[l] = {};
    }
  }
  return mem[l]!;
}

/** Traducción fija: la del panel de los menús o, en hebreo, la propia de este panel. */
function fixed(locale: Locale, k: string) {
  return (ED_DICT[k] as Record<string, string> | undefined)?.[locale] ?? (locale === 'he' ? SITE_HE[k] : undefined);
}

export function at(locale: Locale, es: string, vars?: Record<string, string | number>) {
  const k = norm(es);
  seen.add(k);
  let out = locale === 'es' ? k : fixed(locale, k) ?? load(locale)[k] ?? k;
  if (vars) for (const [n, v] of Object.entries(vars)) out = out.replace(`{${n}}`, String(v));
  return out;
}

/** t('Texto en español', { n: 2 }) en el idioma del panel. */
export function useAT() {
  const { locale } = useEdLocale();
  const [, force] = useState(0);
  useEffect(() => {
    const f = () => force((x) => x + 1);
    listeners.add(f);
    return () => {
      listeners.delete(f);
    };
  }, []);
  return (es: string, vars?: Record<string, string | number>) => at(locale, es, vars);
}

let running = false;
/** Traduce (una sola vez por dispositivo) los textos del panel que todavía no tienen traducción. */
export function useATFill() {
  const { locale } = useEdLocale();
  useEffect(() => {
    if (locale === 'es' || config.translationProvider !== 'cloudflare') return;
    let alive = true;
    const run = async () => {
      if (running) return;
      const token = await getAccessToken();
      if (!token) return;
      const have = load(locale);
      const missing = [...seen].filter((k) => !have[k] && !fixed(locale, k));
      if (!missing.length) return;
      running = true;
      try {
        for (let i = 0; i < missing.length && alive; i += 40) {
          const batch = missing.slice(i, i + 40);
          const res = await fetch('/api/translate', {
            method: 'POST',
            headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
            body: JSON.stringify({ texts: batch, from: 'es', to: locale, context: 'Control panel to edit a business website' }),
          });
          if (!res.ok) break;
          const { translations } = (await res.json()) as { translations: string[] };
          batch.forEach((k, j) => translations[j] && (have[k] = translations[j]));
          localStorage.setItem(key(locale), JSON.stringify(have));
          listeners.forEach((f) => f());
        }
      } catch {
        /* sin conexión: queda en español */
      } finally {
        running = false;
      }
    };
    const id = window.setInterval(run, 4000);
    run();
    return () => {
      alive = false;
      window.clearInterval(id);
    };
  }, [locale]);
}

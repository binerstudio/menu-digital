/**
 * Idioma del panel de las páginas web: el mismo idioma que eligió el dueño para su panel
 * (preferencia compartida con el panel de los menús). Los textos se escriben en español;
 * los que ya existen en el diccionario del panel se reutilizan y el resto se traduce una vez
 * con la misma IA (solo con sesión iniciada) y se guarda en el dispositivo.
 */
import { useEffect, useState } from 'react';
import type { Locale } from '@/domain/types';
import { config } from '@/config/env';
import { useEdLocale } from '@/features/editor/i18n';
import { ED_DICT } from '@/features/editor/i18n-dict';
import { getAccessToken } from '@/services/supabase/client';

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

export function at(locale: Locale, es: string, vars?: Record<string, string | number>) {
  const k = norm(es);
  seen.add(k);
  let out = locale === 'es' ? k : (ED_DICT[k] as Record<string, string> | undefined)?.[locale] ?? load(locale)[k] ?? k;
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
      const missing = [...seen].filter((k) => !have[k] && !(ED_DICT[k] as Record<string, string> | undefined)?.[locale]);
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

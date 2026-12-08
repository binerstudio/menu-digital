/**
 * Lógica de traducción compartida entre el navegador (editor y menú público)
 * y el servidor (Cloudflare Functions). Sin dependencias del navegador.
 * Usa imports relativos para poder compilarse también dentro de /functions.
 */
import type { Locale, MenuContent, TranslationCache } from '../../domain/types';
import { detectLanguage } from '../../lib/detectLanguage';

/** Un texto traducible del menú, con un id estable para poder enviarlo y recibirlo. */
export interface Field {
  id: string;
  holder: { translations?: TranslationCache };
  key: string;
  source: string;
  /** Texto de contexto para detectar el idioma si el campo solo es ambiguo (ej. nombre + descripción). */
  context?: string;
  apply: (v: string) => void;
}

export interface Job {
  field: Field;
  from: Locale;
  to: Locale;
}

/**
 * Todo el contenido del dueño que el visitante ve y se traduce:
 * frase, aviso, categorías, nombres, descripciones y opciones de productos.
 * (El nombre del negocio y la dirección se dejan como están: son nombres propios
 * y la dirección original es la que ubica el mapa.)
 */
export function menuFields(m: MenuContent): Field[] {
  const out: Field[] = [];
  const info = m.info;
  if (info) {
    out.push({ id: 'info:tagline', holder: info, key: 'tagline', source: info.tagline, apply: (v) => (info.tagline = v) });
    out.push({ id: 'info:announcement', holder: info, key: 'announcement', source: info.announcement, apply: (v) => (info.announcement = v) });
  }
  for (const c of m.categories) out.push({ id: `cat:${c.id}`, holder: c, key: 'name', source: c.name, apply: (v) => (c.name = v) });
  for (const p of m.products) {
    const context = `${p.name} ${p.description}`;
    out.push({ id: `prod:${p.id}:name`, holder: p, key: 'name', source: p.name, context, apply: (v) => (p.name = v) });
    out.push({ id: `prod:${p.id}:description`, holder: p, key: 'description', source: p.description, context, apply: (v) => (p.description = v) });
    for (const o of p.options ?? []) out.push({ id: `prod:${p.id}:opt_${o.id}`, holder: p, key: `opt_${o.id}`, source: o.label, context, apply: (v) => (o.label = v) });
  }
  // Textos que el dueño escribió en los botones y formularios de acción.
  for (const a of m.actions?.actions ?? []) {
    if (a.label?.trim()) out.push({ id: `act:${a.id}:label`, holder: a, key: 'label', source: a.label, apply: (v) => (a.label = v) });
    for (const q of a.questions ?? []) {
      if (q.label?.trim()) out.push({ id: `act:${a.id}:q:${q.id}`, holder: q, key: 'label', source: q.label, apply: (v) => (q.label = v) });
      (q.options ?? []).forEach((o, i) => {
        if (o.trim()) out.push({ id: `act:${a.id}:q:${q.id}:opt_${i}`, holder: q, key: `opt_${i}`, source: o, context: q.label, apply: (v) => (q.options![i] = v) });
      });
    }
  }
  return out.filter((f) => f.source && f.source.trim());
}

/**
 * Versión del traductor automático. Las traducciones automáticas hechas con una versión
 * anterior (de menor calidad) se consideran vencidas y se regeneran solas.
 * Las traducciones escritas a mano (sin `_lang`) no se tocan.
 */
export const TRANSLATOR_VERSION = '3';

/** Traducción guardada y vigente (si el original cambió o es de un traductor viejo, no vale). */
export function cachedTranslation(f: Field, to: Locale): string | undefined {
  const t = f.holder.translations;
  const v = t?.[to]?.[f.key];
  if (!v) return undefined;
  const src = t?._src?.[f.key];
  if (src !== undefined && src !== f.source) return undefined;
  const automatic = t?._lang?.[f.key] !== undefined;
  if (automatic && t?._tv?.[`${to}.${f.key}`] !== TRANSLATOR_VERSION) return undefined;
  return v;
}

/**
 * Desde qué idioma hay que traducir este texto a `to`, o null si no hace falta.
 * El idioma original se detecta texto por texto; si no se puede detectar
 * (ej. "Classic Smash"), se usa el idioma principal del negocio.
 */
export function translationSource(f: Field, to: Locale, fallback: Locale): Locale | null {
  if (cachedTranslation(f, to)) return null;
  const detected = sourceLanguage(f);
  const from = detected ?? latinSafeFallback(f.source, fallback);
  if (from === to) return null;
  // Texto latino sin idioma claro: sirve tal cual para español e inglés.
  if (!detected && (to === 'es' || to === 'en') && (from === 'es' || from === 'en')) return null;
  return from;
}

/**
 * Idioma original de un texto: primero el texto solo; si es ambiguo, junto con su contexto
 * (ej. "Pizza Margarita" se decide con su descripción "Pizza con mozzarella…" → español).
 */
export function sourceLanguage(f: Field): Locale | null {
  return detectLanguage(f.source) ?? (f.context ? detectLanguage(f.context) : null);
}

/** Si no hay forma de saberlo: un texto en letras latinas nunca se toma como hebreo, árabe o ruso. */
function latinSafeFallback(text: string, fallback: Locale): Locale {
  const latin = /[A-Za-z\u00C0-\u00FF]/.test(text);
  if (latin && (fallback === 'he' || fallback === 'ar' || fallback === 'ru')) return 'en';
  return fallback;
}

export function missingJobs(content: MenuContent, targets: Locale[], fallback: Locale): Job[] {
  const jobs: Job[] = [];
  for (const field of menuFields(content))
    for (const to of targets) {
      const from = translationSource(field, to, fallback);
      if (from) jobs.push({ field, from, to });
    }
  return jobs;
}

/** Guarda la traducción junto al texto original y su idioma, sin tocar el original. */
export function storeTranslation(f: Field, from: Locale, to: Locale, text: string) {
  const t = (f.holder.translations ??= {});
  (t[to] ??= {})[f.key] = text;
  (t._src ??= {})[f.key] = f.source;
  (t._lang ??= {})[f.key] = from;
  (t._tv ??= {})[`${to}.${f.key}`] = TRANSLATOR_VERSION;
}

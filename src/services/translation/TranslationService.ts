import type { Locale, MenuContent, TranslationCache } from '@/domain/types';
import { detectLanguage } from '@/lib/detectLanguage';
import type { TranslationProvider } from './TranslationProvider';

/** Un texto traducible dentro del menú: dónde está su caché y cuál es su texto original. */
interface Field {
  holder: { translations?: TranslationCache };
  key: string;
  source: string;
  apply: (v: string) => void;
}

/**
 * Traducción del contenido del dueño (productos, opciones, categorías, frase y aviso).
 *
 * - El dueño puede escribir cada texto en CUALQUIERA de los 4 idiomas: se detecta
 *   el idioma de cada texto y se traduce a los otros tres.
 * - Al publicar, `fillMissing` traduce lo nuevo o modificado y lo guarda en
 *   `translations` junto con el texto original (`_src`) y su idioma (`_lang`).
 * - El menú público solo lee esa caché con `localize`: las visitas no generan costo.
 */
export class TranslationService {
  constructor(private provider: TranslationProvider) {}

  get configured() {
    return this.provider.configured;
  }

  /** `fallbackSource` se usa solo si no se puede detectar el idioma del texto. */
  localize(content: MenuContent, _fallbackSource: Locale, target: Locale): MenuContent {
    const next = structuredClone(content);
    for (const f of fields(next)) {
      const v = cached(f, target);
      if (v) f.apply(v);
      // si no hay traducción, queda el texto original
    }
    return next;
  }

  /** Cantidad de traducciones que faltan. */
  pendingCount(content: MenuContent, fallbackSource: Locale, targets: Locale[]) {
    return jobsFor(fields(content), fallbackSource, targets).length;
  }

  async fillMissing(content: MenuContent, fallbackSource: Locale, targets: Locale[], token?: string): Promise<MenuContent> {
    if (!this.provider.configured) return content;
    const next = structuredClone(content);
    const jobs = jobsFor(fields(next), fallbackSource, targets);
    // Agrupar por par de idiomas para mandar menos pedidos.
    const groups = new Map<string, typeof jobs>();
    for (const j of jobs) {
      const k = `${j.from}>${j.to}`;
      groups.set(k, [...(groups.get(k) ?? []), j]);
    }
    for (const group of groups.values()) {
      const { from, to } = group[0];
      const out = await this.provider.translate(group.map((j) => j.field.source), from, to, token);
      group.forEach((j, i) => {
        if (!out[i]) return;
        const t = (j.field.holder.translations ??= {});
        (t[to] ??= {})[j.field.key] = out[i];
        (t._src ??= {})[j.field.key] = j.field.source;
        (t._lang ??= {})[j.field.key] = from;
      });
    }
    return next;
  }
}

/** Qué traducciones faltan: cada texto, a todos los idiomas distintos del suyo. */
function jobsFor(all: Field[], fallbackSource: Locale, targets: Locale[]) {
  const jobs: { field: Field; from: Locale; to: Locale }[] = [];
  for (const f of all) {
    if (!f.source.trim()) continue;
    const detected = detectLanguage(f.source);
    const from = detected ?? fallbackSource;
    for (const to of targets) {
      if (to === from) continue;
      // Texto latino sin idioma claro (ej. "Classic Smash"): sirve igual para español e inglés.
      if (!detected && (to === 'es' || to === 'en') && (from === 'es' || from === 'en')) continue;
      if (!cached(f, to)) jobs.push({ field: f, from, to });
    }
  }
  return jobs;
}

function cached(f: Field, to: Locale) {
  const t = f.holder.translations;
  const v = t?.[to]?.[f.key];
  if (!v) return undefined;
  // Si el texto original cambió desde que se tradujo, la traducción quedó vieja.
  const src = t?._src?.[f.key];
  if (src !== undefined && src !== f.source) return undefined;
  return v;
}

function fields(m: MenuContent): Field[] {
  const out: Field[] = [];
  const info = m.info;
  if (info) {
    out.push({ holder: info, key: 'tagline', source: info.tagline, apply: (v) => (info.tagline = v) });
    out.push({ holder: info, key: 'announcement', source: info.announcement, apply: (v) => (info.announcement = v) });
  }
  for (const c of m.categories) out.push({ holder: c, key: 'name', source: c.name, apply: (v) => (c.name = v) });
  for (const p of m.products) {
    out.push({ holder: p, key: 'name', source: p.name, apply: (v) => (p.name = v) });
    out.push({ holder: p, key: 'description', source: p.description, apply: (v) => (p.description = v) });
    for (const o of p.options ?? []) out.push({ holder: p, key: `opt_${o.id}`, source: o.label, apply: (v) => (o.label = v) });
  }
  return out.filter((f) => f.source);
}

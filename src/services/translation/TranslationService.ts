import type { Locale, MenuContent, TranslationCache } from '@/domain/types';
import type { TranslationProvider } from './TranslationProvider';

/** Un texto traducible dentro del menú: dónde está su caché y cuál es su texto original. */
interface Field {
  holder: { translations?: TranslationCache };
  key: string;
  source: string;
  apply: (v: string) => void;
}

/**
 * Traducción del contenido del dueño (productos, variantes, categorías, frase y aviso).
 *
 * - Al publicar, `fillMissing` traduce con el proveedor lo nuevo o lo modificado y lo guarda
 *   en `translations` junto con el texto original (`_src`).
 * - El menú público solo lee esa caché con `localize`: las visitas no generan costo.
 * - Si el dueño cambia un texto, `_src` ya no coincide y se vuelve a traducir al publicar.
 */
export class TranslationService {
  constructor(private provider: TranslationProvider) {}

  get configured() {
    return this.provider.configured;
  }

  localize(content: MenuContent, source: Locale, target: Locale): MenuContent {
    if (source === target) return content;
    const next = structuredClone(content);
    for (const f of fields(next)) {
      const v = cached(f, target);
      if (v) f.apply(v);
    }
    return next;
  }

  /** Cantidad de textos que todavía no tienen traducción vigente. */
  pendingCount(content: MenuContent, source: Locale, targets: Locale[]) {
    let n = 0;
    for (const to of targets) if (to !== source) for (const f of fields(content)) if (f.source && !cached(f, to)) n++;
    return n;
  }

  async fillMissing(content: MenuContent, source: Locale, targets: Locale[], token?: string): Promise<MenuContent> {
    if (!this.provider.configured) return content;
    const next = structuredClone(content);
    const all = fields(next);
    for (const to of targets) {
      if (to === source) continue;
      const jobs = all.filter((f) => f.source.trim() && !cached(f, to));
      if (!jobs.length) continue;
      const out = await this.provider.translate(jobs.map((j) => j.source), source, to, token);
      jobs.forEach((j, i) => {
        if (!out[i]) return;
        const t = (j.holder.translations ??= {});
        (t[to] ??= {})[j.key] = out[i];
        (t._src ??= {})[j.key] = j.source;
      });
    }
    return next;
  }
}

function cached(f: Field, to: Locale) {
  const t = f.holder.translations;
  const v = t?.[to]?.[f.key];
  if (!v) return undefined;
  // Si hay registro del original y cambió, la traducción quedó vieja.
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

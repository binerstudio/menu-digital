import type { Category, Locale, MenuContent, Product } from '@/domain/types';
import type { TranslationProvider } from './TranslationProvider';

/**
 * Traducción del contenido del dueño (nombres, descripciones, categorías).
 *
 * Estrategia: se traduce UNA vez al publicar (`fillMissing`) y el resultado
 * se guarda en `translations` de cada producto/categoría. El menú público solo
 * lee esa caché (`localize`), así cada visita no genera costo de traducción.
 */
export class TranslationService {
  constructor(private provider: TranslationProvider) {}

  get configured() {
    return this.provider.configured;
  }

  /** Devuelve el contenido en `target`, usando la caché y cayendo al original. */
  localize(content: MenuContent, source: Locale, target: Locale): MenuContent {
    if (source === target) return content;
    return {
      ...content,
      categories: content.categories.map((c) => ({ ...c, name: c.translations?.[target]?.name || c.name })),
      products: content.products.map((p) => ({
        ...p,
        name: p.translations?.[target]?.name || p.name,
        description: p.translations?.[target]?.description || p.description,
      })),
    };
  }

  /** Completa con el proveedor las traducciones que falten. Se usa al publicar. */
  async fillMissing(content: MenuContent, source: Locale, targets: Locale[]): Promise<MenuContent> {
    if (!this.provider.configured) return content;
    const next = structuredClone(content);
    for (const to of targets) {
      if (to === source) continue;
      const jobs: { set: (v: string) => void; text: string }[] = [];
      next.categories.forEach((c: Category) => {
        if (!c.translations?.[to]?.name) jobs.push({ text: c.name, set: (v) => setT(c, to, 'name', v) });
      });
      next.products.forEach((p: Product) => {
        if (!p.translations?.[to]?.name) jobs.push({ text: p.name, set: (v) => setT(p, to, 'name', v) });
        if (p.description && !p.translations?.[to]?.description)
          jobs.push({ text: p.description, set: (v) => setT(p, to, 'description', v) });
      });
      if (!jobs.length) continue;
      const out = await this.provider.translate(jobs.map((j) => j.text), source, to);
      out.forEach((v, i) => jobs[i].set(v));
    }
    return next;
  }
}

function setT(item: { translations?: Record<string, Record<string, string>> }, to: Locale, field: string, v: string) {
  item.translations = item.translations ?? {};
  item.translations[to] = { ...(item.translations[to] ?? {}), [field]: v };
}

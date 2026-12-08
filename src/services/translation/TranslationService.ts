import type { Locale, MenuContent } from '@/domain/types';
import type { TranslationProvider } from './TranslationProvider';
import { cachedTranslation, menuFields, missingJobs, storeTranslation, type Job } from './fields';

/**
 * Traducción del contenido del dueño (productos, opciones, categorías, frase y aviso).
 *
 * - El dueño escribe cada texto en el idioma que quiera: se detecta el idioma de
 *   cada texto y se traduce a todos los demás.
 * - Al publicar, `fillMissing` traduce lo nuevo o modificado y lo guarda en la base
 *   (`translations`), junto con el texto original (`_src`) y su idioma (`_lang`).
 *   El texto original del dueño nunca se reemplaza.
 * - El menú público lee esas traducciones con `localize`. Si a un menú publicado le
 *   falta algo, el visitante lo recibe del traductor de respaldo (/api/menu-i18n).
 */
export class TranslationService {
  constructor(private provider: TranslationProvider) {}

  get configured() {
    return this.provider.configured;
  }

  /** Devuelve una copia del menú con los textos en `target` (o el original si no hay traducción). */
  localize(content: MenuContent, _fallbackSource: Locale, target: Locale): MenuContent {
    const next = structuredClone(content);
    for (const f of menuFields(next)) {
      const v = cachedTranslation(f, target);
      if (v) f.apply(v);
    }
    return next;
  }

  /** Cantidad de traducciones que faltan. */
  pendingCount(content: MenuContent, fallbackSource: Locale, targets: Locale[]) {
    return missingJobs(content, targets, fallbackSource).length;
  }

  async fillMissing(content: MenuContent, fallbackSource: Locale, targets: Locale[], token?: string): Promise<MenuContent> {
    if (!this.provider.configured) return content;
    const next = structuredClone(content);
    const jobs = missingJobs(next, targets, fallbackSource);
    // Agrupar por par de idiomas para mandar menos pedidos.
    const groups = new Map<string, Job[]>();
    for (const j of jobs) groups.set(`${j.from}>${j.to}`, [...(groups.get(`${j.from}>${j.to}`) ?? []), j]);
    const context = [next.branding?.name, next.info?.tagline].filter(Boolean).join(' — ');
    // Hasta 3 pares de idiomas en paralelo para que publicar sea rápido.
    const list = [...groups.values()];
    for (let i = 0; i < list.length; i += 3) {
      await Promise.all(
        list.slice(i, i + 3).map(async (group) => {
          const { from, to } = group[0];
          const out = await this.provider.translate(group.map((j) => j.field.source), from, to, token, context);
          group.forEach((j, k) => out[k] && storeTranslation(j.field, from, to, out[k]));
        }),
      );
    }
    return next;
  }
}

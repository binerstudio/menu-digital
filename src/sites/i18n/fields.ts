/**
 * Textos traducibles de una página web. Reutiliza el mismo motor que los menús
 * (detección de idioma por texto, caché junto al original, versión del traductor):
 * acá solo se define QUÉ textos tiene una página.
 * Imports relativos: también se compila dentro de /functions.
 */
import type { Locale } from '../../domain/types';
import { cachedTranslation, storeTranslation, translationSource, type Field, type Job } from '../../services/translation/fields';
import type { SiteContent, SiteSection } from '../types';

type Holder = Field['holder'];
const hasLetters = (s?: string) => !!s && /\p{L}/u.test(s);

/** Todos los textos del dueño que ve el visitante. Nombres propios (negocio, personas) y la dirección no se traducen. */
export function siteFields(c: SiteContent): Field[] {
  const out: Field[] = [];
  const add = (id: string, holder: Holder, key: string, source: string | undefined, apply: (v: string) => void, context?: string) => {
    if (source && source.trim()) out.push({ id, holder, key, source, apply, context });
  };
  const b = c.brand;
  const bctx = `${b.tagline} ${b.description}`;
  add('brand:tagline', b, 'tagline', b.tagline, (v) => (b.tagline = v), bctx);
  add('brand:description', b, 'description', b.description, (v) => (b.description = v), bctx);
  if (c.header?.cta) { const h = c.header.cta; add('header:cta', h, 'label', h.label, (v) => (h.label = v)); }
  add('catalog:label', c.catalog, 'label', c.catalog.label, (v) => (c.catalog.label = v));
  add('contact:message', c.contact, 'whatsappMessage', c.contact.whatsappMessage, (v) => (c.contact.whatsappMessage = v));
  if (c.footer) {
    const f = c.footer;
    add('footer:text', f, 'text', f.text, (v) => (f.text = v));
    for (const l of f.links ?? []) add(`footer:link:${l.id}`, l, 'label', l.label, (v) => (l.label = v));
  }
  for (const s of c.sections) sectionFields(s, add);
  return out;
}

type Add = (id: string, holder: Holder, key: string, source: string | undefined, apply: (v: string) => void, context?: string) => void;

function list(add: Add, id: string, holder: Holder, prefix: string, arr: string[] | undefined, context?: string) {
  (arr ?? []).forEach((x, i) => add(`${id}:${prefix}${i}`, holder, `${prefix}${i}`, x, (v) => (arr![i] = v), context));
}

function sectionFields(s: SiteSection, add: Add) {
  const id = `sec:${s.id}`;
  const ctx = [s.title, s.intro].filter(Boolean).join('. ');
  add(`${id}:nav`, s, 'nav', s.nav, (v) => (s.nav = v), ctx);
  add(`${id}:eyebrow`, s, 'eyebrow', s.eyebrow, (v) => (s.eyebrow = v), ctx);
  add(`${id}:title`, s, 'title', s.title, (v) => (s.title = v), ctx);
  add(`${id}:intro`, s, 'intro', s.intro, (v) => (s.intro = v), ctx);
  switch (s.type) {
    case 'hero': {
      const hctx = `${s.title}. ${s.subtitle}`;
      add(`${id}:subtitle`, s, 'subtitle', s.subtitle, (v) => (s.subtitle = v), hctx);
      list(add, id, s, 'word', s.words, hctx);
      list(add, id, s, 'badge', s.badges, hctx);
      for (const k of ['primary', 'secondary'] as const) {
        const btn = s[k];
        if (btn) add(`${id}:${k}`, btn, 'label', btn.label, (v) => (btn.label = v), hctx);
      }
      break;
    }
    case 'about':
      list(add, id, s, 'p', s.paragraphs);
      add(`${id}:quote`, s, 'quote', s.quote, (v) => (s.quote = v));
      add(`${id}:signature`, s, 'signature', s.signature, (v) => (s.signature = v), s.quote);
      list(add, id, s, 'h', s.highlights, ctx);
      break;
    case 'stats':
      for (const it of s.items) {
        add(`${id}:${it.id}:label`, it, 'label', it.label, (v) => (it.label = v));
        if (hasLetters(it.suffix)) add(`${id}:${it.id}:suffix`, it, 'suffix', it.suffix, (v) => (it.suffix = v), it.label);
      }
      break;
    case 'services':
      add(`${id}:cta`, s, 'cta', s.cta, (v) => (s.cta = v), ctx);
      for (const it of s.items) {
        const ictx = `${it.name}. ${it.description}`;
        add(`${id}:${it.id}:name`, it, 'name', it.name, (v) => (it.name = v), ictx);
        add(`${id}:${it.id}:description`, it, 'description', it.description, (v) => (it.description = v), ictx);
        if (hasLetters(it.detail)) add(`${id}:${it.id}:detail`, it, 'detail', it.detail, (v) => (it.detail = v), ictx);
        if (hasLetters(it.price)) add(`${id}:${it.id}:price`, it, 'price', it.price, (v) => (it.price = v), ictx);
        add(`${id}:${it.id}:category`, it, 'category', it.category, (v) => (it.category = v), ictx);
        list(add, `${id}:${it.id}`, it, 'tag', it.tags, ictx);
      }
      break;
    case 'features':
    case 'process':
      for (const it of s.items) {
        const ictx = `${it.title}. ${it.text}`;
        add(`${id}:${it.id}:title`, it, 'title', it.title, (v) => (it.title = v), ictx);
        add(`${id}:${it.id}:text`, it, 'text', it.text, (v) => (it.text = v), ictx);
      }
      break;
    case 'gallery':
      for (const it of s.items) {
        add(`${id}:${it.id}:caption`, it, 'caption', it.caption, (v) => (it.caption = v));
        add(`${id}:${it.id}:category`, it, 'category', it.category, (v) => (it.category = v), it.caption);
      }
      break;
    case 'team':
      for (const it of s.items) {
        const ictx = `${it.role}. ${it.bio}`;
        add(`${id}:${it.id}:role`, it, 'role', it.role, (v) => (it.role = v), ictx);
        add(`${id}:${it.id}:bio`, it, 'bio', it.bio, (v) => (it.bio = v), ictx);
      }
      break;
    case 'testimonials':
      for (const it of s.items) {
        add(`${id}:${it.id}:quote`, it, 'quote', it.quote, (v) => (it.quote = v));
        add(`${id}:${it.id}:detail`, it, 'detail', it.detail, (v) => (it.detail = v), it.quote);
      }
      break;
    case 'reviews':
      add(`${id}:text`, s, 'text', s.text, (v) => (s.text = v), ctx);
      add(`${id}:button`, s, 'button', s.button, (v) => (s.button = v), s.text);
      break;
    case 'faq':
      for (const it of s.items) {
        const ictx = `${it.q} ${it.a}`;
        add(`${id}:${it.id}:q`, it, 'q', it.q, (v) => (it.q = v), ictx);
        add(`${id}:${it.id}:a`, it, 'a', it.a, (v) => (it.a = v), ictx);
      }
      break;
    case 'pricing':
      add(`${id}:note`, s, 'note', s.note, (v) => (s.note = v));
      for (const p of s.plans) {
        const pctx = `${p.name}. ${p.description ?? ''} ${p.features.join('. ')}`;
        add(`${id}:${p.id}:name`, p, 'name', p.name, (v) => (p.name = v), pctx);
        add(`${id}:${p.id}:period`, p, 'period', p.period, (v) => (p.period = v), pctx);
        add(`${id}:${p.id}:description`, p, 'description', p.description, (v) => (p.description = v), pctx);
        add(`${id}:${p.id}:badge`, p, 'badge', p.badge, (v) => (p.badge = v), pctx);
        if (hasLetters(p.price)) add(`${id}:${p.id}:price`, p, 'price', p.price, (v) => (p.price = v), pctx);
        list(add, `${id}:${p.id}`, p, 'f', p.features, pctx);
      }
      break;
    case 'location':
      add(`${id}:text`, s, 'text', s.text, (v) => (s.text = v));
      break;
    case 'contact':
      add(`${id}:text`, s, 'text', s.text, (v) => (s.text = v), ctx);
      add(`${id}:button`, s, 'button', s.button, (v) => (s.button = v), s.text);
      for (const q of s.questions ?? []) {
        add(`${id}:${q.id}:label`, q, 'label', q.label, (v) => (q.label = v), q.options.join(', '));
        list(add, `${id}:${q.id}`, q, 'opt', q.options, q.label);
      }
      break;
  }
}

/** Traducción vigente de un texto: la escrita a mano por el dueño manda; si no, la automática al día. */
export function siteTranslation(c: SiteContent, f: Field, to: Locale): string | undefined {
  return c.manual?.[f.id]?.[to]?.trim() || cachedTranslation(f, to);
}

/** Copia del sitio con todos los textos en `to` (los que no tienen traducción quedan en su original). */
export function localizeSite(content: SiteContent, to: Locale): SiteContent {
  const next = structuredClone(content);
  for (const f of siteFields(next)) {
    const v = siteTranslation(content, f, to);
    if (v) f.apply(v);
  }
  return next;
}

/** Traducciones que faltan. Las escritas a mano nunca se regeneran solas. */
export function siteMissingJobs(c: SiteContent, targets: Locale[], fallback: Locale): Job[] {
  const jobs: Job[] = [];
  for (const field of siteFields(c))
    for (const to of targets) {
      if (c.manual?.[field.id]?.[to]?.trim()) continue;
      const from = translationSource(field, to, fallback);
      if (from) jobs.push({ field, from, to });
    }
  return jobs;
}

/** Agrupa por par de idiomas y une textos repetidos: una sola llamada por texto distinto. */
export function groupJobs(jobs: Job[]) {
  const groups = new Map<string, { from: Locale; to: Locale; texts: string[]; jobs: Job[] }>();
  for (const j of jobs) {
    const k = `${j.from}>${j.to}`;
    let g = groups.get(k);
    if (!g) groups.set(k, (g = { from: j.from, to: j.to, texts: [], jobs: [] }));
    if (!g.texts.includes(j.field.source)) g.texts.push(j.field.source);
    g.jobs.push(j);
  }
  return [...groups.values()];
}

export { storeTranslation };

/** Contexto del negocio para que la IA entienda de qué se trata. */
export const siteContext = (c: SiteContent) => [c.brand.name, c.brand.tagline].filter(Boolean).join(' — ');

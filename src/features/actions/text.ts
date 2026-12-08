import type { ActionDef, ActionQuestion, Locale, Product } from '@/domain/types';
import { actionText } from '@/i18n/actions';
import { LOCALE_META, formatPrice } from '@/i18n';

/** Texto del botón: el del dueño (ya traducido) o el predeterminado del idioma del visitante. */
export function actionLabel(a: ActionDef, l: Locale) {
  return a.label?.trim() || actionText(l).label[a.type];
}

export function questionLabel(q: ActionQuestion, l: Locale) {
  return q.label?.trim() || (q.labelKey ? actionText(l).q[q.labelKey as keyof ReturnType<typeof actionText>['q']] : '') || '';
}

/** Etiqueta corta para el mensaje ("Fecha: …" en lugar de "¿Para qué día?: …"). */
export function questionShort(q: ActionQuestion, l: Locale) {
  if (!q.label?.trim() && q.labelKey) return actionText(l).short[q.labelKey as keyof ReturnType<typeof actionText>['short']];
  return questionLabel(q, l).replace(/^[¿¡]/, '').replace(/[?？:：]\s*$/, '').replace(/\s*\(.*\)\s*$/, '').trim();
}

export function questionOptions(q: ActionQuestion, l: Locale, raw = false): string[] {
  if (q.options?.length) return raw ? q.options : q.options.filter((o) => o.trim());
  return (q.optionKeys ?? []).map((k) => actionText(l).opt[k as keyof ReturnType<typeof actionText>['opt']] ?? k);
}

export type Answers = Record<string, string>;

/** Mensaje de WhatsApp en el idioma del visitante, con los datos del producto y las respuestas. */
export function buildMessage(opts: {
  action: ActionDef;
  locale: Locale;
  product?: Product;
  optionId?: string;
  answers: Answers;
  products: Product[];
}) {
  const { action, locale: l, product, optionId, answers, products } = opts;
  const tx = actionText(l);
  const lines: string[] = [tx.msg[action.type], ''];

  const quantityQ = action.questions.find((q) => q.type === 'number' && (q.labelKey === 'quantity' || /cant|qty|quant|כמ|кол|كم/i.test(q.label ?? '')));
  const qty = Math.max(1, Number(answers[quantityQ?.id ?? ''] || 1));

  // Producto elegido: el de la ficha o el que eligió en una pregunta de producto.
  const productQ = action.questions.find((q) => q.type === 'product');
  const chosen = product ?? products.find((p) => p.id === answers[productQ?.id ?? '']);
  if (chosen) {
    lines.push(`${tx.ui.product}: ${chosen.name}`);
    const opt = chosen.options?.find((o) => o.id === optionId);
    if (opt) lines.push(`${tx.ui.option}: ${opt.label}`);
    const unit = opt?.priceAgorot ?? chosen.priceAgorot;
    if (unit > 0) {
      lines.push(`${tx.ui.price}: ${formatPrice(unit, l)}`);
      if (quantityQ && qty > 1) lines.push(`${tx.ui.total}: ${formatPrice(unit * qty, l)}`);
    }
  }

  for (const q of action.questions) {
    if (q.type === 'product') continue;
    const raw = (answers[q.id] ?? '').trim();
    if (!raw) continue;
    lines.push(`${questionShort(q, l)}: ${formatAnswer(q, raw, l)}`);
  }
  while (lines[lines.length - 1] === '') lines.pop();
  return lines.join('\n');
}

function formatAnswer(q: ActionQuestion, raw: string, l: Locale) {
  if (q.type === 'date') {
    const d = new Date(`${raw}T12:00:00`);
    if (!isNaN(+d)) return new Intl.DateTimeFormat(LOCALE_META[l].intl, { weekday: 'long', day: 'numeric', month: 'long' }).format(d);
  }
  return raw;
}

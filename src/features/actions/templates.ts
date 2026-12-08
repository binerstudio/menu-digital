import type { ActionDef, ActionQuestion, ActionsConfig, ActionType, MenuContent, Product, QuestionType } from '@/domain/types';
import { ACTION_TYPES } from '@/domain/types';
import type { OptionKey, QuestionKey } from '@/i18n/actions';
import { whatsappHref } from '@/lib/contact';

/** Plantillas de preguntas de cada acción. El dueño puede cambiarlas, agregar o quitar. */
type Q = [QuestionKey, QuestionType, boolean, OptionKey[]?];
const TEMPLATES: Record<ActionType, { useForm: boolean; questions: Q[] }> = {
  order: { useForm: true, questions: [['product', 'product', true], ['quantity', 'number', true], ['mods', 'textarea', false], ['notes', 'textarea', false]] },
  table: { useForm: true, questions: [['date', 'date', true], ['time', 'time', true], ['people', 'number', true], ['name', 'text', true], ['special', 'textarea', false]] },
  booking: { useForm: true, questions: [['service', 'select', true, ['haircut', 'color', 'manicure', 'facial', 'otherService']], ['date', 'date', true], ['time', 'time', true], ['name', 'text', true], ['comments', 'textarea', false]] },
  availability: { useForm: true, questions: [['interest', 'product', true], ['date', 'date', true], ['time', 'time', false], ['comments', 'textarea', false]] },
  info: { useForm: true, questions: [['name', 'text', true], ['question', 'textarea', true], ['comments', 'textarea', false]] },
  appointment: { useForm: true, questions: [['name', 'text', true], ['consultType', 'text', true], ['date', 'date', true], ['time', 'time', true], ['comments', 'textarea', false]] },
  customize: { useForm: true, questions: [['product', 'product', true], ['quantity', 'number', true], ['specs', 'textarea', true], ['date', 'date', false], ['name', 'text', true]] },
  contact: { useForm: false, questions: [['question', 'textarea', false]] },
};

let seq = 0;
const qid = () => `q${Date.now().toString(36)}${(seq++).toString(36)}`;

export function templateQuestions(type: ActionType): ActionQuestion[] {
  return TEMPLATES[type].questions.map(([key, qtype, required, optionKeys]) => ({ id: qid(), type: qtype, required, labelKey: key, optionKeys }));
}

export function newAction(type: ActionType, enabled = false): ActionDef {
  return { id: `act_${type}`, type, enabled, allProducts: true, showOnHome: type === 'table' || type === 'booking' || type === 'appointment', useForm: TEMPLATES[type].useForm, questions: templateQuestions(type) };
}

/** Configuración inicial: todas las acciones disponibles, solo "Contactar por WhatsApp" activa (como antes). */
export function defaultActionsConfig(): ActionsConfig {
  return { enabled: true, actions: ACTION_TYPES.map((t) => newAction(t, t === 'contact')) };
}

/** Configuración efectiva del menú, completando acciones nuevas que se agreguen al sistema en el futuro. */
export function actionsOf(content: Pick<MenuContent, 'actions'>): ActionsConfig {
  const cfg = content.actions ?? defaultActionsConfig();
  const missing = ACTION_TYPES.filter((t) => !cfg.actions.some((a) => a.type === t)).map((t) => newAction(t));
  return missing.length ? { ...cfg, actions: [...cfg.actions, ...missing] } : cfg;
}

/** Número de WhatsApp utilizable (si no hay, no se muestra ningún botón). */
export function hasWhatsapp(whatsapp: string) {
  return whatsapp.replace(/\D/g, '').length >= 9 && !!whatsappHref(whatsapp);
}

/** Botones de un producto: los generales, los elegidos para él, o ninguno. */
export function productActions(content: Pick<MenuContent, 'actions' | 'info'>, product: Product): ActionDef[] {
  if (!hasWhatsapp(content.info.whatsapp)) return [];
  const cfg = actionsOf(content);
  if (!cfg.enabled) return [];
  const active = cfg.actions.filter((a) => a.enabled);
  const pa = product.actions;
  if (pa?.mode === 'none') return [];
  if (pa?.mode === 'custom') return active.filter((a) => pa.ids?.includes(a.id));
  return active.filter((a) => a.allProducts);
}

/** Botones generales de la página principal (ej. "Reservar una mesa"). */
export function homeActions(content: Pick<MenuContent, 'actions' | 'info'>): ActionDef[] {
  if (!hasWhatsapp(content.info.whatsapp)) return [];
  const cfg = actionsOf(content);
  return cfg.enabled ? cfg.actions.filter((a) => a.enabled && a.showOnHome) : [];
}

import { useState } from 'react';
import type { ActionDef, ActionQuestion, ActionsConfig, QuestionType } from '@/domain/types';
import { QUESTION_TYPES } from '@/domain/types';
import { actionText } from '@/i18n/actions';
import { whatsappHref } from '@/lib/contact';
import { IconTrash, IconPlus, IconChevron } from '@/ui/icons';
import { useT, useEdLocale } from '@/features/editor/i18n';
import { actionsOf, hasWhatsapp, templateQuestions } from '@/features/actions/templates';
import { questionLabel, questionOptions } from '@/features/actions/text';
import { useEditor } from '../useEditorStore';

const TYPE_NAMES: Record<QuestionType, string> = {
  text: 'Texto corto', textarea: 'Texto largo', select: 'Selección', date: 'Fecha', time: 'Hora', number: 'Cantidad', product: 'Producto del menú',
};

/** Botones y acciones de productos: qué botones hay, para qué productos y qué preguntan antes de abrir WhatsApp. */
export function ActionsPanel() {
  const t = useT();
  const { locale: edLocale } = useEdLocale();
  const { draft, update } = useEditor();
  const cfg = actionsOf(draft);
  const [openId, setOpenId] = useState<string | null>(null);
  const setCfg = (fn: (c: ActionsConfig) => ActionsConfig) => update((d) => ({ ...d, actions: fn(actionsOf(d)) }));
  const setAction = (id: string, patch: Partial<ActionDef>) =>
    setCfg((c) => ({ ...c, actions: c.actions.map((a) => (a.id === id ? { ...a, ...patch } : a)) }));
  const wa = draft.info.whatsapp;
  const waOk = hasWhatsapp(wa);
  const tx = actionText(edLocale);

  return (
    <section className="ed-panel">
      <div className="ed-panel__head">
        <div>
          <h2>{t('Botones y acciones')}</h2>
          <p className="ed-muted">{t('Elegí qué botones ven tus clientes en cada producto. Al tocarlos, completan unas preguntas y se abre WhatsApp con el mensaje listo para enviarte.')}</p>
        </div>
      </div>

      <div className="form">
        <div className="ed-card">
          <h3 className="ed-card__title">{t('WhatsApp del negocio')}</h3>
          <label className="field">
            <span>{t('Número que recibe los mensajes')}</span>
            <input type="tel" inputMode="tel" dir="ltr" value={wa} placeholder="050-000-0000" onChange={(e) => update((d) => ({ ...d, info: { ...d.info, whatsapp: e.target.value } }))} />
          </label>
          {waOk ? (
            <p className="ed-ok">✓ {t('Los mensajes llegan a')} <a href={whatsappHref(wa)} target="_blank" rel="noopener noreferrer" dir="ltr">+{whatsappHref(wa).replace('https://wa.me/', '')}</a></p>
          ) : (
            <p className="form__error">{t('Sin un número de WhatsApp válido no se muestra ningún botón.')}</p>
          )}
        </div>

        <label className="switch switch--row ed-card">
          <input type="checkbox" checked={cfg.enabled} onChange={(e) => setCfg((c) => ({ ...c, enabled: e.target.checked }))} />
          <span className="switch__label">{t('Mostrar botones de acción en el menú')}</span>
        </label>

        {cfg.enabled && (
          <div className="ed-actions">
            {cfg.actions.map((a) => {
              const open = openId === a.id;
              return (
                <div key={a.id} className={`ed-card ed-action${a.enabled ? ' is-on' : ''}`}>
                  <div className="ed-action__head">
                    <button type="button" className="ed-action__title" onClick={() => setOpenId(open ? null : a.id)} aria-expanded={open}>
                      <strong>{tx.label[a.type]}</strong>
                      <span className="ed-muted">{actionSummary(a, t)}</span>
                    </button>
                    <label className="switch" title={t('Activar')}>
                      <input type="checkbox" checked={a.enabled} onChange={(e) => { setAction(a.id, { enabled: e.target.checked }); if (e.target.checked) setOpenId(a.id); }} />
                    </label>
                  </div>

                  {open && (
                    <div className="ed-action__body">
                      <label className="field">
                        <span>{t('Texto del botón')} <em className="ed-muted">{t('· opcional')}</em></span>
                        <input dir="auto" value={a.label ?? ''} placeholder={tx.label[a.type]} maxLength={40} onChange={(e) => setAction(a.id, { label: e.target.value })} />
                      </label>
                      <label className="switch switch--row">
                        <input type="checkbox" checked={a.allProducts} onChange={(e) => setAction(a.id, { allProducts: e.target.checked })} />
                        <span className="switch__label">{t('En todos los productos')}</span>
                      </label>
                      <p className="ed-muted">{t('Si lo desactivás, el botón solo aparece en los productos donde lo elijas (Productos → editar → Botones de este producto).')}</p>
                      <label className="switch switch--row">
                        <input type="checkbox" checked={a.showOnHome} onChange={(e) => setAction(a.id, { showOnHome: e.target.checked })} />
                        <span className="switch__label">{t('También en la página principal')}</span>
                      </label>
                      <label className="switch switch--row">
                        <input type="checkbox" checked={a.useForm} onChange={(e) => setAction(a.id, { useForm: e.target.checked })} />
                        <span className="switch__label">{t('Hacer preguntas antes de abrir WhatsApp')}</span>
                      </label>
                      {a.useForm && <QuestionsEditor action={a} onChange={(questions) => setAction(a.id, { questions })} />}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

function actionSummary(a: ActionDef, t: ReturnType<typeof useT>) {
  if (!a.enabled) return t('Desactivado');
  const parts = [a.allProducts ? t('todos los productos') : t('productos elegidos')];
  if (a.showOnHome) parts.push(t('página principal'));
  parts.push(a.useForm ? t('{n} preguntas', { n: a.questions.length }) : t('abre WhatsApp directo'));
  return parts.join(' · ');
}

function QuestionsEditor({ action, onChange }: { action: ActionDef; onChange: (q: ActionQuestion[]) => void }) {
  const t = useT();
  const { locale } = useEdLocale();
  const qs = action.questions;
  const patch = (i: number, p: Partial<ActionQuestion>) => onChange(qs.map((q, j) => (j === i ? { ...q, ...p } : q)));
  const move = (i: number, d: -1 | 1) => {
    const j = i + d;
    if (j < 0 || j >= qs.length) return;
    const next = [...qs];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };

  return (
    <div className="ed-qs">
      <span className="ed-qs__title">{t('Preguntas')}</span>
      {qs.map((q, i) => (
        <div key={q.id} className="ed-q">
          <div className="ed-q__row">
            <input
              dir="auto"
              className="ed-q__label"
              value={questionLabel(q, locale)}
              aria-label={t('Pregunta')}
              onChange={(e) => patch(i, { label: e.target.value, labelKey: undefined })}
            />
          </div>
          <div className="ed-q__row ed-q__meta">
            <select value={q.type} onChange={(e) => patch(i, { type: e.target.value as QuestionType })} aria-label={t('Tipo de respuesta')}>
              {QUESTION_TYPES.map((ty) => <option key={ty} value={ty}>{t(TYPE_NAMES[ty])}</option>)}
            </select>
            <label className="ed-q__req">
              <input type="checkbox" checked={q.required} onChange={(e) => patch(i, { required: e.target.checked })} />
              {t('Obligatoria')}
            </label>
            <span className="ed-q__tools">
              <button type="button" className="ed-icon-btn" onClick={() => move(i, -1)} disabled={i === 0} aria-label={t('Subir')}><IconChevron size={16} className="rot-up" /></button>
              <button type="button" className="ed-icon-btn" onClick={() => move(i, 1)} disabled={i === qs.length - 1} aria-label={t('Bajar')}><IconChevron size={16} className="rot-down" /></button>
              <button type="button" className="ed-icon-btn" onClick={() => onChange(qs.filter((_, j) => j !== i))} aria-label={t('Eliminar')}><IconTrash size={16} /></button>
            </span>
          </div>
          {q.type === 'select' && (
            <label className="field">
              <span className="ed-muted">{t('Opciones (una por línea)')}</span>
              <textarea
                dir="auto"
                rows={Math.max(3, questionOptions(q, locale, true).length)}
                value={questionOptions(q, locale, true).join('\n')}
                onChange={(e) => patch(i, { options: e.target.value.split('\n').map((x) => x.replace(/\s+$/, '')), optionKeys: undefined })}
                onBlur={(e) => patch(i, { options: e.target.value.split('\n').map((x) => x.trim()).filter(Boolean), optionKeys: undefined })}
              />
            </label>
          )}
        </div>
      ))}
      <div className="ed-qs__buttons">
        <button
          type="button"
          className="ed-btn ed-btn--ghost ed-btn--sm"
          onClick={() => onChange([...qs, { id: `q${Date.now().toString(36)}`, type: 'text', required: false, label: '' }])}
        >
          <IconPlus size={16} /> {t('Agregar pregunta')}
        </button>
        <button type="button" className="ed-btn ed-btn--ghost ed-btn--sm" onClick={() => onChange(templateQuestions(action.type))}>
          {t('Restaurar preguntas originales')}
        </button>
      </div>
      <p className="ed-muted">{t('El producto, su precio y la opción elegida se agregan solos al mensaje cuando el cliente abre el botón desde un producto.')}</p>
    </div>
  );
}

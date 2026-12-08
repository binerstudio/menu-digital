import { useMemo, useState, type ReactNode } from 'react';
import type { ActionDef, ActionQuestion, ActionType, MenuContent, Product } from '@/domain/types';
import { formatPrice, useLocale } from '@/i18n';
import { actionText } from '@/i18n/actions';
import { whatsappHref } from '@/lib/contact';
import { Sheet } from '@/ui/Sheet';
import { SmartImage } from '@/ui/SmartImage';
import { IconBack, IconCheck, IconClock, IconPin, IconWhatsapp } from '@/ui/icons';
import { actionLabel, buildMessage, questionLabel, questionOptions, type Answers } from './text';

/* ───────── Iconos por tipo de acción ───────── */
const I = (d: ReactNode) => (
  <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>{d}</svg>
);
const ICONS: Record<ActionType, ReactNode> = {
  order: I(<><path d="M5 7h14l-1.4 9.2a2 2 0 0 1-2 1.8H8.4a2 2 0 0 1-2-1.8z" /><path d="M9 7a3 3 0 0 1 6 0" /></>),
  table: I(<><path d="M4 9h16M6 9v10M18 9v10M8 5h8" /></>),
  booking: I(<><rect x="4" y="5" width="16" height="15" rx="2.5" /><path d="M4 10h16M9 3v4M15 3v4" /><path d="M9.5 14.5l1.8 1.8 3.4-3.6" /></>),
  availability: I(<><circle cx="12" cy="12" r="8.5" /><path d="M8.5 12.2l2.4 2.4 4.6-4.8" /></>),
  info: I(<><circle cx="12" cy="12" r="8.5" /><path d="M12 11v5M12 8h.01" /></>),
  appointment: I(<><rect x="4" y="5" width="16" height="15" rx="2.5" /><path d="M4 10h16M9 3v4M15 3v4M12 13v3l2 1" /></>),
  customize: I(<><path d="M4 20l4-1 10-10-3-3L5 16z" /><path d="M13 7l3 3" /></>),
  contact: <IconWhatsapp size={19} />,
};

/** Botones de acción. El primero se destaca; el resto, más discretos. */
export function ActionButtons({ actions, menu, product, variant = 'stack' }: { actions: ActionDef[]; menu: MenuContent; product?: Product; variant?: 'stack' | 'row' }) {
  const { locale } = useLocale();
  const [open, setOpen] = useState<ActionDef | null>(null);
  if (!actions.length) return null;
  return (
    <>
      <div className={`acts acts--${variant}`}>
        {actions.map((a, i) => {
          const cls = `act${i === 0 && variant === 'stack' ? ' act--primary' : ''}`;
          const label = actionLabel(a, locale);
          if (!a.useForm) {
            // Sin formulario: abre WhatsApp directo con el mensaje (y el producto, si lo hay).
            const msg = buildMessage({ action: { ...a, questions: [] }, locale, product, answers: {}, products: menu.products });
            return (
              <a key={a.id} className={cls} href={whatsappHref(menu.info.whatsapp, msg)} target="_blank" rel="noopener noreferrer">
                {ICONS[a.type]}
                <span>{label}</span>
              </a>
            );
          }
          return (
            <button key={a.id} type="button" className={cls} onClick={() => setOpen(a)}>
              {ICONS[a.type]}
              <span>{label}</span>
            </button>
          );
        })}
      </div>
      {open && <ActionSheet action={open} menu={menu} product={product} onClose={() => setOpen(null)} />}
    </>
  );
}

/** Formulario: preguntas → revisión del mensaje → WhatsApp (el cliente lo envía). */
function ActionSheet({ action, menu, product, onClose }: { action: ActionDef; menu: MenuContent; product?: Product; onClose: () => void }) {
  const { locale } = useLocale();
  const tx = actionText(locale);
  const [answers, setAnswers] = useState<Answers>(() => {
    const init: Answers = {};
    for (const q of action.questions) if (q.type === 'number') init[q.id] = '1';
    return init;
  });
  const [optionId, setOptionId] = useState<string | undefined>(product?.options?.[0]?.id);
  const [step, setStep] = useState<'form' | 'review'>('form');
  const [showErrors, setShowErrors] = useState(false);

  // Preguntas visibles: la de "producto" no se muestra si se abrió desde un producto.
  const visible = action.questions.filter((q) => !(q.type === 'product' && product));
  const pickedProduct = product ?? menu.products.find((p) => p.id === answers[action.questions.find((q) => q.type === 'product')?.id ?? '']);
  const productOptions = pickedProduct?.options?.length ? pickedProduct.options : null;
  const askOption = !!productOptions && (action.type === 'order' || action.type === 'customize' || action.type === 'availability');

  const missing = visible.filter((q) => q.required && !(answers[q.id] ?? '').trim());
  const message = useMemo(
    () => buildMessage({ action, locale, product: pickedProduct, optionId: askOption ? optionId : undefined, answers, products: menu.products }),
    [action, locale, pickedProduct, optionId, askOption, answers, menu.products],
  );
  const href = whatsappHref(menu.info.whatsapp, message);
  const set = (id: string, v: string) => setAnswers((a) => ({ ...a, [id]: v }));

  return (
    <Sheet open onClose={onClose} title={actionLabel(action, locale)} closeLabel={tx.ui.close} className="af">
      {product && (
        <div className="af__product">
          <SmartImage src={product.images[0]?.url} alt="" className="af__thumb" />
          <div>
            <strong>{product.name}</strong>
            <span>{formatPrice(productOptions?.find((o) => o.id === optionId)?.priceAgorot ?? product.priceAgorot, locale)}</span>
          </div>
        </div>
      )}

      {step === 'form' ? (
        <form
          className="af__form"
          onSubmit={(e) => {
            e.preventDefault();
            if (missing.length) return setShowErrors(true);
            setStep('review');
          }}
          noValidate
        >
          {askOption && productOptions && (
            <Field label={tx.ui.option} required>
              <Chips options={productOptions.map((o) => ({ value: o.id, label: `${o.label} · ${formatPrice(o.priceAgorot, locale)}` }))} value={optionId ?? ''} onChange={setOptionId} />
            </Field>
          )}
          {visible.map((q) => (
            <Field key={q.id} label={questionLabel(q, locale)} required={q.required} optionalText={tx.ui.optional} error={showErrors && q.required && !(answers[q.id] ?? '').trim()}>
              <QuestionInput q={q} value={answers[q.id] ?? ''} onChange={(v) => set(q.id, v)} menu={menu} />
            </Field>
          ))}
          {showErrors && missing.length > 0 && <p className="af__error" role="alert">{tx.ui.fillRequired}</p>}
          <button className="btn btn--primary af__next">{tx.ui.review}</button>
        </form>
      ) : (
        <div className="af__review">
          <p className="af__review-title">{tx.ui.reviewTitle}</p>
          <div className="af__bubble" dir="auto">{message}</div>
          <p className="af__note">{tx.ui.whatsappNote}</p>
          <div className="af__actions">
            <button type="button" className="btn btn--ghost" onClick={() => setStep('form')}>
              <IconBack size={17} className="flip-rtl" /> {tx.ui.edit}
            </button>
            <a className="btn btn--whatsapp" href={href} target="_blank" rel="noopener noreferrer" onClick={() => setTimeout(onClose, 400)}>
              <IconWhatsapp size={19} /> {tx.ui.send}
            </a>
          </div>
        </div>
      )}
    </Sheet>
  );
}

function Field({ label, required, optionalText, error, children }: { label: string; required?: boolean; optionalText?: string; error?: boolean; children: ReactNode }) {
  return (
    <div className={`af__field${error ? ' has-error' : ''}`}>
      <span className="af__label">
        {label}
        {!required && optionalText && <em> · {optionalText}</em>}
      </span>
      {children}
    </div>
  );
}

function Chips({ options, value, onChange }: { options: { value: string; label: string }[]; value: string; onChange: (v: string) => void }) {
  return (
    <div className="af__chips" role="radiogroup">
      {options.map((o) => (
        <button key={o.value} type="button" role="radio" aria-checked={value === o.value} className={`af__chip${value === o.value ? ' is-on' : ''}`} onClick={() => onChange(o.value)}>
          {value === o.value && <IconCheck size={15} />}
          {o.label}
        </button>
      ))}
    </div>
  );
}

function QuestionInput({ q, value, onChange, menu }: { q: ActionQuestion; value: string; onChange: (v: string) => void; menu: MenuContent }) {
  const { locale } = useLocale();
  const tx = actionText(locale);
  switch (q.type) {
    case 'textarea':
      return <textarea className="af__input" rows={3} dir="auto" value={value} onChange={(e) => onChange(e.target.value)} />;
    case 'date': {
      const today = new Date().toISOString().slice(0, 10);
      return (
        <label className="af__input af__input--icon">
          <IconClock size={17} />
          <input type="date" min={today} value={value} onChange={(e) => onChange(e.target.value)} />
        </label>
      );
    }
    case 'time':
      return (
        <label className="af__input af__input--icon">
          <IconClock size={17} />
          <input type="time" value={value} onChange={(e) => onChange(e.target.value)} />
        </label>
      );
    case 'number': {
      const n = Math.max(0, Number(value) || 0);
      return (
        <div className="af__stepper">
          <button type="button" onClick={() => onChange(String(Math.max(1, n - 1)))} aria-label="−">−</button>
          <input inputMode="numeric" value={value} onChange={(e) => onChange(e.target.value.replace(/\D/g, '').slice(0, 4))} />
          <button type="button" onClick={() => onChange(String(n + 1))} aria-label="+">+</button>
        </div>
      );
    }
    case 'select': {
      const opts = questionOptions(q, locale);
      return opts.length <= 6 ? (
        <Chips options={opts.map((o) => ({ value: o, label: o }))} value={value} onChange={onChange} />
      ) : (
        <select className="af__input" value={value} onChange={(e) => onChange(e.target.value)}>
          <option value="">{tx.ui.choose}</option>
          {opts.map((o) => <option key={o} value={o}>{o}</option>)}
        </select>
      );
    }
    case 'product':
      return (
        <select className="af__input" value={value} onChange={(e) => onChange(e.target.value)}>
          <option value="">{tx.ui.choose}</option>
          {[...menu.products].sort((a, b) => a.sortOrder - b.sortOrder).filter((p) => !p.soldOut).map((p) => (
            <option key={p.id} value={p.id}>{p.name}</option>
          ))}
        </select>
      );
    default:
      return <input className="af__input" dir="auto" value={value} onChange={(e) => onChange(e.target.value)} />;
  }
}

export { IconPin };

/**
 * Empleados: nombre y puesto, tarifa y tipo de pago (mensual o por hora).
 * "Registrar horas y pago" anota un gasto en la categoría Sueldos con el empleado vinculado,
 * así los sueldos suman en Gastos, Estadísticas e Historial sin cargar nada dos veces.
 */
import { useState } from 'react';
import type { DashT } from './i18n';
import { addDays, todayIL } from './dates';
import { evalAmount, type Employee, type Entry } from './service';
import { Ico, Sheet } from './ui';

export interface EmpDraft { id?: string; name: string; role: string; pay_type: 'monthly' | 'hourly'; rate: string }
export interface PayDraft { employee: Employee; hours: string; amount: string; day: string; note: string }

export function EmployeesView({ list, entries, t, money, intl, onAdd, onEdit, onPay, onDelete }: {
  list: Employee[]; entries: Entry[]; t: DashT; money: (n: number) => string; intl: string;
  onAdd: () => void; onEdit: (e: Employee) => void; onPay: (e: Employee) => void; onDelete: (e: Employee) => void;
}) {
  const paid = (id: string) => entries.filter((x) => x.employee_id === id).reduce((n, x) => n + x.amount, 0);
  const hours = (id: string) => entries.filter((x) => x.employee_id === id).reduce((n, x) => n + (x.hours ?? 0), 0);
  const last = (id: string) => entries.filter((x) => x.employee_id === id).sort((a, b) => (a.day < b.day ? 1 : -1))[0]?.day;
  const total = list.reduce((n, e) => n + paid(e.id), 0);
  const fmtDay = (d: string) => new Intl.DateTimeFormat(intl, { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(`${d}T12:00:00Z`));
  const num = new Intl.NumberFormat(intl, { maximumFractionDigits: 1 });
  return (
    <>
      <section className="dz-kpis dz-kpis--2">
        <div className="dz-kpi">
          <span className="dz-kpi__ico dz-kpi__ico--acc"><Ico n="employees" /></span>
          <p className="dz-kpi__label">{t('activeEmployees')}</p>
          <p className="dz-kpi__value" dir="ltr">{list.filter((e) => e.active).length}</p>
        </div>
        <div className="dz-kpi">
          <span className="dz-kpi__ico dz-kpi__ico--exp"><Ico n="wallet" /></span>
          <p className="dz-kpi__label">{t('payroll')}</p>
          <p className="dz-kpi__value" dir="ltr">{money(total)}</p>
        </div>
      </section>

      <section className="dz-card">
        <div className="dz-card__head">
          <h2>{t('employees')}</h2>
          <button type="button" className="dz-btn dz-btn--sm" onClick={onAdd}><Ico n="plus" size={16} />{t('addEmployee')}</button>
        </div>
        {!list.length ? (
          <p className="dz-muted">{t('noEmployees')}</p>
        ) : (
          <div className="dz-emps">
            <div className="dz-emps__head" aria-hidden="true">
              <span>{t('empName')}</span><span>{t('rate')}</span><span>{t('payType')}</span><span>{t('paidPeriod')}</span><span>{t('actions')}</span>
            </div>
            <ul>
              {list.map((e) => (
                <li key={e.id} className="dz-emp">
                  <span className="dz-emp__who">
                    <i className="dz-emp__av" aria-hidden="true">{e.name.trim().slice(0, 1).toUpperCase()}</i>
                    <span><b>{e.name}</b>{e.role && <small>{e.role}</small>}</span>
                  </span>
                  <span className="dz-emp__rate" dir="ltr">{money(e.rate)} <small>{e.pay_type === 'hourly' ? t('perHour') : t('perMonth')}</small></span>
                  <span><i className={`dz-pill dz-pill--${e.pay_type}`}>{e.pay_type === 'hourly' ? t('payHourly') : t('payMonthly')}</i></span>
                  <span className="dz-emp__paid">
                    <b dir="ltr">{money(paid(e.id))}</b>
                    <small>{e.pay_type === 'hourly' && hours(e.id) > 0 ? `${num.format(hours(e.id))} ${t('hShort')} · ` : ''}{last(e.id) ? `${t('lastPay')}: ${fmtDay(last(e.id)!)}` : t('never')}</small>
                  </span>
                  <span className="dz-emp__act">
                    <button type="button" className="dz-btn dz-btn--sm" onClick={() => onPay(e)}><Ico n="clock" size={16} />{t('logPay')}</button>
                    <button type="button" className="dz-icon" onClick={() => onEdit(e)} aria-label={`${t('edit')}: ${e.name}`}><Ico n="edit" size={18} /></button>
                    <button type="button" className="dz-icon dz-icon--danger" onClick={() => onDelete(e)} aria-label={`${t('delete')}: ${e.name}`}><Ico n="trash" size={18} /></button>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>
    </>
  );
}

export function EmployeeSheet({ draft, t, onClose, onSave }: { draft: EmpDraft; t: DashT; onClose: () => void; onSave: (d: EmpDraft) => Promise<void> }) {
  const [d, setD] = useState(draft);
  const [busy, setBusy] = useState(false);
  const rate = evalAmount(d.rate);
  return (
    <Sheet title={draft.id ? t('editEmployee') : t('addEmployee')} onClose={onClose}>
      <div className="dz-entry">
        <label className="dz-field"><span>{t('empName')}</span><input autoFocus value={d.name} maxLength={60} dir="auto" onChange={(e) => setD((x) => ({ ...x, name: e.target.value }))} /></label>
        <label className="dz-field"><span>{t('role')}</span><input value={d.role} maxLength={60} dir="auto" onChange={(e) => setD((x) => ({ ...x, role: e.target.value }))} /></label>
        <div className="dz-field">
          <span>{t('payType')}</span>
          <div className="dz-seg" role="tablist">
            {(['monthly', 'hourly'] as const).map((k) => (
              <button key={k} type="button" role="tab" aria-selected={d.pay_type === k} className={d.pay_type === k ? 'is-on' : ''} onClick={() => setD((x) => ({ ...x, pay_type: k }))}>
                {k === 'monthly' ? t('payMonthly') : t('payHourly')}
              </button>
            ))}
          </div>
        </div>
        <label className="dz-amount">
          <span>{t('rate')} ({d.pay_type === 'hourly' ? t('perHour') : t('perMonth')})</span>
          <input inputMode="decimal" dir="ltr" value={d.rate} placeholder="0" onChange={(e) => setD((x) => ({ ...x, rate: e.target.value.replace(/[^\d.,]/g, '') }))} />
          <small>₪</small>
        </label>
        <div className="dz-entry__foot">
          <button type="button" className="dz-btn dz-btn--lg" disabled={busy || !d.name.trim() || rate == null || rate < 0} onClick={async () => { setBusy(true); await onSave(d); setBusy(false); }}>{t('save')}</button>
        </div>
      </div>
    </Sheet>
  );
}

export function PaySheet({ draft, t, money, onClose, onSave }: { draft: PayDraft; t: DashT; money: (n: number) => string; onClose: () => void; onSave: (d: PayDraft) => Promise<void> }) {
  const [d, setD] = useState(draft);
  const [busy, setBusy] = useState(false);
  const today = todayIL();
  const hourly = d.employee.pay_type === 'hourly';
  const h = evalAmount(d.hours);
  // Por hora: el monto sale solo (horas × tarifa) y se puede corregir.
  const auto = hourly && h != null ? Math.round(h * d.employee.rate * 100) / 100 : null;
  const amount = evalAmount(d.amount) ?? auto;
  return (
    <Sheet title={`${t('logPay')} · ${d.employee.name}`} onClose={onClose}>
      <div className="dz-entry">
        {hourly && (
          <label className="dz-amount">
            <span>{t('hours')}</span>
            <input autoFocus inputMode="decimal" dir="ltr" value={d.hours} placeholder="0" onChange={(e) => setD((x) => ({ ...x, hours: e.target.value.replace(/[^\d.+]/g, ''), amount: '' }))} />
            <small dir="ltr">× {money(d.employee.rate)}{auto != null ? ` = ${money(auto)}` : ''}</small>
          </label>
        )}
        <label className="dz-amount">
          <span>{t('payAmount')}</span>
          <input autoFocus={!hourly} inputMode="decimal" dir="ltr" value={d.amount} placeholder={auto != null ? String(auto) : String(d.employee.rate)} onChange={(e) => setD((x) => ({ ...x, amount: e.target.value.replace(/[^\d.+]/g, '') }))} />
          <small>{t('calcHint')}</small>
        </label>
        <div className="dz-field">
          <span>{t('date')}</span>
          <div className="dz-dates">
            <button type="button" aria-pressed={d.day === today} className={d.day === today ? 'is-on' : ''} onClick={() => setD((x) => ({ ...x, day: today }))}>{t('today')}</button>
            <button type="button" aria-pressed={d.day === addDays(today, -1)} className={d.day === addDays(today, -1) ? 'is-on' : ''} onClick={() => setD((x) => ({ ...x, day: addDays(today, -1) }))}>{t('yesterday')}</button>
            <input type="date" value={d.day} max={today} onChange={(e) => e.target.value && setD((x) => ({ ...x, day: e.target.value }))} aria-label={t('date')} />
          </div>
        </div>
        <label className="dz-field"><span>{t('note')}</span><input value={d.note} maxLength={200} onChange={(e) => setD((x) => ({ ...x, note: e.target.value }))} dir="auto" /></label>
        <div className="dz-entry__foot">
          <button type="button" className="dz-btn dz-btn--lg" disabled={busy || amount == null || amount <= 0} onClick={async () => { setBusy(true); await onSave({ ...d, amount: String(amount ?? '') }); setBusy(false); }}>
            {t('save')}{amount != null && amount > 0 ? ` · ${money(amount)}` : ''}
          </button>
        </div>
      </div>
    </Sheet>
  );
}

/** Si el monto no viene escrito, el pago mensual usa el sueldo completo. */
export const payDefault = (e: Employee) => (e.pay_type === 'monthly' ? String(e.rate) : '');

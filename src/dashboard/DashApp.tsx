/**
 * Business Dashboard (/dashboard): "una calculadora con memoria" para cualquier negocio.
 * Enlace libre: cada persona crea su cuenta y ve SOLO sus datos. Carga manual de ingresos,
 * gastos y clientes; ganancia, promedio por cliente y comparación con el período anterior;
 * gráficos simples. No se conecta con menús ni páginas.
 */
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { config } from '@/config/env';
import { services } from '@/services';
import { ensureStylesheet } from '@/lib/assets';
import { DASH_LOCALES, DEFAULT_CATEGORIES, intlOf, useDashLocale, type DashKey, type DashLocale, type DashT } from './i18n';
import { addDays, buckets, monthStart, periodRange, periodTitle, shift, todayIL, type PeriodKind } from './dates';
import { dashServiceFor, errorCode, evalAmount, expandRecurring, type Category, type DashService, type Entry, type Kind, type Recurring, type Settings } from './service';
import { CategoryBars, ColumnsChart, useCount } from './charts';

/* ───────── Cuentas ───────── */
const DEMO = config.authProvider === 'demo' || config.dataProvider !== 'supabase';
const DEMO_ACC = 'dash.demo.accounts';
const DEMO_SES = 'dash.demo.session';
const readJson = <T,>(k: string, d: T): T => {
  try {
    return (JSON.parse(localStorage.getItem(k) ?? 'null') as T) ?? d;
  } catch {
    return d;
  }
};

const auth = {
  async current(): Promise<string | null> {
    if (DEMO) return readJson<string | null>(DEMO_SES, null);
    const s = await services.auth.getSession();
    return s?.email ?? null;
  },
  async signIn(login: string, password: string): Promise<string | null> {
    if (DEMO) {
      const acc = readJson<Record<string, string>>(DEMO_ACC, {});
      const u = login.trim().toLowerCase();
      if (acc[u] !== password) return 'invalid_credentials';
      localStorage.setItem(DEMO_SES, JSON.stringify(u));
      return null;
    }
    const r = await services.auth.signIn(login.trim(), password);
    return r.ok ? null : r.error === 'invalid_credentials' || r.error === 'not_configured' || r.error === 'rate_limited' || r.error === 'network' ? r.error : 'generic';
  },
  async signUp(input: { username: string; password: string; email: string; business: string; website: string }): Promise<string | null> {
    if (DEMO) {
      const u = input.username.trim().toLowerCase();
      if (!/^[a-z0-9._-]{3,30}$/.test(u)) return 'bad_username';
      if (input.password.length < 8 || !/\d/.test(input.password) || !/\p{L}/u.test(input.password)) return 'weak_password';
      const acc = readJson<Record<string, string>>(DEMO_ACC, {});
      if (acc[u]) return 'username_taken';
      acc[u] = input.password;
      localStorage.setItem(DEMO_ACC, JSON.stringify(acc));
      localStorage.setItem(DEMO_SES, JSON.stringify(u));
      if (input.business) await dashServiceFor(u).saveSettings({ business_name: input.business });
      return null;
    }
    try {
      const res = await fetch('/api/dash/signup', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(input) });
      const body = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string; login?: string };
      if (!res.ok || !body.ok) return body.error === 'PGRST205' || res.status === 404 || res.status === 503 ? 'not_configured' : body.error ?? 'generic';
      return auth.signIn(body.login ?? input.username, input.password);
    } catch {
      return 'network';
    }
  },
  async signOut() {
    if (DEMO) localStorage.removeItem(DEMO_SES);
    else await services.auth.signOut();
  },
};

const ERRORS = new Set(['invalid_credentials', 'username_taken', 'bad_username', 'weak_password', 'bad_email', 'email_in_use', 'rate_limited', 'not_configured', 'network', 'mismatch']);
const errText = (t: DashT, code: string) => t(ERRORS.has(code) ? (`e_${code}` as DashKey) : 'e_generic');

/* ───────── Aplicación ───────── */
export default function DashApp() {
  const { locale, setLocale, t } = useDashLocale();
  const [css, setCss] = useState(false);
  const [user, setUser] = useState<string | null | undefined>(undefined);
  useEffect(() => {
    ensureStylesheet('dashboard').then(() => setCss(true));
    auth.current().then(setUser);
    document.title = 'Business Dashboard · RosenStudio';
  }, []);
  if (!css || user === undefined) return <div className="dz-boot" aria-busy="true" />;
  return (
    <div className="dz" lang={locale} dir={locale === 'he' ? 'rtl' : 'ltr'}>
      {user ? <Board key={user} user={user} locale={locale} setLocale={setLocale} t={t} onLogout={async () => { await auth.signOut(); setUser(null); }} />
        : <Welcome locale={locale} setLocale={setLocale} t={t} onIn={async () => setUser(await auth.current())} />}
    </div>
  );
}

function LangPick({ locale, setLocale }: { locale: DashLocale; setLocale: (l: DashLocale) => void }) {
  return (
    <div className="dz-langs" role="group">
      {DASH_LOCALES.map((l) => (
        <button key={l.id} type="button" lang={l.id} aria-pressed={locale === l.id} className={locale === l.id ? 'is-on' : ''} onClick={() => setLocale(l.id)}>{l.name}</button>
      ))}
    </div>
  );
}

/* ───────── Entrada / alta ───────── */
function Welcome({ locale, setLocale, t, onIn }: { locale: DashLocale; setLocale: (l: DashLocale) => void; t: DashT; onIn: () => void }) {
  const [mode, setMode] = useState<'login' | 'signup'>('signup');
  const [f, setF] = useState({ login: '', username: '', password: '', password2: '', email: '', business: '', website: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF((x) => ({ ...x, [k]: e.target.value }));
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setErr('');
    if (mode === 'signup' && f.password !== f.password2) return setErr(t('e_mismatch'));
    setBusy(true);
    const code = mode === 'login' ? await auth.signIn(f.login, f.password) : await auth.signUp({ username: f.username, password: f.password, email: f.email, business: f.business, website: f.website });
    setBusy(false);
    if (code) setErr(errText(t, code));
    else onIn();
  };
  return (
    <main className="dz-welcome">
      <LangPick locale={locale} setLocale={setLocale} />
      <section className="dz-welcome__card">
        <div className="dz-welcome__brand">
          <span className="dz-logo" aria-hidden="true"><i /><i /><i /></span>
          <div><h1>Business Dashboard</h1><p>{t('tagline')}</p></div>
        </div>
        <div className="dz-seg" role="tablist">
          <button type="button" role="tab" aria-selected={mode === 'signup'} className={mode === 'signup' ? 'is-on' : ''} onClick={() => { setMode('signup'); setErr(''); }}>{t('signup')}</button>
          <button type="button" role="tab" aria-selected={mode === 'login'} className={mode === 'login' ? 'is-on' : ''} onClick={() => { setMode('login'); setErr(''); }}>{t('login')}</button>
        </div>
        <form onSubmit={submit} className="dz-form">
          {mode === 'login' ? (
            <>
              <label className="dz-field"><span>{t('userOrEmail')}</span><input value={f.login} onChange={set('login')} autoComplete="username" autoCapitalize="none" required dir="ltr" /></label>
              <label className="dz-field"><span>{t('password')}</span><input type="password" value={f.password} onChange={set('password')} autoComplete="current-password" required dir="ltr" /></label>
            </>
          ) : (
            <>
              <label className="dz-field"><span>{t('businessName')}</span><input value={f.business} onChange={set('business')} maxLength={60} dir="auto" /></label>
              <label className="dz-field"><span>{t('username')}</span><input value={f.username} onChange={(e) => setF((x) => ({ ...x, username: e.target.value.toLowerCase().replace(/[^a-z0-9._-]/g, '') }))} autoComplete="username" autoCapitalize="none" required minLength={3} maxLength={30} dir="ltr" /><small>{t('usernameHint')}</small></label>
              <label className="dz-field"><span>{t('password')}</span><input type="password" value={f.password} onChange={set('password')} autoComplete="new-password" required minLength={8} dir="ltr" /><small>{t('passwordHint')}</small></label>
              <label className="dz-field"><span>{t('repeatPassword')}</span><input type="password" value={f.password2} onChange={set('password2')} autoComplete="new-password" required dir="ltr" /></label>
              <label className="dz-field"><span>{t('email')}</span><input type="email" value={f.email} onChange={set('email')} autoComplete="email" dir="ltr" /><small>{t('emailHint')}</small></label>
              <input className="dz-trap" tabIndex={-1} autoComplete="off" value={f.website} onChange={set('website')} aria-hidden="true" />
            </>
          )}
          {err && <p className="dz-error" role="alert">{err}</p>}
          <button className="dz-btn dz-btn--lg" disabled={busy}>{busy ? '…' : mode === 'login' ? t('login') : t('signup')}</button>
          <p className="dz-muted dz-center">{t('free')}</p>
          {DEMO && <p className="dz-note">{t('demo')}</p>}
        </form>
      </section>
      <p className="dz-made">RosenStudio</p>
    </main>
  );
}

/* ───────── Tablero ───────── */
type Draft = { id?: string; recurringId?: string; kind: Kind; amount: string; category_id: string | null; day: string; note: string; repeat: boolean };

function Board({ user, locale, setLocale, t, onLogout }: { user: string; locale: DashLocale; setLocale: (l: DashLocale) => void; t: DashT; onLogout: () => void }) {
  const svc = useMemo<DashService>(() => dashServiceFor(user), [user]);
  const intl = intlOf(locale);
  const [kind, setKind] = useState<PeriodKind>('month');
  const [anchor, setAnchor] = useState(todayIL());
  const [settings, setSettings] = useState<Settings>({ business_name: null, currency: '₪' });
  const [cats, setCats] = useState<Category[]>([]);
  const [rules, setRules] = useState<Recurring[]>([]);
  const [rows, setRows] = useState<Entry[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [panel, setPanel] = useState(false);
  const [catKind, setCatKind] = useState<'expense' | 'income'>('expense');
  const [toast, setToast] = useState('');
  const seeded = useRef(false);

  const range = periodRange(kind, anchor);
  const prevRange = periodRange(kind, shift(kind, anchor, -1));
  const bks = useMemo(() => buckets(kind, range, locale), [kind, range.from, locale]); // eslint-disable-line react-hooks/exhaustive-deps
  const loadFrom = [prevRange.from, bks[0]?.from ?? range.from].sort()[0];
  const loadTo = range.to;

  const say = (m: string) => {
    setToast(m);
    window.setTimeout(() => setToast(''), 1600);
  };

  // Configuración, categorías (con las de fábrica la primera vez) y movimientos fijos.
  useEffect(() => {
    (async () => {
      try {
        const [s, c, r] = await Promise.all([svc.settings(), svc.categories(), svc.recurring()]);
        setSettings(s);
        setRules(r);
        if (!c.length && !seeded.current) {
          seeded.current = true;
          const d = DEFAULT_CATEGORIES[locale];
          const created: Category[] = [];
          for (const [i, name] of d.income.entries()) created.push(await svc.addCategory({ kind: 'income', name, sort: i, archived: false }));
          for (const [i, name] of d.expense.entries()) created.push(await svc.addCategory({ kind: 'expense', name, sort: 10 + i, archived: false }));
          setCats(created);
        } else setCats(c);
      } catch (e) {
        setError(errText(t, errorCode(e)));
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [svc]);

  const reload = useCallback(async () => {
    try {
      setRows(await svc.entries(loadFrom, loadTo));
      setLoading(false);
    } catch (e) {
      setError(errText(t, errorCode(e)));
      setLoading(false);
    }
  }, [svc, loadFrom, loadTo, t]);
  useEffect(() => {
    reload();
  }, [reload]);

  const all = useMemo(() => [...rows, ...expandRecurring(rules, loadFrom, loadTo)], [rows, rules, loadFrom, loadTo]);
  const sum = (from: string, to: string, k: Kind) => all.reduce((n, e) => (e.kind === k && e.day >= from && e.day <= to ? n + e.amount : n), 0);
  const cur = { income: sum(range.from, range.to, 'income'), expense: sum(range.from, range.to, 'expense'), customers: sum(range.from, range.to, 'customers') };
  const prev = { income: sum(prevRange.from, prevRange.to, 'income'), expense: sum(prevRange.from, prevRange.to, 'expense'), customers: sum(prevRange.from, prevRange.to, 'customers') };
  const ticket = cur.customers ? cur.income / cur.customers : 0;
  const prevTicket = prev.customers ? prev.income / prev.customers : 0;
  const money = useCallback((n: number) => `${settings.currency} ${new Intl.NumberFormat(intl, { maximumFractionDigits: Number.isInteger(n) || Math.abs(n) >= 1000 ? 0 : 2 }).format(n)}`, [settings.currency, intl]);
  const countFmt = (n: number) => new Intl.NumberFormat(intl, { maximumFractionDigits: 0 }).format(n);
  const vs = t(({ day: 'vsDay', week: 'vsWeek', month: 'vsMonth', year: 'vsYear' } as const)[kind]);
  const today = todayIL();
  const chart = bks.map((b) => ({ label: b.label, long: b.long, income: sum(b.from, b.to, 'income'), expense: sum(b.from, b.to, 'expense'), current: kind === 'day' ? b.from === anchor : b.from <= today && today <= b.to }));
  const catName = (id: string | null) => cats.find((c) => c.id === id)?.name ?? t('noCategory');
  const byCat = Object.entries(
    all.filter((e) => e.kind === catKind && e.day >= range.from && e.day <= range.to).reduce<Record<string, number>>((m, e) => ((m[e.category_id ?? '-'] = (m[e.category_id ?? '-'] ?? 0) + e.amount), m), {}),
  ).map(([id, value]) => ({ id, name: id === '-' ? t('noCategory') : catName(id), value })).sort((a, b) => b.value - a.value);
  const list = all.filter((e) => e.day >= range.from && e.day <= range.to).sort((a, b) => (a.day === b.day ? 0 : a.day < b.day ? 1 : -1));
  const groups = list.reduce<{ day: string; items: Entry[] }[]>((g, e) => {
    const last = g[g.length - 1];
    if (last?.day === e.day) last.items.push(e);
    else g.push({ day: e.day, items: [e] });
    return g;
  }, []);
  const dayLabel = (d: string) => d === today ? t('today') : d === addDays(today, -1) ? t('yesterday') : new Intl.DateTimeFormat(intl, { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(`${d}T12:00:00Z`));

  const openNew = () => setDraft({ kind: 'income', amount: '', category_id: null, day: anchor > today || anchor < range.from ? today : kind === 'day' ? anchor : today >= range.from && today <= range.to ? today : range.from, note: '', repeat: false });
  const openEdit = (e: Entry) => {
    const rule = e.recurring_id ? rules.find((r) => r.id === e.recurring_id) : undefined;
    setDraft({ id: e.recurring_id ? undefined : e.id, recurringId: rule?.id, kind: e.kind, amount: String(e.amount), category_id: e.category_id, day: e.day, note: e.note ?? '', repeat: !!rule });
  };

  const save = async (d: Draft) => {
    const amount = evalAmount(d.amount);
    if (amount == null || amount < 0) return;
    try {
      const note = d.note.trim() || null;
      const cat = d.kind === 'customers' ? null : d.category_id;
      if (d.recurringId) {
        if (d.repeat) await svc.updateRecurring(d.recurringId, { amount, category_id: cat, note, day_of_month: Number(d.day.slice(8)) });
        else await svc.updateRecurring(d.recurringId, { end_month: monthStart(d.day) });
      } else if (d.repeat && d.kind !== 'customers') {
        await svc.addRecurring({ kind: d.kind, amount, category_id: cat, note, day_of_month: Number(d.day.slice(8)), start_month: monthStart(d.day), end_month: null });
        if (d.id) await svc.deleteEntry(d.id);
      } else if (d.id) await svc.updateEntry(d.id, { kind: d.kind, amount, category_id: cat, day: d.day, note });
      else await svc.addEntry({ kind: d.kind, amount, category_id: cat, day: d.day, note });
      setRules(await svc.recurring());
      await reload();
      setDraft(null);
      say(t('saved'));
    } catch (e) {
      setError(errText(t, errorCode(e)));
    }
  };
  const remove = async (d: Draft) => {
    if (!window.confirm(t('confirmDelete'))) return;
    try {
      if (d.recurringId) await svc.updateRecurring(d.recurringId, { end_month: monthStart(d.day) });
      else if (d.id) await svc.deleteEntry(d.id);
      setRules(await svc.recurring());
      await reload();
      setDraft(null);
      say(t('deleted'));
    } catch (e) {
      setError(errText(t, errorCode(e)));
    }
  };

  const exportCsv = () => {
    const kindName = (k: Kind) => (k === 'income' ? t('kindIncome') : k === 'expense' ? t('kindExpense') : t('kindCustomers'));
    const q = (s: string) => `"${s.replace(/"/g, '""')}"`;
    const lines = [[t('date'), t('category'), t('amount'), t('note')].map(q).join(',')];
    for (const e of [...list].reverse()) lines.push([e.day, `${kindName(e.kind)}${e.kind === 'customers' ? '' : ` · ${catName(e.category_id)}`}`, String(e.amount), e.note ?? ''].map(q).join(','));
    const blob = new Blob(['﻿' + lines.join('\n')], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `dashboard-${range.from}-${range.to}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const animKey = `${kind}-${range.from}-${all.length}`;

  return (
    <>
      <header className="dz-top">
        <div className="dz-wrap dz-top__row">
          <div className="dz-top__id">
            <span className="dz-logo dz-logo--sm" aria-hidden="true"><i /><i /><i /></span>
            <strong>{settings.business_name || 'Business Dashboard'}</strong>
          </div>
          <button type="button" className="dz-icon" onClick={() => setPanel(true)} aria-label={t('settings')}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="M4 7h10M18 7h2M4 17h4M12 17h8" /><circle cx="16" cy="7" r="2" /><circle cx="10" cy="17" r="2" /></svg>
          </button>
        </div>
        <div className="dz-wrap">
          <div className="dz-seg dz-seg--period" role="tablist">
            {(['day', 'week', 'month', 'year'] as const).map((k) => (
              <button key={k} type="button" role="tab" aria-selected={kind === k} className={kind === k ? 'is-on' : ''} onClick={() => setKind(k)}>{t(k)}</button>
            ))}
          </div>
          <div className="dz-nav">
            <button type="button" className="dz-icon" onClick={() => setAnchor(shift(kind, anchor, -1))} aria-label={t('prev')}><Chevron back /></button>
            <h1 className="dz-nav__title" aria-live="polite">{periodTitle(kind, range, locale)}</h1>
            <button type="button" className="dz-icon" onClick={() => setAnchor(shift(kind, anchor, 1))} disabled={range.to >= today} aria-label={t('next')}><Chevron /></button>
          </div>
        </div>
      </header>

      <main className="dz-wrap dz-main">
        {DEMO && <p className="dz-note">{t('demo')}</p>}
        {error && <p className="dz-error" role="alert">{error}</p>}

        <section className="dz-hero" aria-busy={loading}>
          <p className="dz-hero__label">{t('profit')}</p>
          <Big value={cur.income - cur.expense} fmt={money} k={animKey} />
          <Delta cur={cur.income - cur.expense} prev={prev.income - prev.expense} good="up" vs={vs} t={t} intl={intl} hasPrev={prev.income + prev.expense > 0} />
        </section>

        <section className="dz-tiles">
          <Tile label={t('income')} value={cur.income} prev={prev.income} fmt={money} good="up" vs={vs} t={t} intl={intl} k={animKey} dot="inc" />
          <Tile label={t('expenses')} value={cur.expense} prev={prev.expense} fmt={money} good="down" vs={vs} t={t} intl={intl} k={animKey} dot="exp" />
          <Tile label={t('customers')} value={cur.customers} prev={prev.customers} fmt={countFmt} good="up" vs={vs} t={t} intl={intl} k={animKey} />
          <Tile label={t('avgTicket')} value={ticket} prev={prevTicket} fmt={money} good="up" vs={vs} t={t} intl={intl} k={animKey} />
        </section>

        <section className="dz-card">
          <h2>{t('incomeVsExpenses')}</h2>
          <ColumnsChart data={chart} money={money} intl={intl} t={t} animKey={animKey} />
        </section>

        <section className="dz-card">
          <div className="dz-card__head">
            <h2>{t('byCategory')}</h2>
            <div className="dz-seg dz-seg--sm" role="tablist">
              <button type="button" role="tab" aria-selected={catKind === 'expense'} className={catKind === 'expense' ? 'is-on' : ''} onClick={() => setCatKind('expense')}>{t('expenses')}</button>
              <button type="button" role="tab" aria-selected={catKind === 'income'} className={catKind === 'income' ? 'is-on' : ''} onClick={() => setCatKind('income')}>{t('income')}</button>
            </div>
          </div>
          {byCat.length ? <CategoryBars data={byCat} kind={catKind} money={money} intl={intl} t={t} /> : <p className="dz-muted">{t('empty')}</p>}
        </section>

        <section className="dz-card">
          <div className="dz-card__head">
            <h2>{t('movements')}</h2>
            {list.length > 0 && <button type="button" className="dz-link" onClick={exportCsv}>{t('exportCsv')}</button>}
          </div>
          {!groups.length ? <p className="dz-muted">{t('empty')}</p> : groups.map((g) => (
            <div key={g.day} className="dz-day">
              <p className="dz-day__label">{dayLabel(g.day)}</p>
              <ul>
                {g.items.map((e) => (
                  <li key={e.id}>
                    <button type="button" className="dz-row" onClick={() => openEdit(e)}>
                      <i className={`dz-dot dz-dot--${e.kind}`} aria-hidden="true" />
                      <span className="dz-row__main">
                        <b>{e.kind === 'customers' ? t('kindCustomers') : catName(e.category_id)}</b>
                        {(e.note || e.recurring_id) && <small>{[e.recurring_id ? `↻ ${t('monthly')}` : '', e.note ?? ''].filter(Boolean).join(' · ')}</small>}
                      </span>
                      <span className={`dz-row__amt dz-row__amt--${e.kind}`} dir="ltr">{e.kind === 'customers' ? `${countFmt(e.amount)}` : `${e.kind === 'expense' ? '−' : '+'}${money(e.amount)}`}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>
        <p className="dz-made">Business Dashboard · RosenStudio</p>
      </main>

      <button type="button" className="dz-fab" onClick={openNew} aria-label={t('add')}>
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
      </button>

      {draft && <EntrySheet draft={draft} cats={cats} t={t} money={money} onClose={() => setDraft(null)} onSave={save} onDelete={draft.id || draft.recurringId ? remove : undefined}
        onAddCat={async (k, name) => { const c = await svc.addCategory({ kind: k, name, sort: 100 + cats.length, archived: false }); setCats((x) => [...x, c]); return c.id; }} />}
      {panel && <SettingsSheet t={t} locale={locale} setLocale={setLocale} settings={settings} cats={cats} onClose={() => setPanel(false)} onLogout={onLogout}
        onSettings={async (s) => { await svc.saveSettings(s); setSettings((x) => ({ ...x, ...s })); say(t('saved')); }}
        onCat={async (id, patch) => { await svc.updateCategory(id, patch); setCats((x) => x.map((c) => (c.id === id ? { ...c, ...patch } : c))); }}
        onAddCat={async (k, name) => { const c = await svc.addCategory({ kind: k, name, sort: 100 + cats.length, archived: false }); setCats((x) => [...x, c]); }} />}
      {toast && <div className="dz-toast" role="status">{toast}</div>}
    </>
  );
}

function Chevron({ back }: { back?: boolean }) {
  return <svg className={back ? 'dz-flip' : ''} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>;
}

function Big({ value, fmt, k }: { value: number; fmt: (n: number) => string; k: string }) {
  const v = useCount(value, k);
  const shown = Math.round(v * 100) / 100;
  return <p className={`dz-hero__value${value < 0 ? ' is-neg' : ''}`} dir="ltr">{shown < 0 ? '−' : ''}{fmt(Math.abs(shown))}</p>;
}

function Delta({ cur, prev, good, vs, t, intl, hasPrev }: { cur: number; prev: number; good: 'up' | 'down'; vs: string; t: DashT; intl: string; hasPrev: boolean }) {
  if (!hasPrev || prev === 0) return <p className="dz-delta dz-delta--none">{t('noPrev')}</p>;
  const ch = (cur - prev) / Math.abs(prev);
  const dir = Math.abs(ch) < 0.005 ? 'same' : ch > 0 ? 'up' : 'down';
  const tone = dir === 'same' ? 'none' : dir === good ? 'good' : 'bad';
  const pct = new Intl.NumberFormat(intl, { style: 'percent', maximumFractionDigits: Math.abs(ch) < 0.1 ? 1 : 0 }).format(Math.abs(ch));
  return (
    <p className={`dz-delta dz-delta--${tone}`}>
      <span aria-hidden="true">{dir === 'up' ? '▲' : dir === 'down' ? '▼' : '='}</span>
      <span className="sr">{t(dir)}</span>
      {dir !== 'same' && <b dir="ltr">{pct}</b>} <span>{vs}</span>
    </p>
  );
}

function Tile({ label, value, prev, fmt, good, vs, t, intl, k, dot }: { label: string; value: number; prev: number; fmt: (n: number) => string; good: 'up' | 'down'; vs: string; t: DashT; intl: string; k: string; dot?: 'inc' | 'exp' }) {
  const v = useCount(value, k);
  return (
    <div className="dz-tile">
      <p className="dz-tile__label">{dot && <i className={`dz-sw dz-sw--${dot}`} aria-hidden="true" />}{label}</p>
      <p className="dz-tile__value" dir="ltr">{fmt(Math.round(v * 100) / 100)}</p>
      <Delta cur={value} prev={prev} good={good} vs={vs} t={t} intl={intl} hasPrev={prev > 0} />
    </div>
  );
}

/* ───────── Hojas ───────── */
function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const prevO = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const key = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', key);
    ref.current?.focus();
    return () => {
      document.body.style.overflow = prevO;
      window.removeEventListener('keydown', key);
    };
  }, [onClose]);
  return (
    <div className="dz-sheet" role="dialog" aria-modal="true" aria-label={title}>
      <button type="button" className="dz-sheet__bg" onClick={onClose} aria-label="×" tabIndex={-1} />
      <div className="dz-sheet__panel" ref={ref} tabIndex={-1}>
        <div className="dz-sheet__head">
          <h2>{title}</h2>
          <button type="button" className="dz-icon" onClick={onClose} aria-label="×">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

const KEYS = ['7', '8', '9', '4', '5', '6', '1', '2', '3', '.', '0', '+'];

function EntrySheet({ draft, cats, t, money, onClose, onSave, onDelete, onAddCat }: {
  draft: Draft; cats: Category[]; t: DashT; money: (n: number) => string; onClose: () => void;
  onSave: (d: Draft) => Promise<void>; onDelete?: (d: Draft) => Promise<void>; onAddCat: (k: 'income' | 'expense', name: string) => Promise<string>;
}) {
  const [d, setD] = useState<Draft>(draft);
  const [newCat, setNewCat] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const total = evalAmount(d.amount);
  const today = todayIL();
  const list = d.kind === 'customers' ? [] : cats.filter((c) => c.kind === d.kind && (!c.archived || c.id === d.category_id));
  const press = (k: string) => setD((x) => {
    if (k === '⌫') return { ...x, amount: x.amount.slice(0, -1) };
    if (k === 'C') return { ...x, amount: '' };
    if (k === '+' && (!x.amount || /[+.]$/.test(x.amount))) return x;
    if (k === '.' && (d.kind === 'customers' || /\.\d*$/.test(x.amount.split('+').pop() ?? ''))) return x;
    return { ...x, amount: (x.amount + k).slice(0, 40) };
  });
  const showSum = /\+/.test(d.amount) && total != null;
  return (
    <Sheet title={draft.id || draft.recurringId ? t('edit') : t('add')} onClose={onClose}>
      <div className="dz-entry">
        <div className={`dz-seg dz-seg--kind is-${d.kind}`} role="tablist">
          {(['income', 'expense', 'customers'] as const).map((k) => (
            <button key={k} type="button" role="tab" aria-selected={d.kind === k} className={d.kind === k ? 'is-on' : ''} disabled={!!draft.recurringId && k !== draft.kind}
              onClick={() => setD((x) => ({ ...x, kind: k, category_id: null, repeat: k === 'customers' ? false : x.repeat }))}>
              {k === 'income' ? t('kindIncome') : k === 'expense' ? t('kindExpense') : t('kindCustomers')}
            </button>
          ))}
        </div>
        <label className="dz-amount">
          <span>{d.kind === 'customers' ? t('count') : t('amount')}</span>
          <input inputMode="decimal" dir="ltr" value={d.amount} placeholder="0" autoFocus
            onChange={(e) => setD((x) => ({ ...x, amount: e.target.value.replace(d.kind === 'customers' ? /[^\d+]/g : /[^\d.,+]/g, '') }))} />
          {showSum ? <b dir="ltr">= {d.kind === 'customers' ? total : money(total!)}</b> : <small>{d.kind === 'customers' ? '' : t('calcHint')}</small>}
        </label>
        <div className="dz-keys" dir="ltr">
          {KEYS.map((k) => <button key={k} type="button" onClick={() => press(k)} className={k === '+' ? 'is-op' : ''} disabled={k === '.' && d.kind === 'customers'}>{k}</button>)}
          <button type="button" onClick={() => press('C')} className="is-op">C</button>
          <button type="button" onClick={() => press('⌫')} className="is-op" aria-label="⌫">⌫</button>
        </div>
        {d.kind !== 'customers' && (
          <div className="dz-field">
            <span>{t('category')}</span>
            <div className="dz-chips">
              {list.map((c) => <button key={c.id} type="button" aria-pressed={d.category_id === c.id} className={d.category_id === c.id ? 'is-on' : ''} onClick={() => setD((x) => ({ ...x, category_id: c.id }))}>{c.name}</button>)}
              {newCat == null ? (
                <button type="button" className="dz-chip-add" onClick={() => setNewCat('')}>+ {t('newCategory')}</button>
              ) : (
                <span className="dz-chip-new">
                  <input autoFocus value={newCat} maxLength={60} onChange={(e) => setNewCat(e.target.value)} dir="auto" aria-label={t('newCategory')}
                    onKeyDown={async (e) => { if (e.key === 'Enter' && newCat.trim()) { e.preventDefault(); const id = await onAddCat(d.kind as 'income' | 'expense', newCat.trim()); setD((x) => ({ ...x, category_id: id })); setNewCat(null); } }} />
                  <button type="button" disabled={!newCat.trim()} onClick={async () => { const id = await onAddCat(d.kind as 'income' | 'expense', newCat.trim()); setD((x) => ({ ...x, category_id: id })); setNewCat(null); }}>{t('add')}</button>
                </span>
              )}
            </div>
          </div>
        )}
        <div className="dz-field">
          <span>{t('date')}</span>
          <div className="dz-dates">
            <button type="button" aria-pressed={d.day === today} className={d.day === today ? 'is-on' : ''} onClick={() => setD((x) => ({ ...x, day: today }))}>{t('today')}</button>
            <button type="button" aria-pressed={d.day === addDays(today, -1)} className={d.day === addDays(today, -1) ? 'is-on' : ''} onClick={() => setD((x) => ({ ...x, day: addDays(today, -1) }))}>{t('yesterday')}</button>
            <input type="date" value={d.day} max={today} onChange={(e) => e.target.value && setD((x) => ({ ...x, day: e.target.value }))} aria-label={t('date')} />
          </div>
        </div>
        <label className="dz-field"><span>{t('note')}</span><input value={d.note} maxLength={200} onChange={(e) => setD((x) => ({ ...x, note: e.target.value }))} dir="auto" /></label>
        {d.kind !== 'customers' && (
          <label className="dz-toggle">
            <input type="checkbox" checked={d.repeat} onChange={(e) => setD((x) => ({ ...x, repeat: e.target.checked }))} />
            <i aria-hidden="true" />
            <span><b>{draft.recurringId && !d.repeat ? t('stopRepeat') : t('repeat')}</b><small>{t('repeatHint')}</small></span>
          </label>
        )}
        <div className="dz-entry__foot">
          {onDelete && <button type="button" className="dz-btn dz-btn--ghost" onClick={() => onDelete(d)}>{t('delete')}</button>}
          <button type="button" className="dz-btn dz-btn--lg" disabled={busy || total == null || total <= 0} onClick={async () => { setBusy(true); await onSave(d); setBusy(false); }}>
            {t('save')}{total != null && total > 0 && d.kind !== 'customers' ? ` · ${money(total)}` : ''}
          </button>
        </div>
      </div>
    </Sheet>
  );
}

function SettingsSheet({ t, locale, setLocale, settings, cats, onClose, onLogout, onSettings, onCat, onAddCat }: {
  t: DashT; locale: DashLocale; setLocale: (l: DashLocale) => void; settings: Settings; cats: Category[]; onClose: () => void; onLogout: () => void;
  onSettings: (s: Partial<Settings>) => Promise<void>; onCat: (id: string, patch: Partial<Category>) => Promise<void>; onAddCat: (k: 'income' | 'expense', name: string) => Promise<void>;
}) {
  const [name, setName] = useState(settings.business_name ?? '');
  const [adding, setAdding] = useState<{ kind: 'income' | 'expense'; name: string } | null>(null);
  return (
    <Sheet title={t('settings')} onClose={onClose}>
      <div className="dz-settings">
        <label className="dz-field"><span>{t('businessName')}</span>
          <input value={name} maxLength={60} dir="auto" onChange={(e) => setName(e.target.value)} onBlur={() => name !== (settings.business_name ?? '') && onSettings({ business_name: name.trim() || null })} />
        </label>
        <div className="dz-field"><span>{t('currency')}</span>
          <div className="dz-chips">{(['₪', '$', '€'] as const).map((c) => <button key={c} type="button" aria-pressed={settings.currency === c} className={settings.currency === c ? 'is-on' : ''} onClick={() => onSettings({ currency: c })}>{c}</button>)}</div>
        </div>
        <div className="dz-field"><span>{t('language')}</span><LangPick locale={locale} setLocale={setLocale} /></div>
        {(['income', 'expense'] as const).map((k) => (
          <div key={k} className="dz-field">
            <span>{t('categories')} · {k === 'income' ? t('income') : t('expenses')}</span>
            <ul className="dz-catedit">
              {cats.filter((c) => c.kind === k).map((c) => (
                <li key={c.id} className={c.archived ? 'is-off' : ''}>
                  <input defaultValue={c.name} maxLength={60} dir="auto" aria-label={t('category')} onBlur={(e) => e.target.value.trim() && e.target.value !== c.name && onCat(c.id, { name: e.target.value.trim() })} />
                  <button type="button" className="dz-link" onClick={() => onCat(c.id, { archived: !c.archived })}>{c.archived ? t('show') : t('hide')}</button>
                </li>
              ))}
            </ul>
            {adding?.kind === k ? (
              <span className="dz-chip-new">
                <input autoFocus value={adding.name} maxLength={60} dir="auto" onChange={(e) => setAdding({ kind: k, name: e.target.value })} aria-label={t('newCategory')} />
                <button type="button" disabled={!adding.name.trim()} onClick={async () => { await onAddCat(k, adding.name.trim()); setAdding(null); }}>{t('add')}</button>
              </span>
            ) : <button type="button" className="dz-chip-add" onClick={() => setAdding({ kind: k, name: '' })}>+ {t('newCategory')}</button>}
          </div>
        ))}
        <button type="button" className="dz-btn dz-btn--ghost" onClick={onLogout}>{t('logout')}</button>
      </div>
    </Sheet>
  );
}

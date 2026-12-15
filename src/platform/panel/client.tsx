/** Ficha de un cliente en el panel de RosenStudio. */
import { useCallback, useEffect, useRef, useState } from 'react';
import { navigate } from '@/app/router';
import type { MenuContent } from '@/domain/types';
import type { SiteContent } from '@/sites/types';
import { platform, type BusinessUser, type ClientRow, type ClientStatus, type EventRow, type NfcKey, type NfcState, type PaymentRow } from '../service';
import { SITE_MASTERS, loadMenuMaster, menuChoices, loadSiteMaster, menuCopy, menuThumb, siteCopy, siteThumb } from '../masters';
import { MasterPicker } from './clients';
import { Card, STATUS_LABEL, StatusBadge, copyText, errorText, masterName, monthLabel, monthsSince, paidMonths, publicUrls, thisMonth } from './ui';

const EVENT_LABEL: Record<string, string> = {
  created: 'Cliente creado',
  domain: 'Dominio',
  invite: 'Invitación creada',
  accepted: 'Invitación aceptada',
  paid: 'Pago registrado',
  unpaid: 'Pago anulado',
  status: 'Estado',
  service: 'Servicio agregado',
  password_reset: 'Contraseña cambiada',
  access_removed: 'Acceso quitado',
};

export function ClientPage({ id }: { id: string }) {
  const [c, setC] = useState<ClientRow | null | undefined>(undefined);
  const [payments, setPayments] = useState<PaymentRow[]>([]);
  const [events, setEvents] = useState<EventRow[]>([]);
  const [error, setError] = useState('');

  const reload = useCallback(() => {
    platform.getClient(id).then(setC, (e) => setError(errorText(e)));
    platform.payments(id).then(setPayments, () => undefined);
    platform.events(id).then(setEvents, () => undefined);
  }, [id]);
  useEffect(reload, [reload]);

  if (c === undefined) return error ? <p className="form__error">{error}</p> : <div className="ed-loading" aria-busy="true" />;
  if (!c) return <div className="ed-empty">Este cliente no existe. <button type="button" className="link-btn" onClick={() => navigate('/panel')}>Volver</button></div>;

  const urls = publicUrls(c);
  const guard = (p: Promise<unknown>) => p.then(reload, (e) => setError(errorText(e)));

  return (
    <div className="rs-client">
      <div className="ed-form-head">
        <button type="button" className="ed-icon-btn" onClick={() => navigate('/panel')} aria-label="Volver">‹</button>
        <div className="rs-client__title">
          <h2 dir="auto">{c.name}</h2>
          <p className="ed-muted"><StatusBadge status={c.status} /> · desde {new Date(c.start_date).toLocaleDateString('es')} · ₪{c.price_ils} por mes</p>
        </div>
      </div>
      {error && <p className="form__error" role="alert">{error}</p>}

      <div className="rs-actions">
        {c.site_master && <a className="ed-btn ed-btn--primary" href={`/w/${c.slug}/admin`}>Abrir panel de la página</a>}
        {c.menu_master && <a className="ed-btn ed-btn--primary" href={`/m/${c.slug}/admin`}>Abrir panel del menú</a>}
        {urls.site && <a className="ed-btn ed-btn--ghost" href={urls.site} target="_blank" rel="noopener">Ver página ↗</a>}
        {urls.menu && <a className="ed-btn ed-btn--ghost" href={urls.menu} target="_blank" rel="noopener">Ver menú ↗</a>}
      </div>

      <div className="rs-cols">
        <div className="rs-col">
          <AccessCard c={c} onChange={reload} />
          <PaymentsCard c={c} payments={payments} onToggle={(m, paid) => guard(platform.setPayment(c.business_id, m, paid, c.price_ils))} />
          <StatusCard c={c} onSet={(s) => guard(platform.setStatus(c.business_id, s))} />
          <NotesCard c={c} />
          <DeleteCard c={c} />
        </div>
        <div className="rs-col">
          <DataCard c={c} onSaved={reload} />
          <ServicesCard c={c} onAdded={reload} />
          <DomainCard c={c} onSave={(d) => guard(platform.setDomain(c.business_id, d))} />
          <NfcCard c={c} />
          <Card title="Historial">
            {events.length === 0 ? <p className="ed-muted">Sin movimientos todavía.</p> : (
              <ul className="rs-events">
                {events.map((e) => (
                  <li key={e.id}>
                    <span>{EVENT_LABEL[e.kind] ?? e.kind}{e.detail && e.kind !== 'created' ? `: ${e.kind === 'status' ? STATUS_LABEL[e.detail as ClientStatus] ?? e.detail : e.detail}` : ''}</span>
                    <time className="ed-muted">{new Date(e.created_at).toLocaleString('es', { dateStyle: 'short', timeStyle: 'short' })}</time>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}

/* ───────── Acceso del dueño: invitación por WhatsApp y personas con acceso ───────── */
const INVITE_TEXT: Record<string, (o: string, b: string, l: string) => string> = {
  he: (o, b, l) => `שלום${o ? ` ${o}` : ''}! בקישור הזה יוצרים שם משתמש וסיסמה לניהול ${b}:\n${l}`,
  es: (o, b, l) => `¡Hola${o ? ` ${o}` : ''}! Con este enlace creás tu usuario y contraseña para administrar ${b}:\n${l}`,
  en: (o, b, l) => `Hi${o ? ` ${o}` : ''}! Use this link to create your username and password to manage ${b}:\n${l}`,
  ru: (o, b, l) => `Здравствуйте${o ? `, ${o}` : ''}! По этой ссылке вы создадите имя пользователя и пароль для управления ${b}:\n${l}`,
};

export function waNumber(phone: string) {
  let d = phone.replace(/\D/g, '');
  if (d.startsWith('00')) d = d.slice(2);
  else if (d.startsWith('0')) d = '972' + d.slice(1);
  return d;
}

function AccessCard({ c, onChange }: { c: ClientRow; onChange: () => void }) {
  const [link, setLink] = useState('');
  const [lang, setLang] = useState('he');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [users, setUsers] = useState<BusinessUser[] | null>(null);
  const [secret, setSecret] = useState(true);
  const [resetFor, setResetFor] = useState<string | null>(null);
  const [pw, setPw] = useState('');

  const loadUsers = useCallback(() => platform.users(c.business_id).then(setUsers, () => setUsers([])), [c.business_id]);
  useEffect(() => {
    loadUsers();
    platform.secretConfigured().then(setSecret);
  }, [loadUsers]);

  async function create() {
    setBusy(true);
    setMsg('');
    try {
      const token = await platform.createInvitation(c.business_id, 'owner', c.owner_email);
      setLink(`${location.origin}/i/${token}`);
      onChange();
    } catch (e) {
      setMsg(errorText(e));
    }
    setBusy(false);
  }
  const text = link ? INVITE_TEXT[lang](c.owner_name.split(' ')[0], c.name, link) : '';
  const wa = c.owner_phone ? `https://wa.me/${waNumber(c.owner_phone)}?text=${encodeURIComponent(text)}` : `https://wa.me/?text=${encodeURIComponent(text)}`;

  async function reset(u: BusinessUser) {
    if (pw.length < 8) return setMsg('La contraseña nueva necesita al menos 8 caracteres.');
    try {
      await platform.resetPassword(c.business_id, u.user_id, pw);
      setMsg(`Listo: la contraseña de ${u.username ?? u.email} ahora es la que escribiste. Pasásela por WhatsApp.`);
      setResetFor(null);
      setPw('');
    } catch (e) {
      setMsg(errorText(e));
    }
  }

  return (
    <Card title="Acceso del dueño">
      {!secret && platform.mode === 'supabase' && <p className="note note--warn">Para que la invitación funcione falta cargar la clave secreta de Supabase en Cloudflare (guía, sección 12).</p>}
      {!link ? (
        <>
          <p className="ed-muted">Creá una invitación y mandala por WhatsApp: el dueño elige su usuario y su contraseña y entra solo a su negocio.</p>
          <button type="button" className="ed-btn ed-btn--primary" onClick={create} disabled={busy}>{busy ? 'Creando…' : 'Crear invitación'}</button>
        </>
      ) : (
        <div className="rs-invite">
          <label className="field">
            <span>Idioma del mensaje</span>
            <select value={lang} onChange={(e) => setLang(e.target.value)}>
              <option value="he">עברית</option>
              <option value="es">Español</option>
              <option value="en">English</option>
              <option value="ru">Русский</option>
            </select>
          </label>
          <p className="rs-invite__text" dir="auto">{text}</p>
          <div className="rs-actions">
            <a className="ed-btn ed-btn--primary rs-wa" href={wa} target="_blank" rel="noopener">Enviar por WhatsApp</a>
            <button type="button" className="ed-btn ed-btn--ghost" onClick={() => copyText(link).then(() => setMsg('Enlace copiado.'))}>Copiar enlace</button>
          </div>
          <p className="ed-muted">Vale 30 días y se usa una sola vez.</p>
        </div>
      )}
      {msg && <p className="note">{msg}</p>}
      <h4 className="rs-sub">Personas con acceso</h4>
      {users === null ? <p className="ed-muted">Cargando…</p> : users.length === 0 ? <p className="ed-muted">Todavía nadie (además de vos).</p> : (
        <ul className="rs-users">
          {users.map((u) => (
            <li key={u.user_id}>
              <div>
                <strong>{u.username ?? u.email}</strong>
                <span className="ed-muted">{u.username && !/(\.invalid|@example\.com)$/.test(u.email) ? u.email + ' · ' : ''}{u.last_sign_in_at ? `último ingreso ${new Date(u.last_sign_in_at).toLocaleDateString('es')}` : 'todavía no entró'}</span>
              </div>
              {resetFor === u.user_id ? (
                <span className="rs-inline">
                  <input type="text" placeholder="Contraseña nueva" value={pw} onChange={(e) => setPw(e.target.value)} />
                  <button type="button" className="ed-btn ed-btn--primary ed-btn--sm" onClick={() => reset(u)}>Guardar</button>
                </span>
              ) : (
                <span className="rs-inline">
                  <button type="button" className="link-btn" onClick={() => (setResetFor(u.user_id), setPw(''))}>Cambiar contraseña</button>
                  <button
                    type="button"
                    className="link-btn rs-danger"
                    onClick={() => confirm(`¿Quitar el acceso de ${u.username ?? u.email} a ${c.name}?`) && platform.removeAccess(c.business_id, u.user_id).then(loadUsers)}
                  >
                    Quitar acceso
                  </button>
                </span>
              )}
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

/* ───────── Datos ───────── */
function DataCard({ c, onSaved }: { c: ClientRow; onSaved: () => void }) {
  const [v, setV] = useState({ name: c.name, owner_name: c.owner_name, owner_phone: c.owner_phone, owner_email: c.owner_email, price_ils: c.price_ils, start_date: c.start_date });
  const [saved, setSaved] = useState(false);
  const dirty = JSON.stringify(v) !== JSON.stringify({ name: c.name, owner_name: c.owner_name, owner_phone: c.owner_phone, owner_email: c.owner_email, price_ils: c.price_ils, start_date: c.start_date });
  const set = (k: keyof typeof v) => (e: { target: { value: string } }) => setV({ ...v, [k]: k === 'price_ils' ? Number(e.target.value) || 0 : e.target.value });
  return (
    <Card title="Datos del cliente">
      <label className="field"><span>Nombre del negocio</span><input value={v.name} onChange={set('name')} dir="auto" /></label>
      <div className="rs-grid2">
        <label className="field"><span>Dueño</span><input value={v.owner_name} onChange={set('owner_name')} dir="auto" /></label>
        <label className="field"><span>WhatsApp</span><input value={v.owner_phone} onChange={set('owner_phone')} dir="ltr" /></label>
      </div>
      <label className="field"><span>Correo</span><input type="email" value={v.owner_email} onChange={set('owner_email')} dir="ltr" /></label>
      <div className="rs-grid2">
        <label className="field"><span>Precio por mes (₪)</span><input type="number" value={v.price_ils} onChange={set('price_ils')} /></label>
        <label className="field"><span>Inicio</span><input type="date" value={v.start_date} onChange={set('start_date')} /></label>
      </div>
      <p className="ed-muted">El nombre de acá es el de tu lista; el que se ve en la página y el menú se cambia desde sus paneles.</p>
      <button type="button" className="ed-btn ed-btn--primary" disabled={!dirty} onClick={() => platform.updateClient(c.business_id, v).then(() => (setSaved(true), onSaved(), setTimeout(() => setSaved(false), 2000)))}>
        {saved ? 'Guardado ✓' : 'Guardar datos'}
      </button>
    </Card>
  );
}

/* ───────── Servicios ───────── */
function ServicesCard({ c, onAdded }: { c: ClientRow; onAdded: () => void }) {
  const [adding, setAdding] = useState<'site' | 'menu' | null>(null);
  const [pick, setPick] = useState<string | null>(null);
  const [thumbs, setThumbs] = useState<Record<string, string | undefined>>({});
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  useEffect(() => {
    if (adding === 'site') SITE_MASTERS.forEach((m) => loadSiteMaster(m.slug).then((x) => setThumbs((t) => ({ ...t, [m.slug]: siteThumb(x) }))));
    if (adding === 'menu') menuChoices(c.site_master).forEach((m) => loadMenuMaster(m.slug).then((x) => setThumbs((t) => ({ ...t, [m.slug]: menuThumb(x) }))));
  }, [adding]);
  async function add() {
    if (!adding || !pick) return;
    setBusy(true);
    setErr('');
    try {
      const owner = { name: c.owner_name, phone: c.owner_phone, email: c.owner_email };
      if (adding === 'site') {
        const src = (await loadSiteMaster(pick)) as SiteContent;
        await platform.addService(c.business_id, 'site', pick, siteCopy(src, c.name, owner, c.menu_master ? c.slug : null));
      } else {
        const src = (await loadMenuMaster(pick)) as MenuContent;
        // Si ya tiene página, el menú gemelo toma sus colores y su tipografía.
        const site = c.site_master ? await loadSiteMaster(c.slug).catch(() => null) : null;
        await platform.addService(c.business_id, 'menu', pick, menuCopy(src, c.name, owner, site));
      }
      setAdding(null);
      onAdded();
    } catch (e) {
      setErr(errorText(e));
    }
    setBusy(false);
  }
  return (
    <Card title="Servicios">
      <ul className="rs-services">
        <li><span>Página web</span><strong>{masterName('site', c.site_master) ?? '—'}</strong>{!c.site_master && <button type="button" className="link-btn" onClick={() => (setAdding('site'), setPick(null))}>Agregar</button>}</li>
        <li><span>Menú o catálogo</span><strong>{masterName('menu', c.menu_master) ?? '—'}</strong>{!c.menu_master && <button type="button" className="link-btn" onClick={() => (setAdding('menu'), setPick(null))}>Agregar</button>}</li>
        <li><span>Tarjetas NFC</span><strong>3 incluidas</strong></li>
        <li><span>Business Dashboard</span><a className="link-btn" href="/dashboard" target="_blank" rel="noopener">Abrir</a></li>
      </ul>
      {adding && (
        <div className="rs-add">
          <MasterPicker list={adding === 'site' ? SITE_MASTERS : menuChoices(c.site_master)} value={pick} onChange={setPick} thumb={(s) => thumbs[s]} noneLabel="Cancelar" />
          {err && <p className="form__error">{err}</p>}
          <button type="button" className="ed-btn ed-btn--primary" disabled={!pick || busy} onClick={add}>{busy ? 'Agregando…' : 'Agregar'}</button>
        </div>
      )}
    </Card>
  );
}

/* ───────── Dominio ───────── */
function DomainCard({ c, onSave }: { c: ClientRow; onSave: (d: string) => void }) {
  const [d, setD] = useState(c.domain);
  useEffect(() => setD(c.domain), [c.domain]);
  return (
    <Card title="Dominio propio">
      <div className="rs-inline rs-inline--wide">
        <input value={d} onChange={(e) => setD(e.target.value)} placeholder="minegocio.com" dir="ltr" />
        <button type="button" className="ed-btn ed-btn--primary ed-btn--sm" disabled={d.trim() === c.domain} onClick={() => onSave(d)}>Guardar</button>
      </div>
      {c.domain ? (
        <p className="ed-muted">
          {c.site_master && <>Página: <code>{c.domain}</code>. </>}
          {c.menu_master && <>Menú: <code>{c.domain}{c.site_master ? '/menu' : ''}</code>.</>}
        </p>
      ) : (
        <p className="ed-muted">Mientras no tenga dominio: {location.host}/{c.site_master ? `w/${c.slug}` : `m/${c.slug}`}</p>
      )}
      <details className="rs-howto">
        <summary>Cómo conectarlo (una vez por cliente)</summary>
        <ol>
          <li>Cloudflare → <strong>Domain Registration → Register Domains</strong>: comprás el dominio.</li>
          <li>Cloudflare → <strong>Workers &amp; Pages → menu-digital → Custom domains → Set up a custom domain</strong>: escribís el dominio. Repetilo con <code>www.</code> adelante.</li>
          <li>Acá: escribís el dominio y tocás Guardar. En unos minutos queda funcionando con candado (https).</li>
        </ol>
      </details>
    </Card>
  );
}

/* ───────── NFC ───────── */
const NFC_ROWS: { key: NfcKey; label: string; hint: string }[] = [
  { key: 'instagram', label: 'Instagram', hint: 'https://instagram.com/usuario' },
  { key: 'web', label: 'Página o menú', hint: '' },
  { key: 'reviews', label: 'Reseñas de Google', hint: 'Perfil de Google del negocio → "Pedir reseñas" → copiar enlace' },
];

function NfcCard({ c }: { c: ClientRow }) {
  const urls = publicUrls(c);
  const [nfc, setNfc] = useState<NfcState>(c.nfc ?? {});
  const [copied, setCopied] = useState<NfcKey | null>(null);
  const timer = useRef<number>();
  const save = (next: NfcState) => {
    setNfc(next);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => platform.updateClient(c.business_id, { nfc: next }), 600);
  };
  const url = (k: NfcKey) => (k === 'web' ? nfc.web?.url || urls.menu || urls.site || '' : nfc[k]?.url ?? '');
  return (
    <Card title="Tarjetas NFC">
      <p className="ed-muted">Copiá cada enlace y grabalo en su tarjeta con la app de NFC. Ponele contraseña al grabarla, así nadie la cambia.</p>
      <ul className="rs-nfc">
        {NFC_ROWS.map((r) => (
          <li key={r.key}>
            <div className="rs-nfc__head">
              <strong>{r.label}</strong>
              <label className="rs-check">
                <input type="checkbox" checked={!!nfc[r.key]?.delivered} onChange={(e) => save({ ...nfc, [r.key]: { ...nfc[r.key], delivered: e.target.checked } })} /> Entregada
              </label>
            </div>
            {r.key === 'web' && urls.site && urls.menu && (
              <div className="segmented rs-seg-sm">
                <button type="button" className={url('web') === urls.menu ? 'is-active' : ''} onClick={() => save({ ...nfc, web: { ...nfc.web, url: urls.menu ?? '' } })}>Menú</button>
                <button type="button" className={url('web') === urls.site ? 'is-active' : ''} onClick={() => save({ ...nfc, web: { ...nfc.web, url: urls.site ?? '' } })}>Página</button>
              </div>
            )}
            <div className="rs-inline rs-inline--wide">
              <input value={url(r.key)} placeholder={r.hint} dir="ltr" onChange={(e) => save({ ...nfc, [r.key]: { ...nfc[r.key], url: e.target.value } })} />
              <button type="button" className="ed-btn ed-btn--ghost ed-btn--sm" disabled={!url(r.key)} onClick={() => copyText(url(r.key)).then(() => (setCopied(r.key), setTimeout(() => setCopied(null), 1500)))}>
                {copied === r.key ? 'Copiado ✓' : 'Copiar'}
              </button>
            </div>
            {r.key === 'reviews' && <small className="ed-muted">{r.hint}. En la tarjeta, un texto neutral: "Dejanos tu opinión en Google".</small>}
          </li>
        ))}
      </ul>
    </Card>
  );
}

/* ───────── Pagos ───────── */
function PaymentsCard({ c, payments, onToggle }: { c: ClientRow; payments: PaymentRow[]; onToggle: (month: string, paid: boolean) => void }) {
  const paid = paidMonths(payments, c.business_id);
  const months = monthsSince(c.start_date).reverse();
  const due = c.status === 'cancelled' ? 0 : months.filter((m) => !paid.has(m)).length;
  return (
    <Card title="Pagos">
      <p className={due ? 'rs-due' : 'ed-muted'}>{due ? `Debe ${due} ${due === 1 ? 'mes' : 'meses'} (₪${(due * c.price_ils).toLocaleString('es')})` : 'Está al día.'}</p>
      <div className="rs-months">
        {months.map((m) => (
          <button key={m} type="button" className={`rs-month${paid.has(m) ? ' is-paid' : ''}${m === thisMonth() ? ' is-now' : ''}`} onClick={() => onToggle(`${m}-01`, !paid.has(m))} title={paid.has(m) ? 'Tocar para anular' : 'Tocar para marcar pagado'}>
            <span>{monthLabel(m, 'short')}</span>
            <small>{paid.has(m) ? 'Pagado' : 'Pendiente'}</small>
          </button>
        ))}
      </div>
    </Card>
  );
}

/* ───────── Estado ───────── */
function StatusCard({ c, onSet }: { c: ClientRow; onSet: (s: ClientStatus) => void }) {
  const ask = (s: ClientStatus, text: string) => confirm(text) && onSet(s);
  return (
    <Card title="Estado del servicio">
      <p className="ed-muted">
        {{
          setup: 'En preparación: la página ya se ve. Cuando la entregues, marcalo como activo para empezar a contar los pagos.',
          active: 'Activo: la página y el menú funcionan normalmente.',
          suspended: 'Suspendido: la página y el menú muestran un aviso de mantenimiento. Al reactivar vuelven tal cual estaban.',
          cancelled: 'Dado de baja: la página y el menú no se muestran. Se puede reactivar.',
        }[c.status]}
      </p>
      <div className="rs-actions">
        {c.status === 'setup' && <button type="button" className="ed-btn ed-btn--primary" onClick={() => onSet('active')}>Marcar como activo</button>}
        {c.status === 'active' && <button type="button" className="ed-btn ed-btn--ghost" onClick={() => ask('suspended', `¿Suspender ${c.name}? Su página y su menú van a mostrar "en mantenimiento".`)}>Suspender</button>}
        {(c.status === 'suspended' || c.status === 'cancelled') && <button type="button" className="ed-btn ed-btn--primary" onClick={() => onSet('active')}>Reactivar</button>}
        {c.status !== 'cancelled' && <button type="button" className="ed-btn ed-btn--ghost rs-danger" onClick={() => ask('cancelled', `¿Dar de baja a ${c.name}? Su página y su menú dejan de mostrarse.`)}>Dar de baja</button>}
      </div>
    </Card>
  );
}

/* ───────── Borrar cliente ───────── */
function DeleteCard({ c }: { c: ClientRow }) {
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const ok = typed.trim().toLowerCase() === c.name.trim().toLowerCase();
  const run = async () => {
    setBusy(true);
    setError('');
    try {
      await platform.deleteClient(c.business_id);
      navigate('/panel');
    } catch (e) {
      setError(errorText(e));
      setBusy(false);
    }
  };
  return (
    <Card title="Borrar cliente" className="rs-danger-zone">
      <p className="ed-muted">Borra todo: su página, su menú, sus fotos, los pagos, las notas, el historial y los accesos. No se puede deshacer.</p>
      {!open ? (
        <button type="button" className="ed-btn ed-btn--ghost rs-danger" onClick={() => setOpen(true)}>Borrar cliente…</button>
      ) : (
        <div className="rs-delete">
          <label className="field">
            <span>Escribí <b>{c.name}</b> para confirmar</span>
            <input value={typed} onChange={(e) => setTyped(e.target.value)} dir="auto" autoFocus autoComplete="off" />
          </label>
          {error && <p className="note note--warn">{error}</p>}
          <div className="rs-actions">
            <button type="button" className="ed-btn rs-danger-btn" disabled={!ok || busy} onClick={run}>{busy ? 'Borrando…' : 'Borrar para siempre'}</button>
            <button type="button" className="ed-btn ed-btn--ghost" onClick={() => { setOpen(false); setTyped(''); }}>Cancelar</button>
          </div>
        </div>
      )}
    </Card>
  );
}

/* ───────── Notas ───────── */
function NotesCard({ c }: { c: ClientRow }) {
  const [v, setV] = useState(c.notes);
  const [state, setState] = useState<'idle' | 'saving' | 'saved'>('idle');
  const timer = useRef<number>();
  return (
    <Card title="Notas internas" actions={<span className="ed-muted rs-small">{state === 'saving' ? 'Guardando…' : state === 'saved' ? 'Guardado ✓' : ''}</span>}>
      <textarea
        rows={5}
        className="rs-notes"
        dir="auto"
        value={v}
        placeholder="Pendientes, pedidos del cliente, lo que quieras recordar…"
        onChange={(e) => {
          const next = e.target.value;
          setV(next);
          setState('saving');
          window.clearTimeout(timer.current);
          timer.current = window.setTimeout(() => platform.updateClient(c.business_id, { notes: next }).then(() => setState('saved')), 800);
        }}
      />
    </Card>
  );
}

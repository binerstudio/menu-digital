import { useEffect, useMemo, useState, type FormEvent } from 'react';
import type { MenuContent } from '@/domain/types';
import { Link, navigate } from '@/app/router';
import type { SiteContent } from '@/sites/types';
import { platform, type ClientRow, type ClientStatus, type PaymentRow } from '../service';
import { MENU_MASTERS, SITE_MASTERS, loadMenuMaster, loadSiteMaster, menuChoices, menuCopy, menuThumb, siteCopy, siteThumb, slugify, type MasterInfo } from '../masters';
import { Card, StatusBadge, errorText, masterName, monthLabel, owes, paidMonths, thisMonth } from './ui';

/* ───────── Lista de clientes ───────── */
export function ClientsPage() {
  const [clients, setClients] = useState<ClientRow[] | null>(null);
  const [payments, setPayments] = useState<PaymentRow[]>([]);
  const [filter, setFilter] = useState<'all' | ClientStatus>('all');
  const [q, setQ] = useState('');
  const [error, setError] = useState('');
  const [secret, setSecret] = useState(true);

  useEffect(() => {
    Promise.all([platform.listClients(), platform.payments()])
      .then(([c, p]) => {
        setClients(c);
        setPayments(p);
      })
      .catch((e) => setError(errorText(e)));
    platform.secretConfigured().then(setSecret);
  }, []);

  const month = thisMonth();
  const shown = useMemo(
    () => (clients ?? []).filter((c) => (filter === 'all' || c.status === filter) && (!q.trim() || `${c.name} ${c.slug} ${c.domain} ${c.owner_name}`.toLowerCase().includes(q.toLowerCase()))),
    [clients, filter, q],
  );
  const count = (s: ClientStatus) => (clients ?? []).filter((c) => c.status === s).length;
  const monthly = (clients ?? []).filter((c) => c.status === 'active').reduce((a, c) => a + c.price_ils, 0);

  return (
    <section className="ed-panel">
      <div className="ed-panel__head">
        <div>
          <h2>Clientes</h2>
          <p className="ed-muted">
            {count('active')} activos · {count('setup')} en preparación · {count('suspended')} suspendidos · ₪{monthly.toLocaleString('es')} por mes
          </p>
        </div>
        <button type="button" className="ed-btn ed-btn--primary" onClick={() => navigate('/panel/nuevo')}>
          + Agregar cliente
        </button>
      </div>
      {!secret && platform.mode === 'supabase' && (
        <p className="note note--warn">Para las invitaciones y el ingreso con nombre de usuario falta cargar la clave secreta de Supabase en Cloudflare. Está explicado en la guía (docs/GUIA.md, sección 12).</p>
      )}
      {error && <p className="form__error">{error}</p>}
      <div className="rs-filters">
        <div className="segmented" role="group" aria-label="Filtrar">
          {(['all', 'active', 'setup', 'suspended', 'cancelled'] as const).map((f) => (
            <button key={f} type="button" className={filter === f ? 'is-active' : ''} onClick={() => setFilter(f)}>
              {{ all: 'Todos', active: 'Activos', setup: 'En preparación', suspended: 'Suspendidos', cancelled: 'De baja' }[f]}
            </button>
          ))}
        </div>
        <input className="rs-search" placeholder="Buscar…" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      {clients === null && !error && <div className="ed-loading" aria-busy="true" />}
      {clients?.length === 0 && (
        <div className="ed-empty rs-empty">
          <p><strong>Todavía no hay clientes.</strong></p>
          <p className="ed-muted">Tocá "Agregar cliente": elegís la página y el menú de los maestros, y queda todo creado.</p>
        </div>
      )}
      <ul className="rs-list">
        {shown.map((c) => {
          const due = owes(c, payments);
          const paidNow = paidMonths(payments, c.business_id).has(month);
          return (
            <li key={c.business_id}>
              <Link to={`/panel/c/${encodeURIComponent(c.business_id)}`} className="rs-row">
                <span className="rs-row__avatar" aria-hidden="true">{c.name.trim().charAt(0).toUpperCase() || '·'}</span>
                <span className="rs-row__text">
                  <strong dir="auto">{c.name}</strong>
                  <span className="ed-muted">
                    {[masterName('site', c.site_master) && `Página: ${masterName('site', c.site_master)}`, masterName('menu', c.menu_master) && `Menú: ${masterName('menu', c.menu_master)}`].filter(Boolean).join(' · ') || 'Sin servicios'}
                    {' · '}
                    {c.domain || `/${c.slug}`}
                  </span>
                </span>
                <span className="rs-row__meta">
                  <StatusBadge status={c.status} />
                  {c.status === 'active' && (paidNow ? <span className="rs-pay rs-pay--ok">Pagó {monthLabel(month, 'short')}</span> : <span className="rs-pay rs-pay--due">{due > 1 ? `Debe ${due} meses` : `Debe ${monthLabel(month, 'short')}`}</span>)}
                </span>
                <span className="rs-row__chev" aria-hidden="true">›</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/* ───────── Alta de un cliente ───────── */
type Loaded<T> = Record<string, T | null>;

export function NewClientPage() {
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [slugTouched, setSlugTouched] = useState(false);
  const [ownerName, setOwnerName] = useState('');
  const [ownerPhone, setOwnerPhone] = useState('');
  const [ownerEmail, setOwnerEmail] = useState('');
  const [siteMaster, setSiteMaster] = useState<string | null>('aurea');
  const [menuMaster, setMenuMaster] = useState<string | null>('aurea');
  const [price, setPrice] = useState(480);
  const [start, setStart] = useState(new Date().toISOString().slice(0, 10));
  const [notes, setNotes] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [sites, setSites] = useState<Loaded<SiteContent>>({});
  const [menus, setMenus] = useState<Loaded<MenuContent>>({});

  useEffect(() => {
    SITE_MASTERS.forEach((m) => loadSiteMaster(m.slug).then((c) => setSites((s) => ({ ...s, [m.slug]: c }))));
    MENU_MASTERS.forEach((m) => loadMenuMaster(m.slug).then((c) => setMenus((s) => ({ ...s, [m.slug]: c }))));
  }, []);

  useEffect(() => {
    if (!slugTouched) setSlug(slugify(name));
  }, [name, slugTouched]);

  // Al elegir una página, su menú gemelo queda elegido (se puede cambiar o quitar).
  function pickSite(v: string | null) {
    const prevTwin = SITE_MASTERS.find((m) => m.slug === siteMaster)?.pair;
    const twin = SITE_MASTERS.find((m) => m.slug === v)?.pair ?? null;
    setSiteMaster(v);
    if (!menuMaster || menuMaster === prevTwin) setMenuMaster(twin);
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError('');
    const s = slugify(slug);
    if (!name.trim()) return setError('Escribí el nombre del negocio.');
    if (s.length < 2) return setError('Escribí una dirección corta con letras latinas (por ejemplo: cafe-luna).');
    if (!siteMaster && !menuMaster) return setError('Elegí al menos una página o un menú.');
    setBusy(true);
    try {
      const owner = { name: ownerName, phone: ownerPhone, email: ownerEmail };
      const siteSrc = siteMaster ? sites[siteMaster] ?? (await loadSiteMaster(siteMaster)) : null;
      const menuSrc = menuMaster ? menus[menuMaster] ?? (await loadMenuMaster(menuMaster)) : null;
      if (siteMaster && !siteSrc) throw new Error('master_missing');
      if (menuMaster && !menuSrc) throw new Error('master_missing');
      const id = `biz_${s.replace(/-/g, '_')}`;
      await platform.createClient({
        id,
        slug: s,
        name: name.trim(),
        ownerName: ownerName.trim(),
        ownerPhone: ownerPhone.trim(),
        ownerEmail: ownerEmail.trim(),
        siteMaster,
        siteContent: siteSrc ? siteCopy(siteSrc, name.trim(), owner, menuMaster ? s : null) : null,
        menuMaster,
        menuContent: menuSrc ? menuCopy(menuSrc, name.trim(), owner, siteSrc) : null,
        priceIls: price,
        start,
        notes,
      });
      navigate(`/panel/c/${encodeURIComponent(id)}`, { replace: true });
    } catch (err) {
      setBusy(false);
      setError(String((err as Error).message) === 'master_missing' ? 'No se pudo cargar el maestro elegido. Revisá la conexión.' : errorText(err));
    }
  }

  return (
    <form className="ed-panel rs-new" onSubmit={submit}>
      <div className="ed-form-head">
        <button type="button" className="ed-icon-btn" onClick={() => navigate('/panel')} aria-label="Volver">‹</button>
        <div>
          <h2>Agregar cliente</h2>
          <p className="ed-muted">Se copia el maestro elegido con el nombre y el teléfono del negocio. Después lo personalizás desde su panel.</p>
        </div>
      </div>

      <Card title="1 · El negocio">
        <label className="field">
          <span>Nombre del negocio</span>
          <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Ej.: Café Luna" dir="auto" />
        </label>
        <label className="field">
          <span>Dirección corta</span>
          <input value={slug} onChange={(e) => (setSlug(e.target.value.toLowerCase()), setSlugTouched(true))} placeholder="cafe-luna" dir="ltr" />
          <small className="ed-muted">Letras sin acentos, números y guiones. Queda así hasta conectar su dominio: {location.host}/w/{slugify(slug) || '…'}</small>
        </label>
      </Card>

      <Card title="2 · El dueño">
        <div className="rs-grid2">
          <label className="field">
            <span>Nombre</span>
            <input value={ownerName} onChange={(e) => setOwnerName(e.target.value)} dir="auto" />
          </label>
          <label className="field">
            <span>WhatsApp (con código de país)</span>
            <input value={ownerPhone} onChange={(e) => setOwnerPhone(e.target.value)} placeholder="+972 50 123 4567" dir="ltr" inputMode="tel" />
          </label>
        </div>
        <label className="field">
          <span>Correo (opcional)</span>
          <input type="email" value={ownerEmail} onChange={(e) => setOwnerEmail(e.target.value)} dir="ltr" />
          <small className="ed-muted">Sirve para que recupere la contraseña solo. El teléfono se usa también como WhatsApp de la página y del menú.</small>
        </label>
      </Card>

      <Card title="3 · Página web">
        <MasterPicker list={SITE_MASTERS} value={siteMaster} onChange={pickSite} thumb={(slug) => siteThumb(sites[slug] ?? null)} noneLabel="Sin página web" />
      </Card>

      <Card title="4 · Menú o catálogo">
        {siteMaster && menuMaster === SITE_MASTERS.find((m) => m.slug === siteMaster)?.pair && (
          <p className="rs-pairnote">✓ Viene combinado con la página: mismos colores y letras. Si cambiás los colores, te pregunta si van para los dos.</p>
        )}
        <MasterPicker list={menuChoices(siteMaster)} value={menuMaster} onChange={setMenuMaster} thumb={(slug) => menuThumb(menus[slug] ?? null)} noneLabel="Sin menú" />
      </Card>

      <Card title="5 · Plan">
        <div className="rs-grid2">
          <label className="field">
            <span>Precio por mes (₪)</span>
            <input type="number" min={0} value={price} onChange={(e) => setPrice(Number(e.target.value) || 0)} />
          </label>
          <label className="field">
            <span>Fecha de inicio</span>
            <input type="date" value={start} onChange={(e) => setStart(e.target.value)} />
          </label>
        </div>
        <label className="field">
          <span>Notas internas</span>
          <textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Lo que quieras recordar de este cliente" dir="auto" />
        </label>
      </Card>

      {error && <p className="form__error" role="alert">{error}</p>}
      <div className="ed-form-actions">
        <button type="submit" className="ed-btn ed-btn--primary ed-btn--block" disabled={busy}>{busy ? 'Creando…' : 'Crear cliente'}</button>
      </div>
    </form>
  );
}

export function MasterPicker({ list, value, onChange, thumb, noneLabel }: { list: MasterInfo[]; value: string | null; onChange: (v: string | null) => void; thumb: (slug: string) => string | undefined; noneLabel: string }) {
  return (
    <div className="rs-masters" role="radiogroup">
      {list.map((m) => {
        const src = thumb(m.slug);
        return (
          <button key={m.slug} type="button" role="radio" aria-checked={value === m.slug} className={`rs-master${value === m.slug ? ' is-on' : ''}`} onClick={() => onChange(m.slug)}>
            <span className="rs-master__img">{src ? <img src={src} alt="" loading="lazy" /> : null}</span>
            <strong>{m.name}</strong>
            <span className="rs-master__style">{m.style}</span>
            <span className="ed-muted">{m.fits}</span>
          </button>
        );
      })}
      <button type="button" role="radio" aria-checked={value === null} className={`rs-master rs-master--none${value === null ? ' is-on' : ''}`} onClick={() => onChange(null)}>
        <strong>{noneLabel}</strong>
      </button>
    </div>
  );
}

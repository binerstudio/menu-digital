/** Plantillas maestras: para verlas y editarlas (solo cambian las demostraciones, nunca a los clientes). */
import { useEffect, useState } from 'react';
import { MENU_MASTERS, SITE_MASTERS, loadMenuMaster, loadSiteMaster, menuThumb, siteThumb, type MasterInfo } from '../masters';
import { Card, copyText } from './ui';

export function MastersPage() {
  const [thumbs, setThumbs] = useState<Record<string, string | undefined>>({});
  useEffect(() => {
    SITE_MASTERS.forEach((m) => loadSiteMaster(m.slug).then((c) => setThumbs((t) => ({ ...t, [`w/${m.slug}`]: siteThumb(c) }))));
    MENU_MASTERS.forEach((m) => loadMenuMaster(m.slug).then((c) => setThumbs((t) => ({ ...t, [`m/${m.slug}`]: menuThumb(c) }))));
  }, []);
  const grid = (kind: 'w' | 'm', list: MasterInfo[]) => (
    <div className="rs-masters rs-masters--view">
      {list.map((m) => (
        <div key={m.slug} className="rs-master">
          <span className="rs-master__img">{thumbs[`${kind}/${m.slug}`] && <img src={thumbs[`${kind}/${m.slug}`]} alt="" loading="lazy" />}</span>
          <strong>{m.name}</strong>
          <span className="rs-master__style">{m.style}</span>
          <span className="ed-muted">{m.fits}</span>
          <span className="rs-master__links">
            <a href={`/${kind}/${m.slug}`} target="_blank" rel="noopener">Ver ↗</a>
            <a href={`/${kind}/${m.slug}/admin`}>Editar demo</a>
          </span>
        </div>
      ))}
    </div>
  );
  return (
    <section className="ed-panel">
      <div className="ed-panel__head">
        <div>
          <h2>Plantillas</h2>
          <p className="ed-muted">Los maestros que se copian al crear un cliente. Editar el contenido de una demo cambia solo la demo: los clientes ya creados tienen su propia copia.</p>
        </div>
      </div>
      <Card title={`Páginas web (${SITE_MASTERS.length})`}>{grid('w', SITE_MASTERS)}</Card>
      <Card title={`Menús y catálogos (${MENU_MASTERS.length})`}>{grid('m', MENU_MASTERS)}</Card>
      <DashboardCard />
    </section>
  );
}

/** Enlace libre del Business Dashboard (cada negocio crea su propia cuenta). */
function DashboardCard() {
  const url = `${location.origin}/dashboard`;
  const [done, setDone] = useState(false);
  const msg = `שלום! זה הדשבורד העסקי שלך מ-RosenStudio: כאן רושמים הכנסות, הוצאות ולקוחות ורואים רווח וגרפים. נכנסים, יוצרים חשבון עם שם משתמש וסיסמה, וזהו.\n${url}`;
  return (
    <Card title="Business Dashboard">
      <p className="ed-muted">Enlace libre: cada negocio crea su cuenta y ve solo sus datos (ingresos, gastos, clientes, ganancia y gráficos). No se conecta con los menús ni las páginas.</p>
      <p className="rs-link"><code>{url}</code></p>
      <div className="rs-actions">
        <button type="button" className="ed-btn ed-btn--ghost" onClick={async () => { await copyText(url); setDone(true); window.setTimeout(() => setDone(false), 1500); }}>{done ? 'Copiado ✓' : 'Copiar enlace'}</button>
        <a className="ed-btn ed-btn--ghost" href={`https://wa.me/?text=${encodeURIComponent(msg)}`} target="_blank" rel="noopener noreferrer">Compartir por WhatsApp (hebreo)</a>
        <a className="ed-btn ed-btn--ghost" href="/dashboard" target="_blank" rel="noopener">Abrir ↗</a>
      </div>
    </Card>
  );
}

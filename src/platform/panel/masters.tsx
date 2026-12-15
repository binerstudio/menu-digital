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
      <PrewarmCard />
      <DashboardCard />
    </section>
  );
}

/**
 * Deja traducidas de antemano las demostraciones en todos los idiomas: así el primer visitante
 * ya cambia de idioma al instante. Usa los mismos traductores de los visitantes (quedan guardados
 * en la memoria de traducciones de la base; hace falta la clave secreta en Cloudflare).
 */
const LANGS = ['he', 'es', 'en', 'ru', 'fr', 'ar'] as const;
function PrewarmCard() {
  const [state, setState] = useState<{ done: number; total: number; running: boolean; fails: number } | null>(null);
  const run = async () => {
    const jobs: string[] = [];
    for (const m of SITE_MASTERS) for (const l of LANGS) jobs.push(`/api/site-i18n?b=biz_${m.slug.replace(/-/g, '_')}&l=${l}`);
    for (const m of MENU_MASTERS) for (const l of LANGS) jobs.push(`/api/menu-i18n?b=${MENU_IDS[m.slug] ?? `biz_${m.slug}`}&l=${l}`);
    let done = 0;
    let fails = 0;
    setState({ done, total: jobs.length, running: true, fails });
    const one = async (base: string) => {
      try {
        const first = await fetch(`${base}&o=0&n=30`).then((r) => r.json());
        const pending = Math.min(first?.stats?.pending ?? 0, 1200);
        const offs: number[] = [];
        for (let o = 30; o < pending; o += 40) offs.push(o);
        for (let i = 0; i < offs.length; i += 3) await Promise.all(offs.slice(i, i + 3).map((o) => fetch(`${base}&o=${o}&n=40`).catch(() => null)));
      } catch {
        fails++;
      }
      done++;
      setState({ done, total: jobs.length, running: done < jobs.length, fails });
    };
    for (let i = 0; i < jobs.length; i += 2) await Promise.all(jobs.slice(i, i + 2).map(one));
  };
  return (
    <Card title="Traducciones de las demostraciones">
      <p className="ed-muted">Traduce de una vez todas las páginas y menús de demostración a los 6 idiomas y lo deja guardado: después cambian de idioma al instante. Hacelo una vez después de ejecutar la actualización (tarda unos minutos; podés dejar la pestaña abierta).</p>
      <button type="button" className="ed-btn ed-btn--primary" disabled={state?.running} onClick={run}>
        {state?.running ? `Traduciendo… ${state.done} de ${state.total}` : state ? 'Listo · volver a revisar' : 'Preparar traducciones'}
      </button>
      {state && !state.running && <p className="ed-muted">{state.fails ? `Terminó con ${state.fails} errores: probá de nuevo en un rato.` : 'Listo: quedaron guardadas.'}</p>}
    </Card>
  );
}
/** Id del negocio de cada menú maestro (los que no siguen la regla biz_<slug>). */
const MENU_IDS: Record<string, string> = { 'cafe-luna': 'biz_luna' };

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

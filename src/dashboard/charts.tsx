/**
 * Gráficos del dashboard en SVG propio (sin librerías): columnas agrupadas con
 * tooltip y vista de tabla, y lista de barras por categoría. Paleta validada
 * (azul = ingresos, naranja = gastos) con leyenda, tooltip y tabla como apoyo.
 */
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { DashT } from './i18n';

export interface ColumnDatum { label: string; long: string; income: number; expense: number; current?: boolean; /** Todavía no llegó: la línea no lo dibuja como cero. */ future?: boolean }

function useWidth<T extends HTMLElement>() {
  const [el, setEl] = useState<T | null>(null);
  const [w, setW] = useState(0);
  useLayoutEffect(() => {
    if (!el) return;
    setW(el.clientWidth);
    const ro = new ResizeObserver(() => setW(el.clientWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, [el]);
  return [setEl, w] as const;
}

/** Marcas "lindas" del eje: 0 y 3–4 valores redondos. */
function niceTicks(max: number): number[] {
  if (max <= 0) return [0, 1];
  const raw = max / 4;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw) ?? raw;
  const top = Math.ceil(max / step) * step;
  return Array.from({ length: Math.round(top / step) + 1 }, (_, i) => i * step);
}

export function compact(n: number, intl: string) {
  return new Intl.NumberFormat(intl, { notation: Math.abs(n) >= 10000 ? 'compact' : 'standard', maximumFractionDigits: Math.abs(n) >= 10000 ? 1 : 0 }).format(n);
}

/** Barra con la punta redondeada (4px) y la base recta, sobre la línea de base. */
function barPath(x: number, y: number, w: number, h: number) {
  if (h <= 0) return '';
  const r = Math.min(4, w / 2, h);
  return `M${x},${y + h}V${y + r}Q${x},${y} ${x + r},${y}H${x + w - r}Q${x + w},${y} ${x + w},${y + r}V${y + h}Z`;
}

export function ColumnsChart({ data, money, intl, t, animKey }: { data: ColumnDatum[]; money: (n: number) => string; intl: string; t: DashT; animKey: string }) {
  const [wrap, width] = useWidth<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);
  const [table, setTable] = useState(false);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    setShown(false);
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setShown(true)));
    return () => cancelAnimationFrame(id);
  }, [animKey]);

  const H = 220, top = 14, bottom = 26, left = 44, right = 8;
  const max = Math.max(1, ...data.map((d) => Math.max(d.income, d.expense)));
  const ticks = useMemo(() => niceTicks(max), [max]);
  const yMax = ticks[ticks.length - 1] || 1;
  const plotW = Math.max(0, width - left - right);
  const band = data.length ? plotW / data.length : 0;
  const barW = Math.max(3, Math.min(24, (band * 0.7 - 2) / 2));
  const y = (v: number) => top + (H - top - bottom) * (1 - v / yMax);
  const base = y(0);

  const tip = hover != null ? data[hover] : null;
  const tipX = hover != null ? left + band * hover + band / 2 : 0;

  return (
    <div className="dz-chart">
      <div className="dz-chart__head">
        <ul className="dz-legend" aria-label={t('legend')}>
          <li><i className="dz-sw dz-sw--inc" />{t('income')}</li>
          <li><i className="dz-sw dz-sw--exp" />{t('expenses')}</li>
        </ul>
        <button type="button" className="dz-link" onClick={() => setTable((v) => !v)}>{table ? t('showChart') : t('showTable')}</button>
      </div>
      {table ? (
        <table className="dz-table">
          <thead><tr><th>{t('period')}</th><th>{t('income')}</th><th>{t('expenses')}</th><th>{t('profitShort')}</th></tr></thead>
          <tbody>
            {data.map((d) => (
              <tr key={d.long} className={d.current ? 'is-cur' : ''}><td>{d.long}</td><td>{money(d.income)}</td><td>{money(d.expense)}</td><td>{money(d.income - d.expense)}</td></tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div className="dz-plot" ref={wrap} dir="ltr" onPointerLeave={() => setHover(null)}>
          {width > 0 && (
            <svg width={width} height={H} role="img" aria-label={t('incomeVsExpenses')}>
              {ticks.map((v) => (
                <g key={v}>
                  <line x1={left} x2={width - right} y1={y(v)} y2={y(v)} className={v === 0 ? 'dz-axis' : 'dz-grid'} />
                  <text x={left - 8} y={y(v)} dy="0.32em" textAnchor="end" className="dz-tick">{compact(v, intl)}</text>
                </g>
              ))}
              {data.map((d, i) => {
                const cx = left + band * i + band / 2;
                const hi = Math.max(0, base - y(d.income));
                const he = Math.max(0, base - y(d.expense));
                return (
                  <g key={i} className={`dz-band${hover === i ? ' is-hover' : ''}${d.current ? ' is-cur' : ''}`}>
                    <rect x={left + band * i} y={top} width={band} height={H - top - bottom} className="dz-band__bg" />
                    <g className={`dz-bars${shown ? ' in' : ''}`} style={{ transformOrigin: `0 ${base}px`, transitionDelay: `${i * 35}ms` }}>
                      <path d={barPath(cx - barW - 1, base - hi, barW, hi)} className="dz-bar dz-bar--inc" />
                      <path d={barPath(cx + 1, base - he, barW, he)} className="dz-bar dz-bar--exp" />
                    </g>
                    <text x={cx} y={H - 8} textAnchor="middle" className={`dz-tick${d.current ? ' is-cur' : ''}`}>{d.label}</text>
                    <rect
                      x={left + band * i} y={0} width={band} height={H} fill="transparent"
                      onPointerEnter={() => setHover(i)} onPointerDown={() => setHover(i)}
                      tabIndex={0} onFocus={() => setHover(i)} onBlur={() => setHover(null)}
                      aria-label={`${d.long}: ${t('income')} ${money(d.income)}, ${t('expenses')} ${money(d.expense)}`}
                    />
                  </g>
                );
              })}
            </svg>
          )}
          {tip && (
            <div className="dz-tip" style={{ left: Math.min(Math.max(tipX, 80), width - 80) }} role="status">
              <b>{tip.long}</b>
              <span><i className="dz-sw dz-sw--inc" />{t('income')}<em>{money(tip.income)}</em></span>
              <span><i className="dz-sw dz-sw--exp" />{t('expenses')}<em>{money(tip.expense)}</em></span>
              <span className="dz-tip__total">{t('profitShort')}<em>{money(tip.income - tip.expense)}</em></span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export interface CatDatum { id: string; name: string; value: number }

/** Lista de barras por categoría: nombre, barra, monto y parte del total. */
export function CategoryBars({ data, kind, money, intl, t }: { data: CatDatum[]; kind: 'income' | 'expense'; money: (n: number) => string; intl: string; t: DashT }) {
  const total = data.reduce((n, d) => n + d.value, 0);
  const max = Math.max(1, ...data.map((d) => d.value));
  const [shown, setShown] = useState(false);
  useEffect(() => {
    setShown(false);
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setShown(true)));
    return () => cancelAnimationFrame(id);
  }, [kind, total]);
  const pct = new Intl.NumberFormat(intl, { style: 'percent', maximumFractionDigits: 0 });
  return (
    <ul className={`dz-cats dz-cats--${kind}`}>
      {data.map((d, i) => (
        <li key={d.id} style={{ transitionDelay: `${i * 50}ms` }}>
          <span className="dz-cats__name">{d.name}</span>
          <span className="dz-cats__val">{money(d.value)} <small>{pct.format(total ? d.value / total : 0)}</small></span>
          <span className="dz-cats__track" aria-hidden="true"><i style={{ width: shown ? `${(d.value / max) * 100}%` : 0, transitionDelay: `${i * 50}ms` }} /></span>
        </li>
      ))}
    </ul>
  );
}

/** Número que cuenta hasta su valor (respeta "reducir movimiento"). */
export function useCount(target: number, key: string, ms = 700) {
  const [v, setV] = useState(target);
  const from = useRef(0);
  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return setV(target);
    const start = performance.now();
    const a = from.current;
    let raf = 0;
    const step = (now: number) => {
      const p = Math.min(1, (now - start) / ms);
      const e = 1 - (1 - p) ** 3;
      setV(a + (target - a) * e);
      if (p < 1) raf = requestAnimationFrame(step);
      else from.current = target;
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target, key]);
  return v;
}

/* ═════════ Gráficos del tablero (estilo profesional, mismas reglas: leyenda, tooltip y tabla) ═════════ */

/** Área con degradé para ingresos y gastos: puntos, pico marcado, línea guía y tooltip. */
export function AreaTrend({ data, money, intl, t, animKey, show = 'both' }: { data: ColumnDatum[]; money: (n: number) => string; intl: string; t: DashT; animKey: string; show?: 'both' | 'income' | 'expense' }) {
  const [wrap, width] = useWidth<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);
  const [table, setTable] = useState(false);
  const [drawn, setDrawn] = useState(false);
  useEffect(() => {
    setDrawn(false);
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setDrawn(true)));
    return () => cancelAnimationFrame(id);
  }, [animKey]);
  const series = (show === 'both' ? ['income', 'expense'] : [show]) as ('income' | 'expense')[];
  const H = 240, top = 26, bottom = 26, left = 46, right = 14;
  const max = Math.max(1, ...data.flatMap((d) => series.map((k) => d[k])));
  const ticks = useMemo(() => niceTicks(max), [max]);
  const yMax = ticks[ticks.length - 1] || 1;
  const plotW = Math.max(0, width - left - right);
  const n = data.length;
  const x = (i: number) => left + (n <= 1 ? plotW / 2 : (plotW * i) / (n - 1));
  const y = (v: number) => top + (H - top - bottom) * (1 - v / yMax);
  const base = y(0);
  // Curva suave (monótona) para que no "invente" picos entre puntos.
  const last = (() => {
    let l = n - 1;
    while (l > 0 && data[l].future) l--;
    return l;
  })();
  const path = (k: 'income' | 'expense') => {
    if (!n) return '';
    const pts = data.slice(0, last + 1).map((d, i) => [x(i), y(d[k])] as const);
    let p = `M${pts[0][0]},${pts[0][1]}`;
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = pts[i - 1];
      const [x1, y1] = pts[i];
      const cx = (x0 + x1) / 2;
      p += `C${cx},${y0} ${cx},${y1} ${x1},${y1}`;
    }
    return p;
  };
  const peak = series.includes('income') ? data.reduce((b, d, i) => (!d.future && d.income > (data[b]?.income ?? -1) ? i : b), 0) : data.reduce((b, d, i) => (!d.future && d.expense > (data[b]?.expense ?? -1) ? i : b), 0);
  const peakKind = series.includes('income') ? 'income' : 'expense';
  const tip = hover != null ? data[hover] : null;
  const label = show === 'income' ? t('salesTrend') : show === 'expense' ? t('expensesTrend') : t('incomeVsExpenses');
  return (
    <div className="dz-chart">
      <div className="dz-chart__head">
        {series.length > 1 ? (
          <ul className="dz-legend" aria-label={t('legend')}>
            <li><i className="dz-sw dz-sw--inc" />{t('income')}</li>
            <li><i className="dz-sw dz-sw--exp" />{t('expenses')}</li>
          </ul>
        ) : <span />}
        <button type="button" className="dz-link" onClick={() => setTable((v) => !v)}>{table ? t('showChart') : t('showTable')}</button>
      </div>
      {table ? (
        <table className="dz-table">
          <thead><tr><th>{t('period')}</th>{series.includes('income') && <th>{t('income')}</th>}{series.includes('expense') && <th>{t('expenses')}</th>}</tr></thead>
          <tbody>{data.map((d) => <tr key={d.long} className={d.current ? 'is-cur' : ''}><td>{d.long}</td>{series.includes('income') && <td>{money(d.income)}</td>}{series.includes('expense') && <td>{money(d.expense)}</td>}</tr>)}</tbody>
        </table>
      ) : (
        <div className="dz-plot" ref={wrap} dir="ltr" onPointerLeave={() => setHover(null)}>
          {width > 0 && (
            <svg width={width} height={H} role="img" aria-label={label}>
              <defs>
                <linearGradient id="dzg-inc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="var(--inc)" stopOpacity=".38" /><stop offset="1" stopColor="var(--inc)" stopOpacity="0" /></linearGradient>
                <linearGradient id="dzg-exp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="var(--exp)" stopOpacity=".3" /><stop offset="1" stopColor="var(--exp)" stopOpacity="0" /></linearGradient>
              </defs>
              {ticks.map((v) => (
                <g key={v}>
                  <line x1={left} x2={width - right} y1={y(v)} y2={y(v)} className={v === 0 ? 'dz-axis' : 'dz-grid'} />
                  <text x={left - 8} y={y(v)} dy="0.32em" textAnchor="end" className="dz-tick">{compact(v, intl)}</text>
                </g>
              ))}
              {series.map((k) => {
                const d = path(k);
                const cls = k === 'income' ? 'inc' : 'exp';
                return (
                  <g key={k} className={`dz-area${drawn ? ' in' : ''}`}>
                    {last > 0 && <path d={`${d}L${x(last)},${base}L${x(0)},${base}Z`} fill={`url(#dzg-${cls})`} className="dz-area__fill" />}
                    <path d={d} className={`dz-line dz-line--${cls}`} pathLength={1} />
                    {data.map((p, i) => !p.future && (n <= 16 || i === hover) && (
                      <circle key={i} cx={x(i)} cy={y(p[k])} r={hover === i ? 5.5 : 3.6} className={`dz-pt dz-pt--${cls}`} />
                    ))}
                  </g>
                );
              })}
              {n > 1 && data[peak] && data[peak][peakKind] > 0 && (
                <g className={`dz-peak${drawn ? ' in' : ''}`} transform={`translate(${x(peak)},${y(data[peak][peakKind])})`}>
                  <circle r="9" className={`dz-peak__ring dz-peak__ring--${peakKind === 'income' ? 'inc' : 'exp'}`} />
                  <g transform={`translate(0,-18)`}>
                    <rect x={-44} y={-15} width={88} height={22} rx={11} className="dz-peak__tag" />
                    <text textAnchor="middle" y={0} className="dz-peak__txt">{t('peak')} {compact(data[peak][peakKind], intl)}</text>
                  </g>
                </g>
              )}
              {hover != null && <line x1={x(hover)} x2={x(hover)} y1={top} y2={base} className="dz-cross" />}
              {data.map((d, i) => (n <= 12 || i % Math.ceil(n / 12) === 0 || d.current) && (
                <text key={`l${i}`} x={x(i)} y={H - 8} textAnchor="middle" className={`dz-tick${d.current ? ' is-cur' : ''}`}>{d.label}</text>
              ))}
              {data.map((d, i) => (
                <rect key={`h${i}`} x={x(i) - (n > 1 ? plotW / (n - 1) / 2 : plotW / 2)} y={0} width={n > 1 ? plotW / (n - 1) : plotW} height={H} fill="transparent"
                  onPointerEnter={() => setHover(i)} onPointerDown={() => setHover(i)} tabIndex={0} onFocus={() => setHover(i)} onBlur={() => setHover(null)}
                  aria-label={`${d.long}: ${series.map((k) => `${k === 'income' ? t('income') : t('expenses')} ${money(d[k])}`).join(', ')}`} />
              ))}
            </svg>
          )}
          {tip && hover != null && (
            <div className="dz-tip" style={{ left: Math.min(Math.max(x(hover), 80), width - 80) }} role="status">
              <b>{tip.long}</b>
              {series.includes('income') && <span><i className="dz-sw dz-sw--inc" />{t('income')}<em>{money(tip.income)}</em></span>}
              {series.includes('expense') && <span><i className="dz-sw dz-sw--exp" />{t('expenses')}<em>{money(tip.expense)}</em></span>}
              {series.length > 1 && <span className="dz-tip__total">{t('profitShort')}<em>{money(tip.income - tip.expense)}</em></span>}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/** Anillo de progreso con el porcentaje en el centro (un solo valor: no necesita leyenda). */
export function Ring({ value, label, sub, tone, intl, size = 112 }: { value: number; label: string; sub?: string; tone: 'inc' | 'exp' | 'acc'; intl: string; size?: number }) {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setShown(true)));
    return () => cancelAnimationFrame(id);
  }, []);
  const v = Math.max(0, Math.min(1, value));
  const r = size / 2 - 9;
  const c = 2 * Math.PI * r;
  const pct = new Intl.NumberFormat(intl, { style: 'percent', maximumFractionDigits: 0 }).format(value);
  return (
    <figure className="dz-ring" role="img" aria-label={`${label}: ${pct}`}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={r} className="dz-ring__track" />
        <circle cx={size / 2} cy={size / 2} r={r} className={`dz-ring__val dz-ring__val--${tone}`} strokeDasharray={c} strokeDashoffset={shown ? c * (1 - v) : c} transform={`rotate(-90 ${size / 2} ${size / 2})`} />
      </svg>
      <b className="dz-ring__pct" dir="ltr">{pct}</b>
      <figcaption><span>{label}</span>{sub && <small>{sub}</small>}</figcaption>
    </figure>
  );
}

/** Colores fijos para categorías (paleta validada, modo oscuro; nunca se generan colores nuevos). */
export const CAT_COLORS = ['#338ced', '#e76624', '#00a888', '#d28e05', '#e24d8b'];
export const OTHER_COLOR = '#6b7280';

/** Dona con el total en el centro, separaciones de 2px y leyenda con porcentajes. */
export function Donut({ data, money, intl, t, title, otherLabel }: { data: CatDatum[]; money: (n: number) => string; intl: string; t: DashT; title: string; otherLabel: string }) {
  const [hover, setHover] = useState<string | null>(null);
  const [table, setTable] = useState(false);
  const [shown, setShown] = useState(false);
  const total = data.reduce((n, d) => n + d.value, 0);
  const key = data.map((d) => `${d.id}:${d.value}`).join('|');
  useEffect(() => {
    setShown(false);
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setShown(true)));
    return () => cancelAnimationFrame(id);
  }, [key]);
  // Más de 5 categorías: el resto se junta en "Otros".
  const top = data.slice(0, 5);
  const rest = data.slice(5).reduce((n, d) => n + d.value, 0);
  const slices = [...top.map((d, i) => ({ ...d, color: CAT_COLORS[i] })), ...(rest > 0 ? [{ id: '_other', name: otherLabel, value: rest, color: OTHER_COLOR }] : [])];
  const pct = new Intl.NumberFormat(intl, { style: 'percent', maximumFractionDigits: 0 });
  const S = 176, R = 70, W = 20;
  const C = 2 * Math.PI * R;
  let acc = 0;
  const focus = slices.find((s) => s.id === hover);
  return (
    <div className="dz-donut">
      <div className="dz-chart__head">
        <span />
        <button type="button" className="dz-link" onClick={() => setTable((v) => !v)}>{table ? t('showChart') : t('showTable')}</button>
      </div>
      {table ? (
        <table className="dz-table">
          <thead><tr><th>{t('category')}</th><th>{t('total')}</th><th>{t('share')}</th></tr></thead>
          <tbody>{slices.map((s) => <tr key={s.id}><td>{s.name}</td><td>{money(s.value)}</td><td>{pct.format(total ? s.value / total : 0)}</td></tr>)}</tbody>
        </table>
      ) : (
        <div className="dz-donut__body">
          <div className="dz-donut__fig" role="img" aria-label={`${title}: ${slices.map((s) => `${s.name} ${pct.format(total ? s.value / total : 0)}`).join(', ')}`}>
            <svg width={S} height={S} viewBox={`0 0 ${S} ${S}`} aria-hidden="true">
              <circle cx={S / 2} cy={S / 2} r={R} className="dz-ring__track" strokeWidth={W} />
              {slices.map((s) => {
                const frac = total ? s.value / total : 0;
                const len = Math.max(0, frac * C - (slices.length > 1 ? 2 : 0));
                const off = -acc * C;
                acc += frac;
                return (
                  <circle key={s.id} cx={S / 2} cy={S / 2} r={R} fill="none" stroke={s.color} strokeWidth={hover === s.id ? W + 6 : W}
                    strokeDasharray={`${shown ? len : 0} ${C}`} strokeDashoffset={off} transform={`rotate(-90 ${S / 2} ${S / 2})`}
                    className="dz-donut__seg" style={{ opacity: hover && hover !== s.id ? 0.35 : 1 }}
                    onPointerEnter={() => setHover(s.id)} onPointerLeave={() => setHover(null)} />
                );
              })}
            </svg>
            <div className="dz-donut__center">
              <b dir="ltr">{focus ? pct.format(total ? focus.value / total : 0) : money(total)}</b>
              <small>{focus ? focus.name : t('total')}</small>
            </div>
          </div>
          <ul className="dz-donut__legend" aria-label={t('legend')}>
            {slices.map((s) => (
              <li key={s.id} onPointerEnter={() => setHover(s.id)} onPointerLeave={() => setHover(null)} className={hover === s.id ? 'is-on' : ''}>
                <i style={{ background: s.color }} />
                <span>{s.name}</span>
                <b dir="ltr">{pct.format(total ? s.value / total : 0)}</b>
                <small dir="ltr">{money(s.value)}</small>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

/** Línea mínima de tendencia para las tarjetas grandes (decorativa: el número está al lado). */
export function Spark({ values, tone }: { values: number[]; tone: 'light' | 'dark' }) {
  const W = 220, H = 64;
  if (values.length < 2) return null;
  const max = Math.max(1, ...values), min = Math.min(0, ...values);
  const x = (i: number) => (W * i) / (values.length - 1);
  const y = (v: number) => H - 4 - ((H - 8) * (v - min)) / (max - min || 1);
  let d = `M0,${y(values[0])}`;
  for (let i = 1; i < values.length; i++) {
    const cx = (x(i - 1) + x(i)) / 2;
    d += `C${cx},${y(values[i - 1])} ${cx},${y(values[i])} ${x(i)},${y(values[i])}`;
  }
  return (
    <svg className={`dz-spark dz-spark--${tone}`} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
      <path d={`${d}L${W},${H}L0,${H}Z`} className="dz-spark__fill" />
      <path d={d} className="dz-spark__line" />
    </svg>
  );
}

/**
 * Gráficos del dashboard en SVG propio (sin librerías): columnas agrupadas con
 * tooltip y vista de tabla, y lista de barras por categoría. Paleta validada
 * (azul = ingresos, naranja = gastos) con leyenda, tooltip y tabla como apoyo.
 */
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { DashT } from './i18n';

export interface ColumnDatum { label: string; long: string; income: number; expense: number; current?: boolean }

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

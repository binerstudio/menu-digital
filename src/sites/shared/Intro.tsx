/**
 * Animaciones de entrada de las páginas (una por plantilla, ~2,5 s, una vez por visita).
 * Se saltean tocando la pantalla o con cualquier tecla, y no aparecen con "reducir movimiento".
 * Cinematográfica y Futurista tienen las suyas propias.
 */
import { useEffect, useState, type CSSProperties } from 'react';
import type { SiteContent } from '../types';
import { reducedMotion } from './motion';

export type IntroKind = 'bakery' | 'pizza' | 'editorial' | 'showcase' | 'service';
const v = (o: Record<string, string | number>) => o as CSSProperties;

/** ¿Mostrar la entrada? (activada en Diseño, sin "reducir movimiento" y no vista en esta visita). */
export function useIntro(site: SiteContent): [boolean, () => void] {
  const key = `ws-intro-${site.template}-${site.brand.name}`;
  const [show, setShow] = useState(() => {
    try {
      return site.design?.effects?.intro !== false && !reducedMotion() && !sessionStorage.getItem(key) && !new URLSearchParams(location.search).has('preview');
    } catch {
      return false;
    }
  });
  const done = () => {
    try {
      sessionStorage.setItem(key, '1');
    } catch {
      /* */
    }
    setShow(false);
  };
  return [show, done];
}

const LEN: Record<IntroKind, number> = { bakery: 2500, pizza: 2500, editorial: 2600, showcase: 2400, service: 2500 };

export function Intro({ kind, name, onDone }: { kind: IntroKind; name: string; onDone: () => void }) {
  const [out, setOut] = useState(false);
  useEffect(() => {
    document.documentElement.style.overflow = 'hidden';
    const end = () => {
      setOut(true);
      window.setTimeout(onDone, 800);
    };
    const t = window.setTimeout(end, LEN[kind]);
    const skip = () => {
      window.clearTimeout(t);
      end();
    };
    window.addEventListener('keydown', skip, { once: true });
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('keydown', skip);
      document.documentElement.style.overflow = '';
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const letters = (
    <span className="wi-name" dir="auto">
      {name.trim().split(/\s+/).map((w, wi, arr) => (
        <span key={wi} className="wi-word">
          {[...w].map((ch, i) => <span key={i} style={v({ '--i': i + wi * 4 })}>{ch}</span>)}
          {wi < arr.length - 1 ? ' ' : ''}
        </span>
      ))}
    </span>
  );
  return (
    <div className={`wi wi--${kind}${out ? ' is-out' : ''}`} aria-hidden="true" onClick={() => { setOut(true); window.setTimeout(onDone, 800); }}>
      {kind === 'bakery' && (
        <>
          <div className="wi-box"><i className="wi-box__lid" /><i className="wi-box__body" /><i className="wi-box__bow" /></div>
          <div className="wi-burst">{Array.from({ length: 16 }, (_, k) => <i key={k} style={v({ '--a': `${(k * 360) / 16}deg`, '--d': `${70 + (k % 4) * 22}px` })} />)}</div>
          {letters}
          <i className="wi-scallop" />
        </>
      )}
      {kind === 'pizza' && (
        <>
          <div className="wi-pizza">{[0, 1, 2, 3].map((q) => <i key={q} className={`wi-slice wi-slice--${q}`} />)}</div>
          {letters}
          <i className="wi-check" />
        </>
      )}
      {kind === 'editorial' && (
        <>
          <div className="wi-wheel"><i className="wi-wheel__plate" /><i className="wi-wheel__clay" /></div>
          {letters}
          <p className="wi-issue">Nº 01</p>
        </>
      )}
      {kind === 'showcase' && (
        <>
          <div className="wi-lights">{Array.from({ length: 7 }, (_, k) => <i key={k} style={v({ '--k': k })} />)}</div>
          {letters}
          <i className="wi-glass" />
          <i className="wi-door wi-door--l" /><i className="wi-door wi-door--r" />
        </>
      )}
      {kind === 'service' && (
        <>
          <i className="wi-curtain wi-curtain--l" /><i className="wi-curtain wi-curtain--r" />
          {letters}
          <i className="wi-shine" />
        </>
      )}
    </div>
  );
}

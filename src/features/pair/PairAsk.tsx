/**
 * Pregunta que aparece al cambiar colores cuando la página y el menú van combinados:
 * "¿Aplicar a la página, al menú o a los dos?".
 */
import { useEffect, useRef, useState } from 'react';
import type { MenuContent } from '@/domain/types';
import type { SiteContent } from '@/sites/types';
import { loadPairedMenu, loadPairedSite, menuColors, pushColorsToMenu, pushColorsToSite, sameColors, siteColors, type PairColors } from './sync';

type Choice = 'here' | 'other' | 'both';
type T = (es: string) => string;

/** Textos (en español; el panel los traduce con su diccionario). */
const Q = '¿Dónde aplicamos estos colores?';
const HINT_SITE = 'Tu menú va combinado con esta página.';
const HINT_MENU = 'Tu página va combinada con este menú.';
const DONE_BOTH = 'Listo: la página y el menú tienen los mismos colores.';
const DONE_OTHER = 'Listo: se cambió solo el otro y acá volvieron los colores de antes.';
const DRAFT = 'Quedó en el borrador del otro porque tenía cambios sin publicar: publicalo desde su panel.';
const ERR = 'No se pudo aplicar. Probá de nuevo.';

function Ask({ t, where, onChoose, busy, note, open }: { t: T; where: 'site' | 'menu'; onChoose: (c: Choice) => void; busy: boolean; note: string; open: boolean }) {
  return (
    <div className="pair-ask" role="group" aria-label={t(Q)}>
      {open && (
        <>
          <p className="pair-ask__q"><b>{t(Q)}</b> <span>{t(where === 'site' ? HINT_SITE : HINT_MENU)}</span></p>
          <div className="pair-ask__btns">
            <button type="button" disabled={busy} onClick={() => onChoose(where === 'site' ? 'here' : 'other')}>{t('Solo a la página')}</button>
            <button type="button" disabled={busy} onClick={() => onChoose(where === 'menu' ? 'here' : 'other')}>{t('Solo al menú')}</button>
            <button type="button" disabled={busy} className="is-main" onClick={() => onChoose('both')}>{t('A los dos')}</button>
          </div>
        </>
      )}
      {note && <p className="pair-ask__note" role="status">{t(note)}</p>}
    </div>
  );
}

/** En el panel de la página. */
export function SitePairAsk({ c, businessId, revert, t }: { c: SiteContent; businessId: string; revert: (cols: PairColors) => void; t: T }) {
  const [other, setOther] = useState<PairColors | null>(null);
  const base = useRef<PairColors | null>(null);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');
  const now = siteColors(c);
  useEffect(() => {
    let alive = true;
    loadPairedMenu(businessId).then((m) => alive && setOther(m ? menuColors(m.base.branding) : null)).catch(() => {});
    return () => {
      alive = false;
    };
  }, [businessId]);
  if (!base.current) base.current = now;
  const changed = !!other && !sameColors(now, base.current) && !sameColors(now, other);
  useEffect(() => {
    if (changed) setNote('');
  }, [changed]);
  if (!other || (!changed && !note)) return null;
  async function choose(ch: Choice) {
    if (ch === 'here') {
      base.current = now;
      setNote('');
      return;
    }
    setBusy(true);
    try {
      const r = await pushColorsToMenu(businessId, now);
      setOther(now);
      if (ch === 'other' && base.current) revert(base.current);
      else base.current = now;
      setNote(r === 'draft' ? DRAFT : ch === 'both' ? DONE_BOTH : DONE_OTHER);
    } catch {
      setNote(ERR);
    }
    setBusy(false);
  }
  return <Ask t={t} where="site" onChoose={choose} busy={busy} note={note} open={changed} />;
}

/** En el panel del menú. */
export function MenuPairAsk({ menu, businessId, slug, revert, t }: { menu: MenuContent; businessId: string; slug: string; revert: (cols: PairColors) => void; t: T }) {
  const [other, setOther] = useState<PairColors | null>(null);
  const base = useRef<PairColors | null>(null);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');
  const now = menuColors(menu.branding);
  useEffect(() => {
    if (!menu.branding.pair) return;
    let alive = true;
    loadPairedSite(businessId, slug).then((s) => alive && setOther(s ? siteColors(s.base) : null)).catch(() => {});
    return () => {
      alive = false;
    };
  }, [businessId, slug, !!menu.branding.pair]); // eslint-disable-line react-hooks/exhaustive-deps
  if (now && !base.current) base.current = now;
  const changed = !!other && !!now && !sameColors(now, base.current) && !sameColors(now, other);
  useEffect(() => {
    if (changed) setNote('');
  }, [changed]);
  if (!now || !other || (!changed && !note)) return null;
  async function choose(ch: Choice) {
    if (!now) return;
    if (ch === 'here') {
      base.current = now;
      setNote('');
      return;
    }
    setBusy(true);
    try {
      const r = await pushColorsToSite(businessId, slug, now);
      setOther(now);
      if (ch === 'other' && base.current) revert(base.current);
      else base.current = now;
      setNote(r === 'draft' ? DRAFT : ch === 'both' ? DONE_BOTH : DONE_OTHER);
    } catch {
      setNote(ERR);
    }
    setBusy(false);
  }
  return <Ask t={t} where="menu" onChoose={choose} busy={busy} note={note} open={changed} />;
}


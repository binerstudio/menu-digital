/** Pedido por WhatsApp de la estructura Delivery: botón "+", elección de opción, barra y hoja del pedido. */
import { useEffect, useState } from 'react';
import type { MenuContent, Product } from '@/domain/types';
import { formatPrice, useLocale } from '@/i18n';
import { Sheet, Toast } from '@/ui/Sheet';
import { IconBag, IconMinus, IconPlus, IconTrash, IconWhatsapp } from '@/ui/icons';
import { useLT } from '../text';
import { cartActions, orderHref, qtyOf, resolveLines, useCart } from './cart';

/** El pedido funciona solo si el negocio cargó su WhatsApp. */
export const cartEnabled = (menu: MenuContent) => !!menu.info.whatsapp.replace(/\D/g, '');

export function Stepper({ qty, onLess, onMore, size = 'md' }: { qty: number; onLess: () => void; onMore: () => void; size?: 'sm' | 'md' }) {
  const lt = useLT();
  return (
    <span className={`ex-step ex-step--${size}`}>
      <button type="button" onClick={onLess} aria-label={lt('less')}>{qty === 1 ? <IconTrash size={15} /> : <IconMinus size={16} />}</button>
      <b aria-live="polite">{qty}</b>
      <button type="button" onClick={onMore} aria-label={lt('more')}><IconPlus size={16} /></button>
    </span>
  );
}

/** "+" de cada producto: agrega directo o, si tiene opciones, abre la elección. */
export function AddButton({ product, businessId, onPick }: { product: Product; businessId: string; onPick: (p: Product) => void }) {
  const lt = useLT();
  const cart = useCart(businessId);
  const act = cartActions(businessId);
  if (product.soldOut) return null;
  const hasOpts = !!product.options?.length;
  const qty = qtyOf(cart, product.id);
  if (!hasOpts && qty > 0) {
    return <Stepper size="sm" qty={qty} onLess={() => act.setQty(product.id, undefined, qty - 1)} onMore={() => act.add(product.id)} />;
  }
  return (
    <button type="button" className={`ex-add${qty ? ' has-qty' : ''}`} aria-label={`${lt('add')}: ${product.name}`} onClick={(e) => { e.preventDefault(); e.stopPropagation(); hasOpts ? onPick(product) : act.add(product.id); }}>
      {qty ? <b>{qty}</b> : <IconPlus size={20} />}
    </button>
  );
}

/** Elección de opción y cantidad (hoja). */
export function OptionSheet({ product, businessId, onClose }: { product: Product | null; businessId: string; onClose: () => void }) {
  const { locale, t } = useLocale();
  const lt = useLT();
  const [opt, setOpt] = useState<string>('');
  const [qty, setQty] = useState(1);
  useEffect(() => {
    setOpt(product?.options?.[0]?.id ?? '');
    setQty(1);
  }, [product]);
  if (!product) return null;
  const unit = product.options?.find((o) => o.id === opt)?.priceAgorot ?? product.priceAgorot;
  return (
    <Sheet open={!!product} onClose={onClose} title={product.name} closeLabel={t('close')} className="ex-optsheet">
      <OptionPicker product={product} value={opt} onChange={setOpt} />
      <div className="ex-optsheet__foot">
        <Stepper qty={qty} onLess={() => setQty((q) => Math.max(1, q - 1))} onMore={() => setQty((q) => Math.min(99, q + 1))} />
        <button type="button" className="btn btn--primary ex-cta" onClick={() => { cartActions(businessId).add(product.id, opt || undefined, qty); onClose(); }}>
          <span>{lt('addToOrder')}</span>
          {unit > 0 && <b>{formatPrice(unit * qty, locale)}</b>}
        </button>
      </div>
    </Sheet>
  );
}

function OptionPicker({ product, value, onChange }: { product: Product; value: string; onChange: (id: string) => void }) {
  const { locale } = useLocale();
  const lt = useLT();
  return (
    <fieldset className="ex-opts">
      <legend>{lt('chooseOption')}</legend>
      {product.options!.map((o) => (
        <label key={o.id} className={`ex-opt${value === o.id ? ' is-on' : ''}`}>
          <input type="radio" name={`opt-${product.id}`} checked={value === o.id} onChange={() => onChange(o.id)} />
          <span className="ex-opt__dot" aria-hidden />
          <span className="ex-opt__label">{o.label}</span>
          <span className="ex-opt__price">{formatPrice(o.priceAgorot, locale)}</span>
        </label>
      ))}
    </fieldset>
  );
}

/** Bloque "Agregar al pedido" en la ficha del producto. */
export function AddToOrder({ product, businessId }: { product: Product; businessId: string }) {
  const { locale } = useLocale();
  const lt = useLT();
  const [opt, setOpt] = useState(product.options?.[0]?.id ?? '');
  const [qty, setQty] = useState(1);
  const [toast, setToast] = useState<string | null>(null);
  if (product.soldOut) return null;
  const unit = product.options?.find((o) => o.id === opt)?.priceAgorot ?? product.priceAgorot;
  return (
    <div className="ex-addblock">
      {!!product.options?.length && <OptionPicker product={product} value={opt} onChange={setOpt} />}
      <div className="ex-optsheet__foot">
        <Stepper qty={qty} onLess={() => setQty((q) => Math.max(1, q - 1))} onMore={() => setQty((q) => Math.min(99, q + 1))} />
        <button
          type="button"
          className="btn btn--primary ex-cta"
          onClick={() => {
            cartActions(businessId).add(product.id, opt || undefined, qty);
            setQty(1);
            setToast(lt('added'));
            window.setTimeout(() => setToast(null), 1600);
          }}
        >
          <span>{lt('addToOrder')}</span>
          {unit > 0 && <b>{formatPrice(unit * qty, locale)}</b>}
        </button>
      </div>
      <Toast text={toast} />
    </div>
  );
}

/** Barra flotante con el total y la hoja del pedido. */
export function CartDock({ menu, businessId }: { menu: MenuContent; businessId: string }) {
  const { locale } = useLocale();
  const lt = useLT();
  const cart = useCart(businessId);
  const [open, setOpen] = useState(false);
  const lines = resolveLines(cart, menu);
  const count = lines.reduce((n, l) => n + l.qty, 0);
  const total = lines.reduce((n, l) => n + l.unit * l.qty, 0);
  useEffect(() => {
    if (!count) setOpen(false);
  }, [count]);
  return (
    <>
      {count > 0 && (
        <div className="ex-dock">
          <button type="button" className="ex-dock__btn" onClick={() => setOpen(true)}>
            <span className="ex-dock__count" key={count}>{count}</span>
            <span className="ex-dock__label">{lt('viewOrder')}</span>
            {total > 0 && <b className="ex-dock__total">{formatPrice(total, locale)}</b>}
          </button>
        </div>
      )}
      <CartSheet open={open} onClose={() => setOpen(false)} menu={menu} businessId={businessId} />
    </>
  );
}

function CartSheet({ open, onClose, menu, businessId }: { open: boolean; onClose: () => void; menu: MenuContent; businessId: string }) {
  const { locale, t } = useLocale();
  const lt = useLT();
  const cart = useCart(businessId);
  const act = cartActions(businessId);
  const lines = resolveLines(cart, menu);
  const total = lines.reduce((n, l) => n + l.unit * l.qty, 0);
  const needsAddress = cart.mode === 'delivery' && !cart.address.trim();
  return (
    <Sheet open={open} onClose={onClose} title={lt('yourOrder')} closeLabel={t('close')} className="ex-cart">
      {!lines.length ? (
        <p className="ex-cart__empty"><IconBag size={22} />{lt('empty')}</p>
      ) : (
        <>
          <ul className="ex-cart__lines">
            {lines.map((l) => (
              <li key={l.productId + (l.optionId ?? '')}>
                <div className="ex-cart__name">
                  <b>{l.product.name}</b>
                  {l.label && <span>{l.label}</span>}
                </div>
                <Stepper size="sm" qty={l.qty} onLess={() => act.setQty(l.productId, l.optionId, l.qty - 1)} onMore={() => act.setQty(l.productId, l.optionId, l.qty + 1)} />
                <span className="ex-cart__price">{l.unit > 0 ? formatPrice(l.unit * l.qty, locale) : ''}</span>
              </li>
            ))}
          </ul>
          <div className="ex-seg" role="radiogroup">
            {(['pickup', 'delivery'] as const).map((m) => (
              <button key={m} type="button" role="radio" aria-checked={cart.mode === m} className={cart.mode === m ? 'is-on' : ''} onClick={() => act.set({ mode: m })}>
                {lt(m)}
              </button>
            ))}
          </div>
          <div className="ex-fields">
            <label className="ex-field"><span>{lt('name')}</span><input dir="auto" value={cart.name} maxLength={60} autoComplete="name" onChange={(e) => act.set({ name: e.target.value })} /></label>
            {cart.mode === 'delivery' && (
              <label className="ex-field"><span>{lt('address')}</span><input dir="auto" value={cart.address} maxLength={140} autoComplete="street-address" onChange={(e) => act.set({ address: e.target.value })} /></label>
            )}
            <label className="ex-field"><span>{lt('notes')}</span><textarea dir="auto" rows={2} value={cart.notes} maxLength={300} placeholder={lt('notesPh')} onChange={(e) => act.set({ notes: e.target.value })} /></label>
          </div>
          {total > 0 && <p className="ex-cart__total"><span>{lt('total')}</span><b>{formatPrice(total, locale)}</b></p>}
          <p className="ex-cart__note">{lt('confirmNote')}</p>
          <a
            className={`btn btn--primary ex-cta ex-send${needsAddress ? ' is-off' : ''}`}
            href={needsAddress ? undefined : orderHref(menu, lines, cart, locale)}
            target="_blank"
            rel="noopener noreferrer"
            aria-disabled={needsAddress}
            onClick={(e) => needsAddress && e.preventDefault()}
          >
            <IconWhatsapp size={19} />
            <span>{lt('send')}</span>
          </a>
          <button type="button" className="ex-clear" onClick={() => act.clear()}>{lt('clear')}</button>
        </>
      )}
    </Sheet>
  );
}

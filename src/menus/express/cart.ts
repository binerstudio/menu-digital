/**
 * Pedido del cliente (estructura Delivery): se guarda en el dispositivo durante 12 horas,
 * por negocio. Los nombres y precios se toman siempre del menú actual (ya traducido).
 */
import { useSyncExternalStore } from 'react';
import type { Locale, MenuContent, Product } from '@/domain/types';
import { formatPrice } from '@/i18n';
import { whatsappHref } from '@/lib/contact';
import { layoutText } from '../text';

export interface CartLine {
  productId: string;
  optionId?: string;
  qty: number;
}
export interface CartState {
  lines: CartLine[];
  mode: 'pickup' | 'delivery';
  name: string;
  address: string;
  notes: string;
  at: number;
}

const TTL = 12 * 3600 * 1000;
const empty = (): CartState => ({ lines: [], mode: 'pickup', name: '', address: '', notes: '', at: Date.now() });
const key = (id: string) => `menu.cart.${id}`;
const mem = new Map<string, CartState>();
const subs = new Set<() => void>();

function read(id: string): CartState {
  const hit = mem.get(id);
  if (hit) return hit;
  let st = empty();
  try {
    const raw = JSON.parse(localStorage.getItem(key(id)) ?? 'null') as CartState | null;
    if (raw && Date.now() - raw.at < TTL && Array.isArray(raw.lines)) st = { ...empty(), ...raw };
  } catch {
    /* sin almacenamiento: queda en memoria */
  }
  mem.set(id, st);
  return st;
}

function write(id: string, st: CartState) {
  const next = { ...st, at: Date.now() };
  mem.set(id, next);
  try {
    localStorage.setItem(key(id), JSON.stringify(next));
  } catch {
    /* nada */
  }
  subs.forEach((f) => f());
}

const same = (l: CartLine, productId: string, optionId?: string) => l.productId === productId && (l.optionId ?? '') === (optionId ?? '');

export function cartActions(id: string) {
  return {
    add(productId: string, optionId?: string, qty = 1) {
      const st = read(id);
      const found = st.lines.find((l) => same(l, productId, optionId));
      const lines = found ? st.lines.map((l) => (l === found ? { ...l, qty: Math.min(99, l.qty + qty) } : l)) : [...st.lines, { productId, optionId, qty }];
      write(id, { ...st, lines });
    },
    setQty(productId: string, optionId: string | undefined, qty: number) {
      const st = read(id);
      const lines = st.lines.map((l) => (same(l, productId, optionId) ? { ...l, qty: Math.max(0, Math.min(99, qty)) } : l)).filter((l) => l.qty > 0);
      write(id, { ...st, lines });
    },
    set(patch: Partial<Omit<CartState, 'lines' | 'at'>>) {
      write(id, { ...read(id), ...patch });
    },
    clear() {
      write(id, { ...read(id), lines: [], notes: '' });
    },
  };
}

export function useCart(id: string): CartState {
  return useSyncExternalStore(
    (f) => {
      subs.add(f);
      return () => void subs.delete(f);
    },
    () => read(id),
    () => read(id),
  );
}

export interface ResolvedLine extends CartLine {
  product: Product;
  label: string;
  unit: number;
}

/** Líneas con producto existente y disponible (lo que el dueño borró o agotó no se envía). */
export function resolveLines(st: CartState, menu: MenuContent): ResolvedLine[] {
  const out: ResolvedLine[] = [];
  for (const l of st.lines) {
    const product = menu.products.find((p) => p.id === l.productId);
    if (!product || product.soldOut) continue;
    const opt = l.optionId ? product.options?.find((o) => o.id === l.optionId) : undefined;
    if (l.optionId && !opt) continue;
    out.push({ ...l, product, label: opt?.label ?? '', unit: opt?.priceAgorot ?? product.priceAgorot });
  }
  return out;
}

export const qtyOf = (st: CartState, productId: string) => st.lines.filter((l) => l.productId === productId).reduce((n, l) => n + l.qty, 0);

/** Mensaje de WhatsApp en el idioma del visitante. */
export function orderMessage(lines: ResolvedLine[], st: CartState, locale: Locale) {
  const lt = (k: Parameters<typeof layoutText>[1]) => layoutText(locale, k);
  const total = lines.reduce((n, l) => n + l.unit * l.qty, 0);
  const out = [lt('msgHello'), ''];
  for (const l of lines) out.push(`${l.qty} × ${l.product.name}${l.label ? ` (${l.label})` : ''}${l.unit > 0 ? ` — ${formatPrice(l.unit * l.qty, locale)}` : ''}`);
  out.push('');
  if (total > 0) out.push(`${lt('total')}: ${formatPrice(total, locale)}`);
  out.push(`${lt('receive')}: ${lt(st.mode)}`);
  if (st.mode === 'delivery' && st.address.trim()) out.push(`${lt('addressShort')}: ${st.address.trim()}`);
  if (st.name.trim()) out.push(`${lt('nameShort')}: ${st.name.trim()}`);
  if (st.notes.trim()) out.push(`${lt('notes')}: ${st.notes.trim()}`);
  return out.join('\n');
}

export function orderHref(menu: MenuContent, lines: ResolvedLine[], st: CartState, locale: Locale) {
  return whatsappHref(menu.info.whatsapp, orderMessage(lines, st, locale));
}

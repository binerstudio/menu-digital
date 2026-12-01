/** Enlaces de contacto a partir de los datos que carga el dueño. */
const digits = (v: string) => v.replace(/[^\d]/g, '');

export function telHref(phone: string) {
  const d = phone.trim().startsWith('+') ? '+' + digits(phone) : digits(phone);
  return d ? `tel:${d}` : '';
}

/** wa.me requiere el número internacional sin "+" (ej. 972501234567). Acepta formato local israelí. */
export function whatsappHref(phone: string, text?: string) {
  let d = digits(phone);
  if (!d) return '';
  if (d.startsWith('0')) d = '972' + d.slice(1);
  return `https://wa.me/${d}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
}

export function instagramHref(handle: string) {
  const h = handle.trim().replace(/^@/, '').replace(/^https?:\/\/(www\.)?instagram\.com\//, '').replace(/\/$/, '');
  return h ? `https://instagram.com/${h}` : '';
}

export function mapsHref(mapsUrl: string, address: string) {
  if (mapsUrl.trim()) return mapsUrl.trim();
  return address.trim() ? `https://maps.google.com/?q=${encodeURIComponent(address)}` : '';
}

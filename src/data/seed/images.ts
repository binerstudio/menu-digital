/** Fotos de demostración servidas desde Unsplash (licencia libre). */
export function unsplash(id: string, w = 900) {
  return `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=72`;
}

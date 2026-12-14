/** Hojas de estilo que se descargan aparte (mapa "site-assets" que escribe scripts/build.mjs). */
export function assetUrl(name: string): string | null {
  try {
    return (JSON.parse(document.getElementById('site-assets')?.textContent || '{}') as Record<string, string>)[name] ?? null;
  } catch {
    return null;
  }
}

/** Agrega la hoja de estilos `name` una sola vez. */
export function ensureStylesheet(name: string): Promise<void> {
  const href = assetUrl(name);
  const id = `css-${name}`;
  if (!href || document.getElementById(id)) return Promise.resolve();
  return new Promise((resolve) => {
    const l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = href;
    l.id = id;
    l.onload = () => resolve();
    l.onerror = () => resolve();
    document.head.appendChild(l);
  });
}

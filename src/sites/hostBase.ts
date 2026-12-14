/**
 * Dominio propio de un cliente: la página se ve en la raíz ("minegocio.com/") y su menú en "/menu".
 * App.tsx avisa acá qué página corresponde al dominio actual; el resto del código arma las
 * direcciones con estas funciones (en la plataforma siguen siendo /w/<slug> y /m/<slug>).
 */
let hostSlug: string | null = null;

export function setHostSite(slug: string | null) {
  hostSlug = slug;
}

/** Base de las rutas de una página: "" en su dominio propio, "/w/<slug>" en la plataforma. */
export function siteBase(slug: string) {
  return hostSlug === slug ? '' : `/w/${slug}`;
}

/** Dirección del menú de un negocio: "/menu" en el dominio propio de su página, "/m/<slug>" en la plataforma. */
export function menuPath(slug: string) {
  return hostSlug === slug ? '/menu' : `/m/${slug}`;
}

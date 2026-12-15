/**
 * Genera supabase/actualizacion.sql: UN solo archivo con todo lo nuevo, para ejecutar una vez
 * (y se puede repetir sin romper nada).
 *  1. Borrar clientes desde el panel (función rs_delete_client, solo administradores).
 *  2. Dashboard: empleados y pagos de sueldos.
 *  3. Maestros: menús gemelos de Aurea, Pulso, Barro y Velvet; SOLE y Chispa combinados con su página;
 *     páginas nuevas Chispa (Pizzería) y Dulce (Pastelería) con su menú.
 * Solo toca los negocios maestros (biz_aurea, biz_pulso, biz_barro, biz_sole, biz_velvet, biz_chispa, biz_dulce).
 * Nunca toca clientes ni Café Luna, Ember o Botánica.
 * Uso: node scripts/gen-update-sql.mjs
 */
import { build } from 'esbuild';
import { readFile, writeFile, mkdtemp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dir = await mkdtemp(path.join(tmpdir(), 'update-sql-'));
const entry = path.join(dir, 'entry.ts');
await writeFile(entry, `
import { aurea } from '${root}/src/data/seed/aurea';
import { pulso } from '${root}/src/data/seed/pulso';
import { barro } from '${root}/src/data/seed/barro';
import { velvet } from '${root}/src/data/seed/velvet';
import { dulce } from '${root}/src/data/seed/dulce';
import { sole } from '${root}/src/data/seed/sole';
import { chispa } from '${root}/src/data/seed/chispa';
import { chispa as chispaSite } from '${root}/src/sites/data/chispa';
import { dulce as dulceSite } from '${root}/src/sites/data/dulce';
import { aurea as aureaSite } from '${root}/src/sites/data/aurea';
import { pulso as pulsoSite } from '${root}/src/sites/data/pulso';
import { barro as barroSite } from '${root}/src/sites/data/barro';
import { velvet as velvetSite } from '${root}/src/sites/data/velvet';
import { normalizeSite } from '${root}/src/sites/normalize';
export const newMenus = [aurea, pulso, barro, velvet, dulce];
export const pairOnly = [sole];
export const newSites = [chispaSite, dulceSite].map((r) => ({ ...r, content: normalizeSite(r.content) }));
export const catalogs = [aureaSite, pulsoSite, barroSite, velvetSite].map((r) => ({ businessId: r.businessId, catalog: r.content.catalog }));
`);
const out = path.join(dir, 'entry.mjs');
await build({ entryPoints: [entry], bundle: true, format: 'esm', platform: 'node', outfile: out, logLevel: 'error', alias: { '@': path.join(root, 'src') } });
const { newMenus, pairOnly, newSites, catalogs } = await import(pathToFileURL(out).href);

const q = (s) => `'${String(s).replace(/'/g, "''")}'`;
const arr = (a) => `array[${a.map(q).join(',')}]::text[]`;
const js = (o) => `$json$${JSON.stringify(o)}$json$::jsonb`;
const ids = [...new Set([...newMenus.map((m) => m.business.id), ...pairOnly.map((m) => m.business.id), ...newSites.map((s) => s.businessId), ...catalogs.map((c) => c.businessId)])];

let sql = `-- ════════════════════════════════════════════════════════════════
--  ACTUALIZACIÓN de RosenStudio (un solo archivo)
--  Pegar completo en: Supabase → SQL Editor → New query → Run
--  Se puede ejecutar más de una vez. Requiere: schema, sites, platform,
--  masters y dashboard (los que ya ejecutaste).
--
--  1. Borrar clientes desde el panel (solo administradores).
--  2. Business Dashboard: empleados y pagos de sueldos.
--  3. Memoria de traducciones: lo traducido queda guardado y el cambio
--     de idioma es instantáneo para todos los visitantes.
--  4. Maestros: cada página con su menú gemelo, y las páginas nuevas
--     Chispa (pizzería) y Dulce (pastelería).
--  Solo toca los maestros: ${ids.join(', ')}.
--  NO toca clientes ni los menús Café Luna, Ember y Botánica.
-- ════════════════════════════════════════════════════════════════

-- ─────────── 1. Borrar clientes ───────────
${(await readFile(path.join(root, 'supabase/parts/delete-client.sql'), 'utf8')).trim()}

-- ─────────── 2. Dashboard: empleados ───────────
${(await readFile(path.join(root, 'supabase/parts/dash-employees.sql'), 'utf8')).trim()}

-- ─────────── 3. Memoria de traducciones (cambio de idioma al instante) ───────────
${(await readFile(path.join(root, 'supabase/parts/i18n-cache.sql'), 'utf8')).trim()}

-- ─────────── 4. Maestros ───────────
-- Menús gemelos nuevos (si ya existen, se actualizan: son demostraciones).
`;
for (const { business: b, menu } of newMenus) {
  sql += `insert into public.menu_businesses (id, slug, domains, source_locale, default_locale, enabled_locales)
values (${q(b.id)}, ${q(b.slug)}, ${arr(b.domains)}, ${q(b.sourceLocale)}, ${q(b.defaultLocale)}, ${arr(b.enabledLocales)})
on conflict (id) do update set source_locale = excluded.source_locale, default_locale = excluded.default_locale, enabled_locales = excluded.enabled_locales;
insert into public.menu_versions (business_id, status, content) values (${q(b.id)}, 'published', ${js(menu)})
on conflict (business_id, status) do update set content = excluded.content, updated_at = now();
delete from public.menu_versions where business_id = ${q(b.id)} and status = 'draft';

`;
}
sql += `-- SOLE: el menú queda combinado con su página (mismos colores y letras).
`;
for (const { business: b, menu } of pairOnly) {
  const patch = { layout: menu.branding.layout, primaryColor: menu.branding.primaryColor, secondaryColor: menu.branding.secondaryColor, pair: menu.branding.pair };
  sql += `update public.menu_versions set content = jsonb_set(content, '{branding}', (content->'branding') || ${js(patch)}), updated_at = now()
where business_id = ${q(b.id)};
`;
}
sql += `
-- Páginas nuevas (si ya existen, se actualizan: son demostraciones).
`;
for (const s of newSites) {
  sql += `insert into public.menu_businesses (id, slug, source_locale) values (${q(s.businessId)}, ${q(s.slug)}, 'he') on conflict (id) do nothing;
insert into public.site_versions (business_id, status, content) values (${q(s.businessId)}, 'published', ${js(s.content)})
on conflict (business_id, status) do update set content = excluded.content, updated_at = now();
delete from public.site_versions where business_id = ${q(s.businessId)} and status = 'draft';

`;
}
sql += `-- Las páginas Aurea, Pulso, Barro y Velvet llevan a su menú gemelo (solo cambia el botón del catálogo).
`;
for (const c of catalogs) {
  sql += `update public.site_versions set content = jsonb_set(content, '{catalog}', ${js(c.catalog)}), updated_at = now() where business_id = ${q(c.businessId)};
`;
}
sql += `
-- Vos (y los administradores del panel) como dueños de los maestros, para editarlos desde su panel.
do $$
begin
  perform public.menu_add_owner('iairisrael7703@gmail.com', id) from unnest(${arr(ids)}) as id;
exception when others then
  raise notice 'No se pudo asignar el dueño: %', sqlerrm;
end $$;
do $$
begin
  if to_regclass('public.rs_admins') is not null then
    insert into public.menu_owners (business_id, user_id)
      select b.id, a.user_id from public.menu_businesses b cross join public.rs_admins a
      where b.id = any(${arr(ids)})
      on conflict do nothing;
  end if;
end $$;
`;
await writeFile(path.join(root, 'supabase/actualizacion.sql'), sql);
console.log('supabase/actualizacion.sql listo:', newMenus.length, 'menús nuevos,', pairOnly.length, 'combinados,', newSites.length, 'páginas nuevas');

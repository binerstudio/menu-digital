/**
 * Genera supabase/masters.sql: los maestros nuevos (menús SOLE y Chispa, páginas SOLE y Velvet).
 * Solo AGREGA negocios nuevos: si ya existen no los toca (no pisa cambios hechos en el panel).
 * Uso: node scripts/gen-masters-sql.mjs
 */
import { build } from 'esbuild';
import { writeFile, mkdtemp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dir = await mkdtemp(path.join(tmpdir(), 'masters-sql-'));
const entry = path.join(dir, 'entry.ts');
await writeFile(entry, `
import { sole as soleMenu } from '${root}/src/data/seed/sole';
import { chispa } from '${root}/src/data/seed/chispa';
import { sole as soleSite } from '${root}/src/sites/data/sole';
import { velvet } from '${root}/src/sites/data/velvet';
import { normalizeSite } from '${root}/src/sites/normalize';
export const menus = [soleMenu, chispa];
export const sites = [soleSite, velvet].map((r) => ({ ...r, content: normalizeSite(r.content) }));
`);
const out = path.join(dir, 'entry.mjs');
await build({ entryPoints: [entry], bundle: true, format: 'esm', platform: 'node', outfile: out, logLevel: 'error', alias: { '@': path.join(root, 'src') } });
const { menus, sites } = await import(pathToFileURL(out).href);

const q = (s) => `'${String(s).replace(/'/g, "''")}'`;
const arr = (a) => `array[${a.map(q).join(',')}]::text[]`;
const ids = [...new Set([...menus.map((m) => m.business.id), ...sites.map((s) => s.businessId)])];

let sql = `-- ════════════════════════════════════════════════════════════════
--  MAESTROS NUEVOS de RosenStudio
--  Menús: SOLE (estructura Tienda) y Chispa (estructura Delivery).
--  Páginas: SOLE (plantilla Vidriera) y Velvet (plantilla Turnos).
--  Pegar completo en: Supabase → SQL Editor → New query → Run
--  Solo AGREGA negocios nuevos. Si ya existen, NO los cambia.
--  No toca Café Luna, Ember, Botánica, Aurea, Pulso ni Barro.
--  Requiere haber ejecutado antes sites.sql (tabla de páginas).
-- ════════════════════════════════════════════════════════════════

`;
for (const { business: b, menu } of menus) {
  sql += `insert into public.menu_businesses (id, slug, domains, source_locale, default_locale, enabled_locales)\nvalues (${q(b.id)}, ${q(b.slug)}, ${arr(b.domains)}, ${q(b.sourceLocale)}, ${q(b.defaultLocale)}, ${arr(b.enabledLocales)})\non conflict (id) do nothing;\n`;
  sql += `insert into public.menu_versions (business_id, status, content)\nvalues (${q(b.id)}, 'published', $json$${JSON.stringify(menu)}$json$::jsonb)\non conflict (business_id, status) do nothing;\n\n`;
}
for (const s of sites) {
  sql += `insert into public.menu_businesses (id, slug, source_locale) values (${q(s.businessId)}, ${q(s.slug)}, 'he') on conflict (id) do nothing;\n`;
  sql += `insert into public.site_versions (business_id, status, content)\nvalues (${q(s.businessId)}, 'published', $json$${JSON.stringify(s.content)}$json$::jsonb)\non conflict (business_id, status) do nothing;\n\n`;
}
sql += `-- Vos como dueño de los maestros nuevos (para poder editarlos desde su panel).
do $$
begin
  perform public.menu_add_owner('iairisrael7703@gmail.com', id) from unnest(${arr(ids)}) as id;
exception when others then
  raise notice 'No se pudo asignar el dueño: %', sqlerrm;
end $$;

-- Si ya ejecutaste platform.sql: los administradores del panel también quedan como dueños.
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
await writeFile(path.join(root, 'supabase/masters.sql'), sql);
console.log('supabase/masters.sql listo:', menus.length, 'menús,', sites.length, 'páginas');

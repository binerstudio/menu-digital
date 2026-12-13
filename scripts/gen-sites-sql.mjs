/**
 * Genera supabase/sites.sql: la tabla de las páginas web (solo se AGREGA a la base existente,
 * no modifica nada de los menús) y la carga de las tres páginas de demostración.
 * Uso: node scripts/gen-sites-sql.mjs
 */
import { build } from 'esbuild';
import { writeFile, mkdtemp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dir = await mkdtemp(path.join(tmpdir(), 'sites-sql-'));
const entry = path.join(dir, 'entry.ts');
await writeFile(entry, `
import { aurea } from '${root}/src/sites/data/aurea';
import { pulso } from '${root}/src/sites/data/pulso';
import { barro } from '${root}/src/sites/data/barro';
import { normalizeSite } from '${root}/src/sites/normalize';
export const sites = [aurea, pulso, barro].map((r) => ({ ...r, content: normalizeSite(r.content) }));
`);
const out = path.join(dir, 'entry.mjs');
await build({ entryPoints: [entry], bundle: true, format: 'esm', platform: 'node', outfile: out, logLevel: 'error' });
const { sites } = await import(pathToFileURL(out).href);

const q = (s) => `'${String(s).replace(/'/g, "''")}'`;
const seed = sites
  .map((s) => `select public.site_create(${q(s.businessId)}, ${q(s.slug)}, ${q(s.content.template)}, $json$${JSON.stringify(s.content)}$json$::jsonb);`)
  .join('\n');

const sql = `-- ════════════════════════════════════════════════════════════════
--  PÁGINAS WEB (RosenStudio) — agregar a la base de los menús
--  Pegar completo en: Supabase → SQL Editor → New query → Run
--  Solo AGREGA una tabla y dos funciones: no cambia ninguna tabla,
--  regla ni función de los menús. Se puede ejecutar más de una vez.
-- ════════════════════════════════════════════════════════════════

-- Versiones de la página: una publicada y, opcionalmente, un borrador (igual que los menús).
-- El negocio y sus dueños son los mismos de menu_businesses / menu_owners.
create table if not exists public.site_versions (
  business_id text not null references public.menu_businesses(id) on delete cascade,
  status      text not null check (status in ('draft','published')),
  content     jsonb not null,
  updated_at  timestamptz not null default now(),
  primary key (business_id, status)
);
drop trigger if exists site_versions_touch on public.site_versions;
create trigger site_versions_touch before insert or update on public.site_versions
  for each row execute function public.menu_touch();

-- ── Seguridad (Row Level Security): mismas reglas que menu_versions ──
alter table public.site_versions enable row level security;

drop policy if exists "sitio: publicado es público" on public.site_versions;
create policy "sitio: publicado es público" on public.site_versions for select
  using (status = 'published' or public.menu_is_owner(business_id));

drop policy if exists "sitio: dueño crea borrador" on public.site_versions;
create policy "sitio: dueño crea borrador" on public.site_versions for insert
  with check (status = 'draft' and public.menu_is_owner(business_id));

drop policy if exists "sitio: dueño edita borrador" on public.site_versions;
create policy "sitio: dueño edita borrador" on public.site_versions for update
  using (status = 'draft' and public.menu_is_owner(business_id))
  with check (status = 'draft' and public.menu_is_owner(business_id));

drop policy if exists "sitio: dueño borra borrador" on public.site_versions;
create policy "sitio: dueño borra borrador" on public.site_versions for delete
  using (status = 'draft' and public.menu_is_owner(business_id));

grant select on public.site_versions to anon, authenticated;
grant insert, update, delete on public.site_versions to authenticated;

-- Publicar: copia el borrador a la versión pública (solo el dueño)
create or replace function public.site_publish(p_business_id text) returns timestamptz
language plpgsql security definer set search_path = public as $$
declare d jsonb;
begin
  if not public.menu_is_owner(p_business_id) then raise exception 'not_owner' using errcode = '42501'; end if;
  select content into d from public.site_versions where business_id = p_business_id and status = 'draft';
  if d is null then raise exception 'no_draft'; end if;
  insert into public.site_versions (business_id, status, content) values (p_business_id, 'published', d)
    on conflict (business_id, status) do update set content = excluded.content;
  delete from public.site_versions where business_id = p_business_id and status = 'draft';
  return now();
end $$;
revoke all on function public.site_publish(text) from public, anon;
grant execute on function public.site_publish(text) to authenticated;

-- ── Herramienta para RosenStudio (solo desde el SQL Editor) ──
-- Crear un negocio con su página web (si el negocio ya existe, por ejemplo porque tiene menú,
-- solo le agrega la página). Plantillas: 'cinematic', 'futurist', 'editorial'.
--   select site_create('biz_cliente', 'cliente', 'editorial');
create or replace function public.site_create(p_id text, p_slug text, p_template text, p_content jsonb default null)
returns void language plpgsql security definer set search_path = public as $$
begin
  if p_template not in ('cinematic','futurist','editorial') then raise exception 'plantilla inválida'; end if;
  insert into public.menu_businesses (id, slug) values (p_id, p_slug) on conflict (id) do nothing;
  insert into public.site_versions (business_id, status, content) values (p_id, 'published', coalesce(p_content, jsonb_build_object(
    'template', p_template,
    'brand', jsonb_build_object('name', p_slug, 'tagline', '', 'description', '', 'colors', jsonb_build_object('primary', '#B4532A', 'secondary', '#2F3B30', 'background', '#F1EBE1', 'text', '#1D1A16')),
    'contact', jsonb_build_object('phone', '', 'whatsapp', '', 'address', ''),
    'hours', '[null,null,null,null,null,null,null]'::jsonb,
    'catalog', jsonb_build_object('enabled', false, 'label', 'Ver catálogo'),
    'languages', jsonb_build_object('enabled', '["he","es","en","ru","fr","ar"]'::jsonb, 'primary', 'es'),
    'sections', jsonb_build_array(jsonb_build_object('id', 'inicio', 'type', 'hero', 'title', p_slug, 'subtitle', '', 'images', '[]'::jsonb))
  )))
  on conflict (business_id, status) do nothing;
end $$;
revoke all on function public.site_create(text, text, text, jsonb) from public, anon, authenticated;

-- ── Páginas de demostración ──
${seed}

-- ── Dar acceso a un dueño (después de que registró su correo o entró con Google) ──
--   select menu_add_owner('tu@correo.com', 'biz_aurea');
--   select menu_add_owner('tu@correo.com', 'biz_pulso');
--   select menu_add_owner('tu@correo.com', 'biz_barro');
`;
await writeFile(path.join(root, 'supabase/sites.sql'), sql);
console.log('supabase/sites.sql', (sql.length / 1024).toFixed(1), 'KB');

-- ════════════════════════════════════════════════════════════════
--  MENÚ DIGITAL — Esquema de base de datos para Supabase
--  Pegar completo en: Supabase → SQL Editor → New query → Run
--  Se puede ejecutar más de una vez sin romper nada.
-- ════════════════════════════════════════════════════════════════

-- Negocios
create table if not exists public.menu_businesses (
  id              text primary key,
  slug            text not null unique check (slug ~ '^[a-z0-9-]+$'),
  domains         text[] not null default '{}',
  source_locale   text not null default 'he' check (source_locale in ('he','en','ru','es','fr','ar')),
  default_locale  text not null default 'he' check (default_locale in ('he','en','ru','es','fr','ar')),
  enabled_locales text[] not null default '{he,en,ru,es,fr,ar}',
  created_at      timestamptz not null default now()
);
create index if not exists menu_businesses_domains_idx on public.menu_businesses using gin (domains);

-- Quién puede editar cada negocio (lo asigna el vendedor)
create table if not exists public.menu_owners (
  business_id text not null references public.menu_businesses(id) on delete cascade,
  user_id     uuid not null references auth.users(id) on delete cascade,
  primary key (business_id, user_id)
);

-- Versiones del menú: una publicada y, opcionalmente, un borrador
create table if not exists public.menu_versions (
  business_id text not null references public.menu_businesses(id) on delete cascade,
  status      text not null check (status in ('draft','published')),
  content     jsonb not null,
  updated_at  timestamptz not null default now(),
  primary key (business_id, status)
);

create or replace function public.menu_touch() returns trigger language plpgsql as $$
begin new.updated_at := now(); return new; end $$;
drop trigger if exists menu_versions_touch on public.menu_versions;
create trigger menu_versions_touch before insert or update on public.menu_versions
  for each row execute function public.menu_touch();

-- ¿El usuario actual es dueño del negocio?
create or replace function public.menu_is_owner(b text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.menu_owners where business_id = b and user_id = auth.uid());
$$;

-- ── Seguridad (Row Level Security) ──────────────────────────────
alter table public.menu_businesses enable row level security;
alter table public.menu_owners     enable row level security;
alter table public.menu_versions   enable row level security;

drop policy if exists "negocios: lectura pública" on public.menu_businesses;
create policy "negocios: lectura pública" on public.menu_businesses for select using (true);

drop policy if exists "dueños: ver los propios" on public.menu_owners;
create policy "dueños: ver los propios" on public.menu_owners for select using (user_id = auth.uid());

drop policy if exists "versiones: publicado es público" on public.menu_versions;
create policy "versiones: publicado es público" on public.menu_versions for select
  using (status = 'published' or public.menu_is_owner(business_id));

drop policy if exists "versiones: dueño crea borrador" on public.menu_versions;
create policy "versiones: dueño crea borrador" on public.menu_versions for insert
  with check (status = 'draft' and public.menu_is_owner(business_id));

drop policy if exists "versiones: dueño edita borrador" on public.menu_versions;
create policy "versiones: dueño edita borrador" on public.menu_versions for update
  using (status = 'draft' and public.menu_is_owner(business_id))
  with check (status = 'draft' and public.menu_is_owner(business_id));

drop policy if exists "versiones: dueño borra borrador" on public.menu_versions;
create policy "versiones: dueño borra borrador" on public.menu_versions for delete
  using (status = 'draft' and public.menu_is_owner(business_id));

grant select on public.menu_businesses, public.menu_versions to anon, authenticated;
grant select on public.menu_owners to authenticated;
grant insert, update, delete on public.menu_versions to authenticated;

-- Publicar: copia el borrador a la versión pública (solo el dueño)
create or replace function public.menu_publish(p_business_id text) returns timestamptz
language plpgsql security definer set search_path = public as $$
declare d jsonb;
begin
  if not public.menu_is_owner(p_business_id) then raise exception 'not_owner' using errcode = '42501'; end if;
  select content into d from public.menu_versions where business_id = p_business_id and status = 'draft';
  if d is null then raise exception 'no_draft'; end if;
  insert into public.menu_versions (business_id, status, content) values (p_business_id, 'published', d)
    on conflict (business_id, status) do update set content = excluded.content;
  delete from public.menu_versions where business_id = p_business_id and status = 'draft';
  return now();
end $$;
revoke all on function public.menu_publish(text) from public, anon;
grant execute on function public.menu_publish(text) to authenticated;

-- ── Fotos (Storage) ─────────────────────────────────────────────
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('menu-images', 'menu-images', true, 8388608, array['image/jpeg','image/png','image/webp','image/avif','image/heic','image/heif'])
on conflict (id) do update set public = true;

drop policy if exists "fotos: lectura pública" on storage.objects;
create policy "fotos: lectura pública" on storage.objects for select using (bucket_id = 'menu-images');

drop policy if exists "fotos: dueño sube" on storage.objects;
create policy "fotos: dueño sube" on storage.objects for insert to authenticated
  with check (bucket_id = 'menu-images' and public.menu_is_owner((storage.foldername(name))[1]));

drop policy if exists "fotos: dueño reemplaza" on storage.objects;
create policy "fotos: dueño reemplaza" on storage.objects for update to authenticated
  using (bucket_id = 'menu-images' and public.menu_is_owner((storage.foldername(name))[1]));

drop policy if exists "fotos: dueño borra" on storage.objects;
create policy "fotos: dueño borra" on storage.objects for delete to authenticated
  using (bucket_id = 'menu-images' and public.menu_is_owner((storage.foldername(name))[1]));

-- ── Herramientas para el vendedor (ejecutar desde el SQL Editor) ──
-- Crear negocio:   select menu_create_business('biz_pizzeria', 'pizzeria-roma', 'he');
create or replace function public.menu_create_business(p_id text, p_slug text, p_source text default 'he')
returns void language plpgsql security definer set search_path = public as $$
begin
  insert into public.menu_businesses (id, slug, source_locale, default_locale) values (p_id, p_slug, p_source, p_source);
  insert into public.menu_versions (business_id, status, content) values (p_id, 'published', jsonb_build_object(
    'branding', jsonb_build_object('name', p_slug, 'logo', null, 'cover', null, 'paletteId', 'lino',
      'primaryColor', '#A4532B', 'secondaryColor', '#4F5D3A', 'mode', 'light', 'typeStyle', 'editorial'),
    'info', jsonb_build_object('tagline','', 'announcement','', 'address','', 'mapsUrl','', 'phone','', 'whatsapp','', 'instagram','',
      'hours', '[null,null,null,null,null,null,null]'::jsonb),
    'categories', '[]'::jsonb, 'products', '[]'::jsonb));
end $$;

-- Dar acceso a un dueño (después de que registró su correo en /admin/register):
--   select menu_add_owner('cliente@correo.com', 'biz_pizzeria');
create or replace function public.menu_add_owner(p_email text, p_business_id text)
returns void language plpgsql security definer set search_path = public as $$
declare uid uuid;
begin
  select id into uid from auth.users where lower(email) = lower(p_email);
  if uid is null then raise exception 'Ese correo todavía no se registró'; end if;
  insert into public.menu_owners (business_id, user_id) values (p_business_id, uid) on conflict do nothing;
end $$;

-- Dominio propio:  update menu_businesses set domains = array_append(domains, 'menu.cliente.co.il') where id = 'biz_pizzeria';

revoke all on function public.menu_create_business(text, text, text) from public, anon, authenticated;
revoke all on function public.menu_add_owner(text, text) from public, anon, authenticated;

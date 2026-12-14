-- ════════════════════════════════════════════════════════════════
--  PLATAFORMA ROSENSTUDIO — panel central, clientes, invitaciones,
--  nombres de usuario, pagos e historial.
--  Pegar completo en: Supabase → SQL Editor → New query → Run
--  (después de schema.sql y sites.sql, que ya están ejecutados).
--
--  Solo AGREGA tablas y funciones nuevas (todas empiezan con rs_).
--  No cambia ninguna tabla, regla ni función de los menús ni de las páginas.
--  Se puede ejecutar más de una vez.
-- ════════════════════════════════════════════════════════════════

-- ── 1. Administradores de RosenStudio ──
create table if not exists public.rs_admins (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.rs_admins enable row level security;
drop policy if exists "rs_admins: ver el propio" on public.rs_admins;
create policy "rs_admins: ver el propio" on public.rs_admins for select using (user_id = auth.uid());
grant select on public.rs_admins to authenticated;

create or replace function public.rs_is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.rs_admins where user_id = auth.uid());
$$;
grant execute on function public.rs_is_admin() to anon, authenticated;

-- ── 2. Clientes (la ficha de cada negocio) ──
create table if not exists public.rs_clients (
  business_id text primary key references public.menu_businesses(id) on delete cascade,
  name        text not null,
  owner_name  text not null default '',
  owner_phone text not null default '',
  owner_email text not null default '',
  site_master text,
  menu_master text,
  plan        text not null default 'completo',
  price_ils   integer not null default 480,
  start_date  date not null default current_date,
  status      text not null default 'setup' check (status in ('setup','active','suspended','cancelled')),
  domain      text not null default '',
  nfc         jsonb not null default '{}'::jsonb,
  notes       text not null default '',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
drop trigger if exists rs_clients_touch on public.rs_clients;
create trigger rs_clients_touch before insert or update on public.rs_clients
  for each row execute function public.menu_touch();

-- ── 3. Pagos (un registro por mes pagado) ──
create table if not exists public.rs_payments (
  business_id text not null references public.rs_clients(business_id) on delete cascade,
  month       date not null,
  amount_ils  integer not null default 480,
  paid_at     timestamptz not null default now(),
  note        text not null default '',
  primary key (business_id, month)
);

-- ── 4. Historial ──
create table if not exists public.rs_events (
  id          bigint generated always as identity primary key,
  business_id text references public.menu_businesses(id) on delete cascade,
  kind        text not null,
  detail      text not null default '',
  actor       uuid default auth.uid(),
  created_at  timestamptz not null default now()
);
create index if not exists rs_events_business_idx on public.rs_events (business_id, created_at desc);

-- ── 5. Invitaciones (enlace que se manda por WhatsApp o correo) ──
create table if not exists public.rs_invitations (
  token       text primary key default replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''),
  business_id text not null references public.menu_businesses(id) on delete cascade,
  role        text not null default 'owner' check (role in ('owner','editor')),
  email       text not null default '',
  created_by  uuid default auth.uid(),
  created_at  timestamptz not null default now(),
  expires_at  timestamptz not null default now() + interval '30 days',
  used_at     timestamptz,
  used_by     uuid
);

-- ── 6. Nombres de usuario (para entrar sin escribir el correo) ──
create table if not exists public.rs_usernames (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  username   text not null unique check (username ~ '^[a-z0-9._-]{3,30}$'),
  created_at timestamptz not null default now()
);

-- ── Seguridad: solo el administrador ve y cambia estas tablas ──
alter table public.rs_clients     enable row level security;
alter table public.rs_payments    enable row level security;
alter table public.rs_events      enable row level security;
alter table public.rs_invitations enable row level security;
alter table public.rs_usernames   enable row level security;

drop policy if exists "rs_clients: admin" on public.rs_clients;
create policy "rs_clients: admin" on public.rs_clients for all using (public.rs_is_admin()) with check (public.rs_is_admin());
drop policy if exists "rs_payments: admin" on public.rs_payments;
create policy "rs_payments: admin" on public.rs_payments for all using (public.rs_is_admin()) with check (public.rs_is_admin());
drop policy if exists "rs_events: admin" on public.rs_events;
create policy "rs_events: admin" on public.rs_events for all using (public.rs_is_admin()) with check (public.rs_is_admin());
drop policy if exists "rs_invitations: admin" on public.rs_invitations;
create policy "rs_invitations: admin" on public.rs_invitations for all using (public.rs_is_admin()) with check (public.rs_is_admin());
drop policy if exists "rs_usernames: propio o admin" on public.rs_usernames;
create policy "rs_usernames: propio o admin" on public.rs_usernames for select using (user_id = auth.uid() or public.rs_is_admin());

grant select, insert, update, delete on public.rs_clients, public.rs_payments, public.rs_events, public.rs_invitations to authenticated;
grant select on public.rs_usernames to authenticated;

-- ── 7. Estado público: la página de un cliente suspendido muestra "en mantenimiento" ──
create or replace function public.rs_public_status(p_business_id text) returns text
language sql stable security definer set search_path = public as $$
  select coalesce((select status from public.rs_clients where business_id = p_business_id), 'active');
$$;
grant execute on function public.rs_public_status(text) to anon, authenticated;

-- ── 8. Crear un cliente a partir de los maestros (solo el administrador) ──
-- El panel manda la copia del contenido del maestro ya con el nombre del negocio.
-- El administrador queda como co-dueño para poder abrir y personalizar su panel.
create or replace function public.rs_create_client(
  p_id text, p_slug text, p_name text,
  p_owner_name text, p_owner_phone text, p_owner_email text,
  p_site_master text, p_site_content jsonb,
  p_menu_master text, p_menu_content jsonb,
  p_price_ils integer, p_start date, p_notes text
) returns text language plpgsql security definer set search_path = public as $$
begin
  if not public.rs_is_admin() then raise exception 'not_admin' using errcode = '42501'; end if;
  if p_slug !~ '^[a-z0-9-]{2,40}$' then raise exception 'bad_slug'; end if;
  if exists (select 1 from public.menu_businesses where slug = p_slug or id = p_id) then raise exception 'slug_taken'; end if;
  insert into public.menu_businesses (id, slug) values (p_id, p_slug);
  insert into public.menu_owners (business_id, user_id) values (p_id, auth.uid()) on conflict do nothing;
  if p_site_content is not null then
    insert into public.site_versions (business_id, status, content) values (p_id, 'published', p_site_content);
  end if;
  if p_menu_content is not null then
    insert into public.menu_versions (business_id, status, content) values (p_id, 'published', p_menu_content);
  end if;
  insert into public.rs_clients (business_id, name, owner_name, owner_phone, owner_email, site_master, menu_master, price_ils, start_date, notes)
  values (p_id, p_name, coalesce(p_owner_name, ''), coalesce(p_owner_phone, ''), coalesce(p_owner_email, ''),
          p_site_master, p_menu_master, coalesce(p_price_ils, 480), coalesce(p_start, current_date), coalesce(p_notes, ''));
  insert into public.rs_events (business_id, kind, detail) values (p_id, 'created', p_name);
  return p_id;
end $$;
revoke all on function public.rs_create_client(text,text,text,text,text,text,text,jsonb,text,jsonb,integer,date,text) from public, anon;
grant execute on function public.rs_create_client(text,text,text,text,text,text,text,jsonb,text,jsonb,integer,date,text) to authenticated;

-- Agregar más tarde una página o un menú a un cliente que ya existe
create or replace function public.rs_add_service(p_business_id text, p_kind text, p_master text, p_content jsonb) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.rs_is_admin() then raise exception 'not_admin' using errcode = '42501'; end if;
  if p_kind = 'site' then
    insert into public.site_versions (business_id, status, content) values (p_business_id, 'published', p_content)
      on conflict (business_id, status) do nothing;
    update public.rs_clients set site_master = p_master where business_id = p_business_id;
  elsif p_kind = 'menu' then
    insert into public.menu_versions (business_id, status, content) values (p_business_id, 'published', p_content)
      on conflict (business_id, status) do nothing;
    update public.rs_clients set menu_master = p_master where business_id = p_business_id;
  else
    raise exception 'bad_kind';
  end if;
  insert into public.rs_events (business_id, kind, detail) values (p_business_id, 'service', p_kind || ':' || p_master);
end $$;
revoke all on function public.rs_add_service(text,text,text,jsonb) from public, anon;
grant execute on function public.rs_add_service(text,text,text,jsonb) to authenticated;

-- Dominio propio: se guarda con y sin "www."
create or replace function public.rs_set_domain(p_business_id text, p_domain text) returns void
language plpgsql security definer set search_path = public as $$
declare d text := lower(regexp_replace(trim(coalesce(p_domain, '')), '^(https?://)?(www\.)?', ''));
begin
  if not public.rs_is_admin() then raise exception 'not_admin' using errcode = '42501'; end if;
  d := regexp_replace(d, '/.*$', '');
  if d <> '' and d !~ '^[a-z0-9.-]+\.[a-z]{2,}$' then raise exception 'bad_domain'; end if;
  if d <> '' and exists (select 1 from public.menu_businesses where id <> p_business_id and d = any(domains)) then raise exception 'domain_taken'; end if;
  update public.menu_businesses set domains = case when d = '' then '{}'::text[] else array[d, 'www.' || d] end where id = p_business_id;
  update public.rs_clients set domain = d where business_id = p_business_id;
  insert into public.rs_events (business_id, kind, detail) values (p_business_id, 'domain', coalesce(nullif(d, ''), '—'));
end $$;
revoke all on function public.rs_set_domain(text,text) from public, anon;
grant execute on function public.rs_set_domain(text,text) to authenticated;

-- Estado: en preparación, activo, suspendido (muestra "en mantenimiento"), dado de baja
create or replace function public.rs_set_status(p_business_id text, p_status text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.rs_is_admin() then raise exception 'not_admin' using errcode = '42501'; end if;
  update public.rs_clients set status = p_status where business_id = p_business_id;
  insert into public.rs_events (business_id, kind, detail) values (p_business_id, 'status', p_status);
end $$;
revoke all on function public.rs_set_status(text,text) from public, anon;
grant execute on function public.rs_set_status(text,text) to authenticated;

-- Invitación nueva (el enlace se arma en el panel: /i/<token>)
create or replace function public.rs_create_invitation(p_business_id text, p_role text, p_email text) returns text
language plpgsql security definer set search_path = public as $$
declare t text;
begin
  if not public.rs_is_admin() then raise exception 'not_admin' using errcode = '42501'; end if;
  insert into public.rs_invitations (business_id, role, email) values (p_business_id, coalesce(p_role, 'owner'), coalesce(p_email, ''))
    returning token into t;
  insert into public.rs_events (business_id, kind, detail) values (p_business_id, 'invite', coalesce(p_role, 'owner'));
  return t;
end $$;
revoke all on function public.rs_create_invitation(text,text,text) from public, anon;
grant execute on function public.rs_create_invitation(text,text,text) to authenticated;

-- Marcar o desmarcar el pago de un mes
create or replace function public.rs_set_payment(p_business_id text, p_month date, p_paid boolean, p_amount integer) returns void
language plpgsql security definer set search_path = public as $$
declare m date := date_trunc('month', p_month)::date;
begin
  if not public.rs_is_admin() then raise exception 'not_admin' using errcode = '42501'; end if;
  if p_paid then
    insert into public.rs_payments (business_id, month, amount_ils) values (p_business_id, m, coalesce(p_amount, 480))
      on conflict (business_id, month) do update set amount_ils = excluded.amount_ils, paid_at = now();
    insert into public.rs_events (business_id, kind, detail) values (p_business_id, 'paid', to_char(m, 'YYYY-MM'));
  else
    delete from public.rs_payments where business_id = p_business_id and month = m;
    insert into public.rs_events (business_id, kind, detail) values (p_business_id, 'unpaid', to_char(m, 'YYYY-MM'));
  end if;
end $$;
revoke all on function public.rs_set_payment(text,date,boolean,integer) from public, anon;
grant execute on function public.rs_set_payment(text,date,boolean,integer) to authenticated;

-- Quiénes tienen acceso a un negocio (para la ficha del cliente)
create or replace function public.rs_business_users(p_business_id text)
returns table (user_id uuid, email text, username text, last_sign_in_at timestamptz)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.rs_is_admin() then raise exception 'not_admin' using errcode = '42501'; end if;
  return query
    select o.user_id, u.email::text, n.username, u.last_sign_in_at
    from public.menu_owners o
    join auth.users u on u.id = o.user_id
    left join public.rs_usernames n on n.user_id = o.user_id
    where o.business_id = p_business_id
      and not exists (select 1 from public.rs_admins a where a.user_id = o.user_id)
    order by u.created_at;
end $$;
revoke all on function public.rs_business_users(text) from public, anon;
grant execute on function public.rs_business_users(text) to authenticated;

-- Quitar el acceso de una persona a un negocio
create or replace function public.rs_remove_access(p_business_id text, p_user_id uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.rs_is_admin() then raise exception 'not_admin' using errcode = '42501'; end if;
  delete from public.menu_owners where business_id = p_business_id and user_id = p_user_id;
  insert into public.rs_events (business_id, kind, detail) values (p_business_id, 'access_removed', p_user_id::text);
end $$;
revoke all on function public.rs_remove_access(text,uuid) from public, anon;
grant execute on function public.rs_remove_access(text,uuid) to authenticated;

-- ── 9. Vos como administrador ──
-- Si tu correo de acceso es otro, cambialo acá antes de ejecutar.
insert into public.rs_admins (user_id)
  select id from auth.users where lower(email) = lower('iairisrael7703@gmail.com')
  on conflict do nothing;

-- El administrador puede abrir y editar las demostraciones (maestros)
insert into public.menu_owners (business_id, user_id)
  select b.id, a.user_id from public.menu_businesses b cross join public.rs_admins a
  where b.id in ('biz_luna','biz_ember','biz_botanica','biz_aurea','biz_pulso','biz_barro',
                 'biz_sole','biz_chispa','biz_velvet')
  on conflict do nothing;

-- ── Borrar un cliente del panel (solo administradores, solo negocios de rs_clients) ──
-- En cascada se borran su página, su menú, accesos, datos del panel, pagos, historial e invitaciones.
-- Las fotos las borra el panel antes de llamar a esta función.
create or replace function public.rs_delete_client(p_business_id text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.rs_is_admin() then raise exception 'not_admin'; end if;
  if not exists (select 1 from public.rs_clients where business_id = p_business_id) then raise exception 'not_found'; end if;
  delete from public.menu_businesses where id = p_business_id;
end $$;
revoke all on function public.rs_delete_client(text) from public, anon;
grant execute on function public.rs_delete_client(text) to authenticated;

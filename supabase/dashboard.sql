-- ════════════════════════════════════════════════════════════════
--  BUSINESS DASHBOARD (RosenStudio) — "calculadora con memoria"
--  Pegar completo en: Supabase → SQL Editor → New query → Run
--  Solo AGREGA tablas nuevas (empiezan con dash_). No toca menús,
--  páginas ni el panel. Se puede ejecutar más de una vez.
--  Requiere platform.sql (nombres de usuario) para el alta con usuario.
-- ════════════════════════════════════════════════════════════════

-- Configuración de cada cuenta
create table if not exists public.dash_settings (
  user_id       uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  business_name text check (char_length(business_name) <= 60),
  currency      text not null default '₪' check (currency in ('₪','$','€')),
  updated_at    timestamptz not null default now()
);

-- Categorías de ingresos y gastos (fijas, editables y agregables)
create table if not exists public.dash_categories (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  kind       text not null check (kind in ('income','expense')),
  name       text not null check (char_length(name) between 1 and 60),
  sort       int not null default 0,
  archived   boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists dash_categories_user_idx on public.dash_categories (user_id);

-- Movimientos: ingresos, gastos y cantidad de clientes de un día
create table if not exists public.dash_entries (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users(id) on delete cascade,
  kind        text not null check (kind in ('income','expense','customers')),
  category_id uuid references public.dash_categories(id) on delete set null,
  amount      numeric(14,2) not null check (amount >= 0 and amount < 1000000000),
  day         date not null,
  note        text check (char_length(note) <= 200),
  created_at  timestamptz not null default now()
);
create index if not exists dash_entries_user_day_idx on public.dash_entries (user_id, day);

-- Movimientos que se repiten cada mes (alquiler, sueldos, abonos…)
create table if not exists public.dash_recurring (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null default auth.uid() references auth.users(id) on delete cascade,
  kind         text not null check (kind in ('income','expense')),
  category_id  uuid references public.dash_categories(id) on delete set null,
  amount       numeric(14,2) not null check (amount >= 0 and amount < 1000000000),
  day_of_month int not null check (day_of_month between 1 and 31),
  start_month  date not null,
  end_month    date,
  note         text check (char_length(note) <= 200),
  created_at   timestamptz not null default now()
);
create index if not exists dash_recurring_user_idx on public.dash_recurring (user_id);

-- ── Seguridad: cada cuenta ve y cambia SOLO sus propios datos ──
alter table public.dash_settings   enable row level security;
alter table public.dash_categories enable row level security;
alter table public.dash_entries    enable row level security;
alter table public.dash_recurring  enable row level security;

drop policy if exists "dash: solo lo propio" on public.dash_settings;
create policy "dash: solo lo propio" on public.dash_settings for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists "dash: solo lo propio" on public.dash_categories;
create policy "dash: solo lo propio" on public.dash_categories for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists "dash: solo lo propio" on public.dash_entries;
create policy "dash: solo lo propio" on public.dash_entries for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists "dash: solo lo propio" on public.dash_recurring;
create policy "dash: solo lo propio" on public.dash_recurring for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Sin acceso para visitantes sin sesión
revoke all on public.dash_settings, public.dash_categories, public.dash_entries, public.dash_recurring from anon;
grant select, insert, update, delete on public.dash_settings, public.dash_categories, public.dash_entries, public.dash_recurring to authenticated;

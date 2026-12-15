-- ── Business Dashboard: empleados y pagos de sueldos ──
-- Cada cuenta ve y cambia SOLO sus empleados. Los pagos se guardan como gasto
-- (dash_entries) con el empleado vinculado y las horas, si fue por hora.
create table if not exists public.dash_employees (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name       text not null check (char_length(name) between 1 and 60),
  role       text check (char_length(role) <= 60),
  pay_type   text not null default 'monthly' check (pay_type in ('monthly','hourly')),
  rate       numeric(12,2) not null default 0 check (rate >= 0 and rate < 10000000),
  active     boolean not null default true,
  created_at timestamptz not null default now()
);
create index if not exists dash_employees_user_idx on public.dash_employees (user_id);
alter table public.dash_employees enable row level security;
drop policy if exists "dash: solo lo propio" on public.dash_employees;
create policy "dash: solo lo propio" on public.dash_employees for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
revoke all on public.dash_employees from anon;
grant select, insert, update, delete on public.dash_employees to authenticated;

alter table public.dash_entries add column if not exists employee_id uuid references public.dash_employees(id) on delete set null;
alter table public.dash_entries add column if not exists hours numeric(7,2) check (hours >= 0 and hours < 10000);
create index if not exists dash_entries_employee_idx on public.dash_entries (employee_id) where employee_id is not null;

-- Un pago solo puede apuntar a un empleado (y a una categoría) de la misma cuenta.
drop policy if exists "dash: solo lo propio" on public.dash_entries;
create policy "dash: solo lo propio" on public.dash_entries for all to authenticated
  using (user_id = auth.uid())
  with check (
    user_id = auth.uid()
    and (employee_id is null or exists (select 1 from public.dash_employees e where e.id = employee_id and e.user_id = auth.uid()))
    and (category_id is null or exists (select 1 from public.dash_categories c where c.id = category_id and c.user_id = auth.uid()))
  );

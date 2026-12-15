-- ── Memoria de traducciones ──
-- Lo que la IA ya tradujo para los visitantes queda guardado acá: el siguiente visitante
-- lo recibe al instante (sin volver a esperar a la IA), desde cualquier lugar.
-- Solo guarda traducciones de textos PUBLICADOS; la escribe únicamente el servidor (clave secreta).
create table if not exists public.i18n_cache (
  business_id text not null references public.menu_businesses(id) on delete cascade,
  kind        text not null check (kind in ('menu','site')),
  locale      text not null check (locale in ('he','es','en','ru','fr','ar')),
  field_id    text not null check (char_length(field_id) <= 200),
  src         text not null check (char_length(src) <= 5000),
  text        text not null check (char_length(text) <= 8000),
  from_locale text not null check (from_locale in ('he','es','en','ru','fr','ar')),
  updated_at  timestamptz not null default now(),
  primary key (business_id, kind, locale, field_id)
);
alter table public.i18n_cache enable row level security;
drop policy if exists "i18n: lectura pública" on public.i18n_cache;
create policy "i18n: lectura pública" on public.i18n_cache for select to anon, authenticated using (true);
revoke insert, update, delete on public.i18n_cache from anon, authenticated;
grant select on public.i18n_cache to anon, authenticated;

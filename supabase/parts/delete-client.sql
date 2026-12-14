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

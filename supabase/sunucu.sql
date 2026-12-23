-- Yönetici panelindeki "Sunucu durumu" sayfası: kaplanan alan, tablolar, sürüm ve son günlerin kayıt sayıları.
-- yonetim.sql'den SONRA SQL Editor'de bir kez çalıştır. Tekrar çalıştırmak güvenlidir; hiçbir kaydı değiştirmez.
create or replace function public.emir_sunucu(i text default 'al', v jsonb default '{}'::jsonb) returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare s bigint := extract(epoch from now())::bigint; g int[] := array[1, 7, 30];
begin
  if not public.emir_yonetici_mi() then raise exception 'Yetkin yok.' using errcode = 'PT403'; end if;
  return jsonb_build_object(
    'vt', (select sum(pg_catalog.pg_database_size(d.oid)) from pg_catalog.pg_database d where d.datallowconn),
    'tablo', (select jsonb_agg(to_jsonb(z)) from (select n.nspname || '.' || c.relname as ad, pg_catalog.pg_total_relation_size(c.oid) as b from pg_catalog.pg_class c join pg_catalog.pg_namespace n on n.oid = c.relnamespace
      where c.relkind = 'r' and n.nspname in ('public', 'auth', 'storage') order by 2 desc limit 10) z),
    'dosya', (select jsonb_build_object('n', count(*), 'b', coalesce(sum((o.metadata->>'size')::bigint), 0)) from storage.objects o),
    'surum', current_setting('server_version'), 'baslama', extract(epoch from pg_catalog.pg_postmaster_start_time())::bigint,
    'bagli', (select count(*) from pg_catalog.pg_stat_activity), 'enbagli', current_setting('max_connections')::int,
    'isabet', (select round(100.0 * sum(blks_hit) / nullif(sum(blks_hit + blks_read), 0), 1) from pg_catalog.pg_stat_database),
    'olay', jsonb_build_object(
      'giris', (select jsonb_agg((select count(*) from public.giris t where t.zaman > s - x * 86400)) from unnest(g) x),
      'kayit', (select jsonb_agg((select count(*) from auth.users t where t.created_at > now() - make_interval(days => x))) from unnest(g) x),
      'islem', (select jsonb_agg((select count(*) from public.panel_kayit t where t.zaman > s - x * 86400)) from unnest(g) x),
      'mesaj', (select jsonb_agg((select count(*) from public.ozel t where t.zaman > s - x * 86400)) from unnest(g) x),
      'sikayet', (select jsonb_agg((select count(*) from public.ozel t where t.sikayet and t.zaman > s - x * 86400)) from unnest(g) x),
      'istek', (select jsonb_agg((select count(*) from public.istek t where t.zaman > s - x * 86400)) from unnest(g) x)));
end $$;
revoke all on function public.emir_sunucu(text, jsonb) from public, anon, authenticated;
grant execute on function public.emir_sunucu(text, jsonb) to authenticated;

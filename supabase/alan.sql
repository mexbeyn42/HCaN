-- Admin'deki "Supabase alanı" ve "Temizlik" sayfaları: tablo boyutları, dosya deposu ve seçerek temizlik.
-- sunucu.sql ve bakim.sql'den SONRA SQL Editor'de bir kez çalıştır. Tekrar çalıştırmak güvenlidir; çalıştırmak hiçbir şey silmez.
create or replace function public.emir_alan(i text default 'al', v jsonb default '{}'::jsonb) returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.emir_yonetici_mi() then raise exception 'Yetkin yok.' using errcode = 'PT403'; end if;
  return jsonb_build_object(
    'vt', (select sum(pg_catalog.pg_database_size(d.oid)) from pg_catalog.pg_database d where d.datallowconn),
    'tablo', coalesce((select jsonb_agg(to_jsonb(z)) from (
      select n.nspname || '.' || c.relname as ad, pg_catalog.pg_total_relation_size(c.oid) as b, coalesce(s.n_live_tup, 0) as n, coalesce(s.n_dead_tup, 0) as olu
      from pg_catalog.pg_class c join pg_catalog.pg_namespace n on n.oid = c.relnamespace left join pg_catalog.pg_stat_all_tables s on s.relid = c.oid
      where c.relkind = 'r' and n.nspname in ('public', 'auth', 'storage', 'cron', 'net', 'realtime') order by 2 desc limit 60) z), '[]'::jsonb),
    'dosya', (select jsonb_build_object('n', count(*), 'b', coalesce(sum((o.metadata->>'size')::bigint), 0)) from storage.objects o),
    -- Mesajı silinmiş ya da hiç gönderilmemiş dosyalar (silme listesini emir_sohbet 'yetim' verir).
    'bos', (select jsonb_build_object('n', count(*), 'b', coalesce(sum((o.metadata->>'size')::bigint), 0)) from storage.objects o
      where o.bucket_id = 'ek' and o.created_at < now() - interval '1 hour' and not exists (select 1 from public.ozel m where m.dosya = o.name)));
end $$;
revoke all on function public.emir_alan(text, jsonb) from public, anon, authenticated;
grant execute on function public.emir_alan(text, jsonb) to authenticated;

-- v.l verilirse yalnız seçilen bölümler silinir; verilmezse hepsi.
create or replace function public.emir_temizlik(i text default 'say', v jsonb default '{}'::jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  s bigint := extract(epoch from now())::bigint; b date := (now() at time zone 'Europe/Istanbul')::date; r record; n bigint; y bigint; top bigint := 0; l jsonb := '[]'::jsonb;
begin
  if not public.emir_yonetici_mi() then raise exception 'Yetkin yok.' using errcode = 'PT403'; end if;
  if i not in ('say', 'sil') then raise exception 'Bilinmeyen işlem.' using errcode = 'P0001'; end if;
  -- Üyelere, derslere, mesajlara ve test sonuçlarına dokunan bir satır bu listede yoktur.
  for r in select * from (values
    ('bulmaca', 'Süresi dolmuş kayıt soruları', 'public.bulmaca', format('zaman < %s', s - 1800)),
    ('robot', '7 günden eski robot ziyaretleri', 'public.tekil', format('bot <> '''' and gun < %L::date', b - 7)),
    ('ziyaret', '90 günden eski ziyaret kayıtları', 'public.tekil', format('gun < %L::date', b - 90)),
    ('sayac', 'Eski çevrim içi sayaçları', 'public.ziyaret', format('son < %s', s - 86400)),
    ('goruntu', '7 günden eski sayfa açma izleri', 'public.goruntu_son', format('zaman < %s', s - 604800)),
    ('gunluk', '30 günden eski oturum günlüğü', 'auth.audit_log_entries', 'created_at < now() - interval ''30 days'''),
    ('anahtar', 'İptal edilmiş eski oturum anahtarları', 'auth.refresh_tokens', 'revoked and updated_at < now() - interval ''30 days'''),
    ('yarim', 'Yarım kalmış eski girişler', 'auth.flow_state', 'created_at < now() - interval ''7 days'''),
    ('is', 'Zamanlanmış iş günlüğü', 'cron.job_run_details', 'end_time < now() - interval ''7 days''')) t(k, ad, tablo, kosul)
  loop
    continue when to_regclass(r.tablo) is null or (i = 'sil' and jsonb_typeof(v->'l') = 'array' and not v->'l' ? r.k);
    -- Yetki verilmeyen bir sistem tablosu ötekileri durdurmaz.
    begin
      execute format('select count(*), coalesce(sum(pg_catalog.pg_column_size(t.*)), 0) from %s t where %s', r.tablo, r.kosul) into n, y;
      if i = 'sil' and n > 0 then execute format('delete from %s where %s', r.tablo, r.kosul); get diagnostics n = row_count; end if;
    exception when insufficient_privilege or undefined_column or undefined_table then continue; end;
    top := top + n; l := l || jsonb_build_object('k', r.k, 'ad', r.ad, 'n', n, 'b', y);
  end loop;
  if i = 'sil' and top > 0 then insert into public.panel_kayit (uye, zaman, ne) values (auth.uid(), s, 'Artık veriler temizlendi: ' || top || ' kayıt'); end if;
  return jsonb_build_object('l', l, 'n', top);
end $$;
revoke all on function public.emir_temizlik(text, jsonb) from public, anon, authenticated;
grant execute on function public.emir_temizlik(text, jsonb) to authenticated;
notify pgrst, 'reload schema';

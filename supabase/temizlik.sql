-- Veritabanı temizliği: kullanılmayan işlevler ve süresi geçmiş kayıtlar silinir, tablolar sıkıştırılır.
-- Sonunda ne kadar yer açıldığı yazar. Üyelere, derslere, mesajlara, test sonuçlarına ve resimlere dokunmaz. İstendiğinde yeniden çalıştırılabilir.
create temp table if not exists tmz (sira int, bolum text, once bigint, sonra bigint, adet bigint);
truncate tmz;
do $$
declare
  s bigint := extract(epoch from now())::bigint; b date := (now() at time zone 'Europe/Istanbul')::date; r record; n bigint; vt bigint; t0 bigint; t1 bigint; o bigint; top bigint := 0; bas text; son text; t text;
  boy constant text := 'select coalesce(sum(pg_total_relation_size(c.oid)), 0)::bigint from pg_class c join pg_namespace n on n.oid = c.relnamespace where c.relkind = ''r'' and n.nspname in (''public'', ''auth'', ''storage'', ''cron'', ''net'')';
begin
  vt := pg_database_size(current_database()); execute boy into t0;
  -- 1. Eski sürümlerden kalan, artık hiçbir yerden çağrılmayan parçalar
  drop function if exists public.emir_bolumler();
  drop function if exists public.emir_sec(jsonb);
  if to_regclass('public.uye_kapali') is not null and to_regclass('public.izin') is not null then drop table public.uye_kapali; end if;
  -- emir_sosyal içindeki eski "canlı" bölümü: yerini emir_canli aldı.
  select pg_get_functiondef(p.oid) into t from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname = 'emir_sosyal';
  bas := '  when ''canli'' then'; son := '  else raise exception ''Bilinmeyen işlem.''';
  if position(bas in t) > 0 and position(son in t) > position(bas in t) then execute left(t, position(bas in t) - 1) || substr(t, position(son in t)); end if;
  -- 2. Süresi geçmiş kayıtlar
  for r in select * from (values
    ('Süresi dolmuş kayıt soruları', 'public.bulmaca', format('zaman < %s', s - 1800)),
    ('Eski nick denemeleri', 'public.nick_deneme', format('zaman < %s', s - 600)),
    ('2 günden eski robot ziyaretleri', 'public.tekil', format('bot <> '''' and gun < %L::date', b - 2)),
    ('90 günden eski ziyaretler', 'public.tekil', format('gun < %L::date', b - 90)),
    ('Eski çevrim içi sayaçları', 'public.ziyaret', format('son < %s', s - 86400)),
    ('7 günden eski sayfa açma izleri', 'public.goruntu_son', format('zaman < %s', s - 604800)),
    ('7 günden eski oturum günlüğü', 'auth.audit_log_entries', 'created_at < now() - interval ''7 days'''),
    ('İptal edilmiş oturum anahtarları', 'auth.refresh_tokens', 'revoked and updated_at < now() - interval ''7 days'''),
    ('Yarım kalmış girişler', 'auth.flow_state', 'created_at < now() - interval ''2 days'''),
    ('Zamanlanmış iş günlüğü', 'cron.job_run_details', 'end_time < now() - interval ''2 days'''),
    ('Sunucu istek günlüğü', 'net._http_response', 'created < now() - interval ''1 day''')) x(ad, tablo, kosul)
  loop
    continue when to_regclass(r.tablo) is null;
    -- Yetki verilmeyen bir sistem tablosu ötekileri durdurmaz.
    begin execute format('delete from %s where %s', r.tablo, r.kosul); get diagnostics n = row_count; exception when others then continue; end;
    top := top + n; insert into tmz values (2, r.ad, null, null, n);
  end loop;
  -- 3. Tablolar ve dizinler baştan, boşluksuz yazılır.
  for r in select c.oid, c.relname, i.indexrelid::regclass::text as dizin from pg_class c left join pg_index i on i.indrelid = c.oid and i.indisprimary where c.relkind = 'r' and c.relnamespace = 'public'::regnamespace loop
    begin
      if r.dizin is not null then execute format('cluster public.%I using %s', r.relname, replace(r.dizin, 'public.', '')); execute format('alter table public.%I set without cluster', r.relname);
      else execute format('reindex table public.%I', r.relname); end if;
      execute format('analyze public.%I', r.relname);
    exception when others then continue; end;
  end loop;
  execute boy into t1;
  insert into tmz values (0, 'BÜTÜN VERİTABANI', vt, vt - (t0 - t1), top), (1, 'Uygulama ve oturum tabloları', t0, t1, null);
  if to_regclass('storage.objects') is not null then execute 'select count(*), coalesce(sum((metadata->>''size'')::bigint), 0) from storage.objects' into n, o; insert into tmz values (3, 'Yüklenen dosyalar (silinmedi)', o, o, n); end if;
  if to_regclass('public.panel_kayit') is not null then insert into public.panel_kayit (uye, zaman, ne) select id, s, 'Veritabanı temizliği: ' || top || ' eski kayıt, ' || pg_size_pretty(t0 - t1) || ' yer açıldı' from public.uye where sahip limit 1; end if;
end $$;
notify pgrst, 'reload schema';
-- Ortak sistem dosyaları (yaklaşık 10 MB) Supabase'indir; küçültülemez.
select bolum as "Bölüm", pg_size_pretty(once) as "Önce", pg_size_pretty(sonra) as "Sonra", pg_size_pretty(once - sonra) as "Açılan yer", adet as "Kayıt" from tmz order by sira, adet desc nulls last;

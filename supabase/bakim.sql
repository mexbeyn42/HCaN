-- 1) Üyelerin profil resimleri bütün onaylı üyelere görünür (emir_foto).
-- 2) Yönetici panelindeki "Temizlik" sayfası: süresi geçmiş artık kayıtları sayar ve siler (emir_temizlik).
-- sunucu.sql'den SONRA SQL Editor'de bir kez çalıştır. Tekrar çalıştırmak güvenlidir; çalıştırmak hiçbir şey silmez.
create or replace function public.emir_foto(v jsonb default '{}'::jsonb) returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare u public.uye;
begin
  select * into u from public.uye where id = auth.uid() and durum = 'etkin';
  if u.id is null then raise exception 'Üyeliğin etkin değil.' using errcode = 'PT401'; end if;
  if jsonb_typeof(v->'l') is distinct from 'array' then return '{}'::jsonb; end if;
  return coalesce((select jsonb_object_agg(p.uye, p.foto) from public.profil p join public.uye t on t.id = p.uye
    where p.foto <> '' and t.durum = 'etkin' and (not t.gizli or u.sahip or t.id = u.id)
      and p.uye::text in (select q.x from jsonb_array_elements_text(v->'l') with ordinality q(x, n) where q.n <= 40)), '{}'::jsonb);
end $$;
revoke all on function public.emir_foto(jsonb) from public, anon, authenticated;
grant execute on function public.emir_foto(jsonb) to authenticated;

create or replace function public.emir_temizlik(i text default 'say', v jsonb default '{}'::jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  s bigint := extract(epoch from now())::bigint; b date := (now() at time zone 'Europe/Istanbul')::date; r record; n bigint; top bigint := 0; l jsonb := '[]'::jsonb;
begin
  if not public.emir_yonetici_mi() then raise exception 'Yetkin yok.' using errcode = 'PT403'; end if;
  if i not in ('say', 'sil') then raise exception 'Bilinmeyen işlem.' using errcode = 'P0001'; end if;
  -- Üyelere, derslere, mesajlara ve test sonuçlarına dokunan bir satır bu listede yoktur.
  for r in select * from (values
    ('Süresi dolmuş kayıt soruları', 'public.bulmaca', format('zaman < %s', s - 1800)),
    ('7 günden eski robot ziyaretleri', 'public.tekil', format('bot <> '''' and gun < %L::date', b - 7)),
    ('90 günden eski ziyaret kayıtları', 'public.tekil', format('gun < %L::date', b - 90)),
    ('Eski çevrim içi sayaçları', 'public.ziyaret', format('son < %s', s - 86400)),
    ('30 günden eski oturum günlüğü', 'auth.audit_log_entries', 'created_at < now() - interval ''30 days'''),
    ('İptal edilmiş eski oturum anahtarları', 'auth.refresh_tokens', 'revoked and updated_at < now() - interval ''30 days'''),
    ('Yarım kalmış eski girişler', 'auth.flow_state', 'created_at < now() - interval ''7 days'''),
    ('Zamanlanmış iş günlüğü', 'cron.job_run_details', 'end_time < now() - interval ''7 days''')) t(ad, tablo, kosul)
  loop
    continue when to_regclass(r.tablo) is null;
    -- Yetki verilmeyen bir sistem tablosu ötekileri durdurmaz.
    begin
      if i = 'sil' then execute format('delete from %s where %s', r.tablo, r.kosul); get diagnostics n = row_count;
      else execute format('select count(*) from %s where %s', r.tablo, r.kosul) into n; end if;
    exception when insufficient_privilege or undefined_column or undefined_table then continue; end;
    top := top + n; l := l || jsonb_build_object('ad', r.ad, 'n', n);
  end loop;
  if i = 'sil' and top > 0 then insert into public.panel_kayit (uye, zaman, ne) values (auth.uid(), s, 'Artık veriler temizlendi: ' || top || ' kayıt'); end if;
  return jsonb_build_object('l', l, 'n', top);
end $$;
revoke all on function public.emir_temizlik(text, jsonb) from public, anon, authenticated;
grant execute on function public.emir_temizlik(text, jsonb) to authenticated;
notify pgrst, 'reload schema';

-- Bilgin: iftar, kandil ve bayram haberinin telefona düşmesi için. SQL Editor'e yapıştır ve Run'a bas. Yeniden çalıştırmak zarar vermez.
alter table public.push_abone add column if not exists plan bigint[] not null default '{}';
alter table public.push_ayar add column if not exists jeton text not null default replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '');
create or replace function public.emir_bildirim(i text, v jsonb default '{}'::jsonb) returns jsonb language plpgsql security definer set search_path = '' as $function$
declare u public.uye; a text := coalesce(v->>'e', ''); simdi bigint := extract(epoch from now())::bigint;
begin
  select * into u from public.uye where id = auth.uid();
  if u.id is null or u.durum <> 'etkin' then raise exception 'Üyeliğin etkin değil.' using errcode = 'PT401'; end if;
  if i = 'abone' then
    -- Yalnızca bilinen bildirim servislerinin adresleri kabul edilir.
    if length(a) > 600 or a !~ '^https://(fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|web\.push\.apple\.com|[a-z0-9-]+\.notify\.windows\.com)/' then
      raise exception 'Bu cihazın bildirim servisi desteklenmiyor.' using errcode = 'P0001'; end if;
    insert into public.push_abone (adres, uye, zaman) values (a, u.id, simdi) on conflict (adres) do update set uye = excluded.uye, zaman = excluded.zaman;
    delete from public.push_abone where uye = u.id and adres not in (select adres from public.push_abone where uye = u.id order by zaman desc limit 5);
  elsif i = 'plan' then
    if jsonb_typeof(v->'z') is distinct from 'array' then return '{}'::jsonb; end if;
    update public.push_abone set plan = array(select distinct k.t from (select case when z.x ~ '^[0-9]{10}$' then z.x::bigint end t from jsonb_array_elements_text(v->'z') z(x)) k where k.t between simdi and simdi + 3456000 order by 1 limit 200)
      where adres = a and uye = u.id;
  elsif i = 'birak' then delete from public.push_abone where adres = a and uye = u.id;
  end if;
  return '{}'::jsonb;
end $function$;
create or replace function public.emir_push(i text, v jsonb default '{}'::jsonb) returns jsonb language plpgsql security definer set search_path = '' as $function$
declare kimden public.uye; kim uuid; hedefler uuid[] := '{}'; l jsonb; simdi bigint := extract(epoch from now())::bigint;
begin
  if i = 'anahtar' then
    return coalesce((select jsonb_build_object('genel', genel, 'ozel', ozel) from public.push_ayar), '{}'::jsonb);
  elsif i = 'anahtar-yaz' then
    insert into public.push_ayar (genel, ozel) values (v->>'genel', v->'ozel') on conflict do nothing;
    return (select jsonb_build_object('genel', genel, 'ozel', ozel) from public.push_ayar);
  elsif i = 'sil' then delete from public.push_abone where adres = v->>'e'; return '{}'::jsonb;
  elsif i = 'zaman' then
    -- Zamanlanmış haber: anahtarı bilen (emir_zamanli) çağırır; vakti gelen cihazların adresini verir ve o saati plandan siler.
    if not exists (select 1 from public.push_ayar where jeton = v->>'jeton') then return jsonb_build_object('l', '[]'::jsonb); end if;
    with s as (update public.push_abone p set plan = array(select x from unnest(p.plan) x where x > simdi + 5) from public.uye t
      where t.id = p.uye and t.durum = 'etkin' and exists (select 1 from unnest(p.plan) x where x <= simdi + 5) returning p.adres)
    select coalesce(jsonb_agg(adres), '[]'::jsonb) into l from s;
    return jsonb_build_object('l', l);
  elsif i <> 'hedef' then raise exception 'Bilinmeyen işlem.';
  end if;
  select * into kimden from public.uye where id = (v->>'kimden')::uuid;
  if kimden.id is null or kimden.durum = 'askida' then return jsonb_build_object('l', '[]'::jsonb); end if;
  kim := nullif(v->>'id', '')::uuid;
  if kimden.durum = 'bekliyor' then
    -- Yalnızca son on dakikada açılmış hesap için.
    if exists (select 1 from auth.users a where a.id = kimden.id and a.created_at > now() - interval '10 minutes') then
      hedefler := array(select id from public.uye where rol = 'yonetici' and durum = 'etkin');
    end if;
  elsif v->>'kanal' = 'deneme' then hedefler := array[kimden.id];
  elsif v->>'kanal' = 'iletisim' then
    if kimden.rol = 'yonetici' then
      if exists (select 1 from public.mesaj where uye = kim and yonetimden and zaman > simdi - 60) then hedefler := array[kim]; end if;
    elsif exists (select 1 from public.mesaj where uye = kimden.id and not yonetimden and zaman > simdi - 60) then
      hedefler := array(select id from public.uye where rol = 'yonetici' and durum = 'etkin');
    end if;
  elsif exists (select 1 from public.ozel o where o.kimden = (v->>'kimden')::uuid and o.kime = kim and o.zaman > simdi - 60) then hedefler := array[kim];
  end if;
  with s as (update public.push_abone p set son = simdi from public.uye t
    where p.uye = any(hedefler) and t.id = p.uye and t.durum = 'etkin' and p.son < simdi - 4 returning p.adres)
  select coalesce(jsonb_agg(adres), '[]'::jsonb) into l from s;
  return jsonb_build_object('l', l);
end $function$;
-- Her dakika bakar; vakti gelen haber varsa "bildir" işlevini uyandırır. Yoksa hiçbir şey yapmaz.
create or replace function public.emir_zamanli() returns void language plpgsql security definer set search_path = '' as $function$
declare simdi bigint := extract(epoch from now())::bigint; j text;
begin
  -- Uzun süre bekleyen (sunucu dururken geçen) saatler gönderilmez.
  update public.push_abone set plan = array(select x from unnest(plan) x where x > simdi - 600) where exists (select 1 from unnest(plan) x where x <= simdi - 600);
  if not exists (select 1 from public.push_abone where exists (select 1 from unnest(plan) x where x <= simdi + 5)) then return; end if;
  select jeton into j from public.push_ayar; if j is null then return; end if;
  -- Aşağıdaki anahtar herkese açık olandır (uygulama/ayar.js); asıl denetim jetonla yapılır.
  perform net.http_post(url := 'https://xuibvrqkqtcyhtlltbdy.supabase.co/functions/v1/bildir', body := jsonb_build_object('is', 'zaman', 'jeton', j),
    headers := jsonb_build_object('content-type', 'application/json', 'apikey', 'sb_publishable_DceheaEZ8VR4Jhym-hZPlQ_OiGFQK3t', 'authorization', 'Bearer sb_publishable_DceheaEZ8VR4Jhym-hZPlQ_OiGFQK3t'));
end $function$;
revoke all on function public.emir_zamanli() from public, anon, authenticated;
-- Supabase'de hazır bulunan zamanlayıcı ve ağ eklentileri. Başka bir Postgres'te yoksa atlanır.
do $kur$ begin
  if exists (select 1 from pg_available_extensions where name = 'pg_cron') and exists (select 1 from pg_available_extensions where name = 'pg_net') then
    create extension if not exists pg_cron; create extension if not exists pg_net;
    perform cron.schedule('bilgin-haber', '* * * * *', 'select public.emir_zamanli()');
    perform cron.schedule('bilgin-haber-temizlik', '17 3 * * *', $c$delete from cron.job_run_details where end_time < now() - interval '1 day'$c$);
  end if;
end $kur$;
notify pgrst, 'reload schema';
select case when exists (select 1 from cron.job where jobname = 'bilgin-haber' and active) then 'Tamam: zamanlayıcı çalışıyor' else 'Zamanlayıcı kurulamadı' end as "Durum", (select count(*) from public.push_abone) as "Bildirimi açık cihaz";

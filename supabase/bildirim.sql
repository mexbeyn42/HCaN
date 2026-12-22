-- Uygulama kapalıyken telefona mesaj bildirimi. SQL Editor'de bir kez çalıştır; tekrar çalıştırmak güvenlidir.
-- Ardından supabase/functions/bildir/index.ts dosyasını "bildir" adlı Edge Function olarak yayınla.
create table if not exists public.push_abone (adres text primary key, uye uuid not null references public.uye(id) on delete cascade, zaman bigint not null, son bigint not null default 0);
-- Bildirim imza anahtarını işlev kendisi üretir; tarayıcıdan okunamaz.
create table if not exists public.push_ayar (tek boolean primary key default true check (tek), genel text not null, ozel jsonb not null);
alter table public.push_abone enable row level security;
alter table public.push_ayar enable row level security;
revoke all on public.push_abone, public.push_ayar from anon, authenticated;

-- Üyenin cihazını kaydeder.
create or replace function public.emir_bildirim(i text, v jsonb default '{}'::jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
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
  elsif i = 'birak' then delete from public.push_abone where adres = a and uye = u.id;
  end if;
  return '{}'::jsonb;
end $$;
revoke all on function public.emir_bildirim(text, jsonb) from public, anon, authenticated;
grant execute on function public.emir_bildirim(text, jsonb) to authenticated;

-- Yalnızca bildirim işlevi (sunucu anahtarıyla) çağırabilir.
create or replace function public.emir_push(i text, v jsonb default '{}'::jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare kimden public.uye; kim uuid; hedefler uuid[] := '{}'; l jsonb; simdi bigint := extract(epoch from now())::bigint;
begin
  if i = 'anahtar' then
    return coalesce((select jsonb_build_object('genel', genel, 'ozel', ozel) from public.push_ayar), '{}'::jsonb);
  elsif i = 'anahtar-yaz' then
    insert into public.push_ayar (genel, ozel) values (v->>'genel', v->'ozel') on conflict do nothing;
    return (select jsonb_build_object('genel', genel, 'ozel', ozel) from public.push_ayar);
  elsif i = 'sil' then delete from public.push_abone where adres = v->>'e'; return '{}'::jsonb;
  elsif i <> 'hedef' then raise exception 'Bilinmeyen işlem.';
  end if;
  select * into kimden from public.uye where id = (v->>'kimden')::uuid and durum = 'etkin';
  if kimden.id is null then return jsonb_build_object('l', '[]'::jsonb); end if;
  kim := nullif(v->>'id', '')::uuid;
  -- Bildirim ancak son bir dakikada gerçekten mesaj gönderildiyse gider.
  if v->>'kanal' = 'deneme' then hedefler := array[kimden.id];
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
end $$;
revoke all on function public.emir_push(text, jsonb) from public, anon, authenticated;
grant execute on function public.emir_push(text, jsonb) to service_role;
notify pgrst, 'reload schema';

-- ---- Profilde bağlı aile ve öğretmenler (öğrencide anne / baba / öğretmen, velide ve öğretmende öğrenciler)
create or replace function public.emir_aile(i text, v jsonb default '{}'::jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare u public.uye; kim uuid;
begin
  select * into u from public.uye where id = auth.uid();
  if u.id is null or u.durum <> 'etkin' then raise exception 'Üyeliğin etkin değil.' using errcode = 'PT401'; end if;
  kim := coalesce(nullif(v->>'id', '')::uuid, u.id);
  -- Yalnızca kendisi, yönetici ve o kişiyle bağlantılı olanlar görür.
  if not (kim = u.id or u.rol = 'yonetici' or exists (select 1 from public.bag where (takipci = u.id and ogrenci = kim) or (takipci = kim and ogrenci = u.id))) then
    raise exception 'Bu bilgileri görme yetkin yok.' using errcode = 'PT403'; end if;
  return jsonb_build_object('l', coalesce((select jsonb_agg(to_jsonb(k) order by k.ad) from (
    select t.id, t.ad, t.rol, b.iliski, b.takipci = kim as ogrencisi, coalesce(p.nick, '') as nick, coalesce(p.foto, '') as foto
    from public.bag b join public.uye t on t.id = case when b.takipci = kim then b.ogrenci else b.takipci end
    left join public.profil p on p.uye = t.id
    where (b.takipci = kim or b.ogrenci = kim) and t.durum = 'etkin') k), '[]'::jsonb));
end $$;
revoke all on function public.emir_aile(text, jsonb) from public, anon, authenticated;
grant execute on function public.emir_aile(text, jsonb) to authenticated;
notify pgrst, 'reload schema';

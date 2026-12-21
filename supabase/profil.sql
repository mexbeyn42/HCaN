-- Üye profili ve yönetici paneli. kurulum.sql ve iletisim.sql'den SONRA SQL Editor'de bir kez çalıştır.
-- Tekrar çalıştırmak güvenlidir.
create table if not exists public.profil (
  uye uuid primary key references public.uye(id) on delete cascade,
  nick text not null default '', sube text not null default '', ders text not null default '',
  hedef text not null default '', hakkinda text not null default '', foto text not null default '');
alter table public.profil enable row level security;
revoke all on public.profil from anon, authenticated;

create or replace function public.emir_profil(i text, v jsonb default '{}'::jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  u public.uye; yon boolean; kim uuid; f text;
  bugun date := (now() at time zone 'Europe/Istanbul')::date;
  hata constant text := 'P0001';
begin
  select * into u from public.uye where id = auth.uid();
  if u.id is null or u.durum <> 'etkin' then raise exception 'Üyeliğin etkin değil.' using errcode = 'PT401'; end if;
  yon := u.rol = 'yonetici';
  kim := coalesce(nullif(v->>'id', '')::uuid, u.id);
  -- Bir profili yalnızca sahibi, yönetici ve sahibini takip eden öğretmen/veli görür.
  if i = 'al' then
    if not (kim = u.id or yon or exists (select 1 from public.bag where takipci = u.id and ogrenci = kim)) then raise exception 'Bu profili görme yetkin yok.' using errcode = 'PT403'; end if;
    return coalesce((select jsonb_build_object('id', t.id, 'ad', t.ad, 'rol', t.rol, 'nick', coalesce(p.nick, ''), 'sube', coalesce(p.sube, ''), 'ders', coalesce(p.ders, ''), 'hedef', coalesce(p.hedef, ''), 'hakkinda', coalesce(p.hakkinda, ''), 'foto', coalesce(p.foto, ''))
      from public.uye t left join public.profil p on p.uye = t.id where t.id = kim), '{}'::jsonb);
  elsif i = 'hepsi' then
    return jsonb_build_object('l', coalesce((select jsonb_agg(jsonb_build_object('id', t.id, 'rol', t.rol, 'nick', p.nick, 'foto', p.foto))
      from public.profil p join public.uye t on t.id = p.uye
      where yon or t.id = u.id or exists (select 1 from public.bag where takipci = u.id and ogrenci = t.id)), '[]'::jsonb));
  elsif i = 'kaydet' then
    f := coalesce(v->>'foto', '');
    if f <> '' and (length(f) > 90000 or f !~ '^data:image/jpeg;base64,[A-Za-z0-9+/=]+$') then raise exception 'Resim uygun değil. Başka bir resim seç.' using errcode = hata; end if;
    insert into public.profil (uye, nick, sube, ders, hedef, hakkinda, foto) values (u.id,
      left(trim(coalesce(v->>'nick', '')), 20), left(trim(coalesce(v->>'sube', '')), 10), left(trim(coalesce(v->>'ders', '')), 40),
      left(trim(coalesce(v->>'hedef', '')), 120), left(trim(coalesce(v->>'hakkinda', '')), 300), f)
    on conflict (uye) do update set nick = excluded.nick, sube = excluded.sube, ders = excluded.ders, hedef = excluded.hedef, hakkinda = excluded.hakkinda, foto = excluded.foto;
    return '{}'::jsonb;
  elsif i = 'temizle' then
    -- Yönetici uygunsuz takma ad, yazı ya da resmi kaldırır.
    if not yon then raise exception 'Yetkin yok.' using errcode = 'PT403'; end if;
    delete from public.profil where uye = kim;
    return '{}'::jsonb;
  elsif i = 'panel' then
    if not yon then raise exception 'Yetkin yok.' using errcode = 'PT403'; end if;
    return jsonb_build_object(
      'gunler', (select jsonb_agg(jsonb_build_object('gun', bugun - k, 'kisi', (select count(*) from public.gun g where g.gun = bugun - k), 'sn', (select coalesce(sum(sn), 0) from public.gun g where g.gun = bugun - k), 'dinle', (select coalesce(sum(dinle), 0) from public.gun g where g.gun = bugun - k), 'soru', (select coalesce(sum(soru), 0) from public.gun g where g.gun = bugun - k)) order by k) from generate_series(0, 13) k),
      'testler', coalesce((select jsonb_agg(to_jsonb(s) order by s.sira desc) from (select s.id as sira, s.uye as id, t.ad as kisi, t.rol, s.ad, s.dogru, s.soru, s.zaman from public.sonuc s join public.uye t on t.id = s.uye order by s.id desc limit 30) s), '[]'::jsonb),
      'baglar', coalesce((select jsonb_agg(jsonb_build_object('takipci', a.ad, 'trol', a.rol, 'ogrenci', b.ad)) from public.bag x join public.uye a on a.id = x.takipci join public.uye b on b.id = x.ogrenci), '[]'::jsonb),
      'mesaj', (select count(*) from public.mesaj where not okundu and not yonetimden),
      'kayit', (select kayit from public.ayar));
  end if;
  raise exception 'Bilinmeyen işlem.' using errcode = hata;
end $$;
revoke all on function public.emir_profil(text, jsonb) from public, anon, authenticated;
grant execute on function public.emir_profil(text, jsonb) to authenticated;
notify pgrst, 'reload schema';

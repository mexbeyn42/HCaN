-- Doğum günü, memleket, kan grubu; en yeni üye; yöneticinin canlı takip ekranı.
-- kurulum.sql, profil.sql ve sayac.sql'den SONRA SQL Editor'de bir kez çalıştır. Tekrar çalıştırmak güvenlidir.
create table if not exists public.ek_bilgi (uye uuid primary key references public.uye(id) on delete cascade,
  dogum date, memleket text not null default '', kan text not null default '', kutlama boolean not null default true);
-- Üyenin o an baktığı sayfanın adresi (mesaj içeriği tutulmaz).
create table if not exists public.nerede (uye uuid primary key references public.uye(id) on delete cascade, sayfa text not null default '', zaman bigint not null);
alter table public.ek_bilgi enable row level security;
alter table public.nerede enable row level security;
revoke all on public.ek_bilgi, public.nerede from anon, authenticated;

create or replace function public.emir_sosyal(i text, v jsonb default '{}'::jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  u public.uye; yon boolean; kim uuid; x text; d date;
  simdi bigint := extract(epoch from now())::bigint;
  bugun date := (now() at time zone 'Europe/Istanbul')::date;
  hata constant text := 'P0001';
begin
  select * into u from public.uye where id = auth.uid();
  if u.id is null or u.durum <> 'etkin' then raise exception 'Üyeliğin etkin değil.' using errcode = 'PT401'; end if;
  yon := u.rol = 'yonetici';
  kim := coalesce(nullif(v->>'id', '')::uuid, u.id);
  case i
  when 'sayfa' then
    x := left(coalesce(v->>'s', ''), 80);
    if x !~ '^[A-Za-z0-9_-]*$' then x := ''; end if;
    insert into public.nerede values (u.id, x, simdi) on conflict (uye) do update set sayfa = excluded.sayfa, zaman = excluded.zaman;
    return '{}'::jsonb;
  when 'bilgi' then
    if not (kim = u.id or yon or exists (select 1 from public.bag where takipci = u.id and ogrenci = kim)) then raise exception 'Bu bilgileri görme yetkin yok.' using errcode = 'PT403'; end if;
    return coalesce((select jsonb_build_object('dogum', b.dogum, 'memleket', b.memleket, 'kan', b.kan, 'kutlama', b.kutlama) from public.ek_bilgi b where b.uye = kim), '{}'::jsonb);
  when 'bilgi-yaz' then
    begin d := nullif(v->>'dogum', '')::date; exception when others then raise exception 'Doğum tarihi geçersiz.' using errcode = hata; end;
    if d is not null and (d < date '1920-01-01' or d > bugun) then raise exception 'Doğum tarihi geçersiz.' using errcode = hata; end if;
    x := coalesce(v->>'kan', '');
    if x not in ('', 'A Rh+', 'A Rh-', 'B Rh+', 'B Rh-', 'AB Rh+', 'AB Rh-', '0 Rh+', '0 Rh-') then raise exception 'Kan grubu geçersiz.' using errcode = hata; end if;
    insert into public.ek_bilgi (uye, dogum, memleket, kan, kutlama) values (u.id, d, left(trim(coalesce(v->>'memleket', '')), 40), x, coalesce(v->>'kutlama', '') = '1')
    on conflict (uye) do update set dogum = excluded.dogum, memleket = excluded.memleket, kan = excluded.kan, kutlama = excluded.kutlama;
    return '{}'::jsonb;
  when 'ana' then
    -- Bütün üyelere yalnızca takma ad (yoksa ilk ad) gösterilir; yaş ve doğum tarihi gösterilmez.
    return jsonb_build_object(
      'yeni', (select coalesce(nullif(p.nick, ''), split_part(t.ad, ' ', 1)) from public.uye t join auth.users a on a.id = t.id left join public.profil p on p.uye = t.id
               where t.durum = 'etkin' order by a.created_at desc limit 1),
      'dogum', coalesce((select jsonb_agg(jsonb_build_object('id', t.id, 'rol', t.rol, 'ad', coalesce(nullif(p.nick, ''), split_part(t.ad, ' ', 1))) order by t.ad)
        from public.ek_bilgi b join public.uye t on t.id = b.uye left join public.profil p on p.uye = t.id
        where t.durum = 'etkin' and b.kutlama and b.dogum is not null and (to_char(b.dogum, 'MM-DD') = to_char(bugun, 'MM-DD')
          -- 29 Şubat doğumlular, artık olmayan yıllarda 28 Şubat'ta kutlanır.
          or (to_char(b.dogum, 'MM-DD') = '02-29' and to_char(bugun, 'MM-DD') = '02-28' and to_char(bugun + 1, 'MM-DD') = '03-01'))), '[]'::jsonb));
  when 'canli' then
    if not yon then raise exception 'Yetkin yok.' using errcode = 'PT403'; end if;
    return jsonb_build_object('simdi', simdi, 'l', coalesce((select jsonb_agg(to_jsonb(k) order by k.son desc) from (
      select t.id, t.ad, t.rol, coalesce(n.sayfa, '') as sayfa, greatest(t.son, coalesce(s.son, 0), coalesce(n.zaman, 0)) as son, coalesce(s.sn, 0) as sn
      from public.uye t left join public.sure s on s.uye = t.id left join public.nerede n on n.uye = t.id
      where t.durum = 'etkin' and greatest(t.son, coalesce(s.son, 0), coalesce(n.zaman, 0)) > simdi - 150) k), '[]'::jsonb),
      'ziyaretci', (select count(*) from public.ziyaret where son > simdi - 180));
  else raise exception 'Bilinmeyen işlem.' using errcode = hata;
  end case;
end $$;
revoke all on function public.emir_sosyal(text, jsonb) from public, anon, authenticated;
grant execute on function public.emir_sosyal(text, jsonb) to authenticated;
notify pgrst, 'reload schema';

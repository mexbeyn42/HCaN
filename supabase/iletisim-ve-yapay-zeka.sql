-- İletişim (mesajlaşma) ve yapay zekâ soru hakkı. kurulum.sql'den SONRA, SQL Editor'de bir kez çalıştır.
-- Tekrar çalıştırmak güvenlidir.
create table if not exists public.mesaj (id bigint generated always as identity primary key, uye uuid not null references public.uye(id) on delete cascade, yonetimden boolean not null, metin text not null, zaman bigint not null, okundu boolean not null default false);
create index if not exists mesaj_uye on public.mesaj (uye, id);
create table if not exists public.ai_hak (uye uuid not null references public.uye(id) on delete cascade, gun date not null, sayi int not null default 0, primary key (uye, gun));
alter table public.mesaj enable row level security;
alter table public.ai_hak enable row level security;
revoke all on public.mesaj, public.ai_hak from anon, authenticated;

create or replace function public.emir_ek(i text, v jsonb default '{}'::jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  u public.uye; yon boolean; hedef uuid := nullif(v->>'id', '')::uuid; x text; n int;
  simdi bigint := extract(epoch from now())::bigint;
  bugun date := (now() at time zone 'Europe/Istanbul')::date;
  -- Günlük soru sınırları (maliyeti bunlar belirler).
  kisi_siniri constant int := 20;
  toplam_sinir constant int := 300;
  hata constant text := 'P0001';
begin
  select * into u from public.uye where id = auth.uid();
  if u.id is null or u.durum <> 'etkin' then raise exception 'Üyeliğin etkin değil.' using errcode = 'PT401'; end if;
  yon := u.rol = 'yonetici';
  case i
  when 'okunmamis' then
    return jsonb_build_object('n', (select count(*) from public.mesaj m where not m.okundu and case when yon then not m.yonetimden else m.yonetimden and m.uye = u.id end));
  when 'mesaj-gonder' then
    x := left(trim(coalesce(v->>'metin', '')), 1000);
    if x = '' then raise exception 'Mesaj boş olamaz.' using errcode = hata; end if;
    if yon then
      if hedef is null or not exists (select 1 from public.uye where id = hedef) then raise exception 'Üye bulunamadı.' using errcode = hata; end if;
    else
      if (select count(*) from public.mesaj where uye = u.id and not yonetimden and zaman > simdi - 86400) >= 30 then raise exception 'Bugün çok mesaj gönderdin. Yarın yeniden dene.' using errcode = hata; end if;
      hedef := u.id;
    end if;
    insert into public.mesaj (uye, yonetimden, metin, zaman) values (hedef, yon, x, simdi);
    return '{}'::jsonb;
  when 'konusmalar' then
    if not yon then raise exception 'Yetkin yok.' using errcode = 'PT403'; end if;
    return jsonb_build_object('l', coalesce((select jsonb_agg(to_jsonb(k) order by k.son desc) from (
      select m.uye as id, t.ad, t.rol, max(m.id) as son, max(m.zaman) as zaman,
        count(*) filter (where not m.okundu and not m.yonetimden) as yeni,
        (array_agg(m.metin order by m.id desc))[1] as metin
      from public.mesaj m join public.uye t on t.id = m.uye group by m.uye, t.ad, t.rol) k), '[]'::jsonb));
  when 'mesajlar' then
    if not yon then hedef := u.id; end if;
    update public.mesaj set okundu = true where uye = hedef and yonetimden <> yon and not okundu;
    return jsonb_build_object('ad', (select ad from public.uye where id = hedef),
      'l', coalesce((select jsonb_agg(to_jsonb(m) order by m.id) from (select id, yonetimden, metin, zaman from public.mesaj where uye = hedef order by id desc limit 100) m), '[]'::jsonb));
  when 'ai-hak' then
    if (select coalesce(sum(sayi), 0) from public.ai_hak where gun = bugun) >= toplam_sinir then raise exception 'Bugün yapay zekâ çok kullanıldı. Yarın yeniden dene.' using errcode = hata; end if;
    insert into public.ai_hak as a (uye, gun, sayi) values (u.id, bugun, 1)
      on conflict (uye, gun) do update set sayi = a.sayi + 1 where a.sayi < kisi_siniri returning sayi into n;
    if n is null then raise exception 'Bugünlük soru hakkın bitti. Yarın yine sorabilirsin.' using errcode = hata; end if;
    return jsonb_build_object('kalan', kisi_siniri - n);
  else raise exception 'Bilinmeyen işlem.' using errcode = hata;
  end case;
end $$;
revoke all on function public.emir_ek(text, jsonb) from public, anon, authenticated;
grant execute on function public.emir_ek(text, jsonb) to authenticated;
notify pgrst, 'reload schema';

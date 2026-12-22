-- Üyeler listesi, üye gizleme (yalnızca sahip) ve mesajlarda dosya gönderme.
-- mesaj-koruma.sql ve sosyal.sql'den SONRA SQL Editor'de bir kez çalıştır. Tekrar çalıştırmak güvenlidir.
alter table public.uye add column if not exists gizli boolean not null default false;
alter table public.ayar add column if not exists dosya boolean not null default true;
alter table public.ozel add column if not exists dosya text not null default '';
alter table public.ozel add column if not exists dosya_ad text not null default '';

-- Kapalı dosya deposu: en çok 5 MB; yalnızca resim ve PDF.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('ek', 'ek', false, 5242880, array['image/jpeg','image/png','image/webp','image/gif','application/pdf'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

-- Yükleme: yalnızca etkin üye, kendi klasörüne, günde en çok 20 dosya.
create or replace function public.emir_ek_yukle(yol text) returns boolean language sql security definer set search_path = '' as $$
  select exists (select 1 from public.uye u, public.ayar a where u.id = auth.uid() and u.durum = 'etkin'
      and (u.rol = 'yonetici' or (a.ozel and a.dosya)))
    and yol ~ ('^' || auth.uid()::text || '/[0-9a-f]{24}\.(jpg|png|webp|gif|pdf)$')
    and (select count(*) from storage.objects o where o.bucket_id = 'ek' and split_part(o.name, '/', 1) = auth.uid()::text and o.created_at > now() - interval '1 day') < 20 $$;
-- Açma: yükleyen, mesajın alıcısı ve yönetici.
create or replace function public.emir_ek_gor(yol text) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.uye u where u.id = auth.uid() and u.durum = 'etkin'
    and (u.rol = 'yonetici' or split_part(yol, '/', 1) = u.id::text or exists (select 1 from public.ozel m where m.dosya = yol and m.kime = u.id))) $$;
create or replace function public.emir_yonetici_mi() returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.uye where id = auth.uid() and durum = 'etkin' and rol = 'yonetici') $$;
revoke all on function public.emir_ek_yukle(text), public.emir_ek_gor(text), public.emir_yonetici_mi() from public, anon;
grant execute on function public.emir_ek_yukle(text), public.emir_ek_gor(text), public.emir_yonetici_mi() to authenticated;

drop policy if exists emir_ek_yukle on storage.objects;
drop policy if exists emir_ek_gor on storage.objects;
drop policy if exists emir_ek_sil on storage.objects;
create policy emir_ek_yukle on storage.objects for insert to authenticated with check (bucket_id = 'ek' and public.emir_ek_yukle(name));
create policy emir_ek_gor on storage.objects for select to authenticated using (bucket_id = 'ek' and public.emir_ek_gor(name));
create policy emir_ek_sil on storage.objects for delete to authenticated using (bucket_id = 'ek' and public.emir_yonetici_mi());

create or replace function public.emir_rehber(i text, v jsonb default '{}'::jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare u public.uye; hata constant text := 'P0001';
begin
  select * into u from public.uye where id = auth.uid();
  if u.id is null or u.durum <> 'etkin' then raise exception 'Üyeliğin etkin değil.' using errcode = 'PT401'; end if;
  if i = 'liste' then
    -- Gizlenen üyeleri yalnızca sahip görür.
    return jsonb_build_object('sahip', u.sahip, 'l', coalesce((select jsonb_agg(to_jsonb(k) order by k.ad) from (
      select a.id, a.ad, a.rol, a.gizli and u.sahip as gizli, coalesce(p.nick, '') as nick, coalesce(p.foto, '') as foto
      from public.uye a left join public.profil p on p.uye = a.id
      where a.durum = 'etkin' and (u.sahip or not a.gizli) order by a.ad limit 300) k), '[]'::jsonb));
  elsif i = 'gizle' then
    if not u.sahip then raise exception 'Bu yetki yalnızca uygulama sahibinde.' using errcode = 'PT403'; end if;
    update public.uye set gizli = coalesce(v->>'gizli', '') = '1' where id = (v->>'id')::uuid;
    return '{}'::jsonb;
  end if;
  raise exception 'Bilinmeyen işlem.' using errcode = hata;
end $$;
revoke all on function public.emir_rehber(text, jsonb) from public, anon, authenticated;
grant execute on function public.emir_rehber(text, jsonb) to authenticated;

create or replace function public.emir_sohbet(i text, v jsonb default '{}'::jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  u public.uye; t public.uye; yon boolean; kim uuid; x text; acik boolean; dosyali boolean; f text; eski boolean;
  simdi bigint := extract(epoch from now())::bigint;
  hata constant text := 'P0001';
begin
  select * into u from public.uye where id = auth.uid();
  if u.id is null or u.durum <> 'etkin' then raise exception 'Üyeliğin etkin değil.' using errcode = 'PT401'; end if;
  yon := u.rol = 'yonetici';
  select ozel, dosya into acik, dosyali from public.ayar;
  kim := nullif(v->>'id', '')::uuid;
  case i
  when 'okunmamis' then
    return jsonb_build_object('n', (select count(*) from public.ozel m where m.kime = u.id and not m.okundu
      and not exists (select 1 from public.engel e where e.uye = u.id and e.engellenen = m.kimden)));
  when 'kisiler' then
    x := public.emir_sade(trim(coalesce(v->>'q', '')));
    if length(x) < 2 then return jsonb_build_object('l', '[]'::jsonb); end if;
    return jsonb_build_object('l', coalesce((select jsonb_agg(to_jsonb(k)) from (
      select a.id, a.ad, a.rol, coalesce(p.nick, '') as nick, coalesce(p.foto, '') as foto
      from public.uye a left join public.profil p on p.uye = a.id
      where a.durum = 'etkin' and a.id <> u.id and (u.sahip or not a.gizli) and strpos(public.emir_sade(a.ad || ' ' || coalesce(p.nick, '')), x) > 0
      order by a.ad limit 12) k), '[]'::jsonb));
  when 'kart' then
    return coalesce((select jsonb_build_object('id', a.id, 'ad', a.ad, 'rol', a.rol, 'nick', coalesce(p.nick, ''), 'foto', coalesce(p.foto, ''))
      from public.uye a left join public.profil p on p.uye = a.id where a.id = kim and a.durum = 'etkin'
      and (yon or not a.gizli or exists (select 1 from public.ozel where (kimden = a.id and kime = u.id) or (kimden = u.id and kime = a.id)))), '{}'::jsonb);
  when 'konusmalar' then
    return jsonb_build_object('acik', acik, 'l', coalesce((select jsonb_agg(to_jsonb(k) order by k.son desc) from (
      select a.id, a.ad, a.rol, coalesce(p.nick, '') as nick, coalesce(p.foto, '') as foto, g.son, g.yeni, case when m.metin = '' then 'Dosya: ' || m.dosya_ad else m.metin end as metin, m.zaman
      from (select case when kimden = u.id then kime else kimden end as diger, max(id) as son,
              count(*) filter (where kime = u.id and not okundu) as yeni
            from public.ozel where kimden = u.id or kime = u.id group by 1) g
      join public.ozel m on m.id = g.son join public.uye a on a.id = g.diger left join public.profil p on p.uye = a.id) k), '[]'::jsonb));
  when 'mesajlar' then
    select * into t from public.uye where id = kim;
    eski := exists (select 1 from public.ozel where (kimden = u.id and kime = kim) or (kimden = kim and kime = u.id));
    if t.id is null or t.id = u.id or (t.gizli and not yon and not eski) then raise exception 'Üye bulunamadı.' using errcode = hata; end if;
    update public.ozel set okundu = true where kime = u.id and kimden = kim and not okundu;
    return jsonb_build_object('acik', acik, 'dosya', dosyali,
      'kisi', (select jsonb_build_object('id', t.id, 'ad', t.ad, 'rol', t.rol, 'nick', coalesce(p.nick, ''), 'foto', coalesce(p.foto, '')) from (select 1) s left join public.profil p on p.uye = t.id),
      'engelledim', exists (select 1 from public.engel where uye = u.id and engellenen = kim),
      'l', coalesce((select jsonb_agg(to_jsonb(m) order by m.id) from (
        select id, kimden = u.id as benim, metin, zaman, sikayet, dosya, dosya_ad from public.ozel
        where (kimden = u.id and kime = kim) or (kimden = kim and kime = u.id) order by id desc limit 100) m), '[]'::jsonb));
  when 'gonder' then
    select * into t from public.uye where id = kim and durum = 'etkin';
    if t.id is null or t.id = u.id then raise exception 'Bu üyeye mesaj gönderilemiyor.' using errcode = hata; end if;
    if not yon then
      if not acik then raise exception 'Üyeler arası mesajlaşma şu an kapalı.' using errcode = hata; end if;
      if exists (select 1 from public.engel where uye = u.id and engellenen = kim) then raise exception 'Bu üyeyi engelledin. Önce engeli kaldır.' using errcode = hata; end if;
      if exists (select 1 from public.engel where uye = kim and engellenen = u.id) then raise exception 'Bu üyeye mesaj gönderilemiyor.' using errcode = hata; end if;
    end if;
    x := left(trim(coalesce(v->>'metin', '')), 500);
    f := coalesce(v->>'dosya', '');
    if t.gizli and not yon and not exists (select 1 from public.ozel where (kimden = u.id and kime = kim) or (kimden = kim and kime = u.id)) then
      raise exception 'Bu üyeye mesaj gönderilemiyor.' using errcode = hata; end if;
    if f <> '' then
      if not dosyali and not yon then raise exception 'Dosya gönderme şu an kapalı.' using errcode = hata; end if;
      -- Dosya gönderenin kendi klasöründe gerçekten yüklenmiş olmalı.
      if split_part(f, '/', 1) <> u.id::text or not exists (select 1 from storage.objects where bucket_id = 'ek' and name = f) then raise exception 'Dosya bulunamadı.' using errcode = hata; end if;
    end if;
    if x = '' and f = '' then raise exception 'Mesaj boş olamaz.' using errcode = hata; end if;
    if not yon then
      if x ~* '(https?://|www\.|\.(com|net|org)\M)' or regexp_replace(x, '[ ().\-]', '', 'g') ~ '[0-9]{10}' then
        raise exception 'Güvenlik için mesajda bağlantı ve telefon numarası gönderilemez.' using errcode = hata; end if;
      if (select count(*) from public.ozel where kimden = u.id and zaman > simdi - 60) >= 10 then raise exception 'Çok hızlı yazıyorsun. Biraz bekle.' using errcode = hata; end if;
      if (select count(*) from public.ozel where kimden = u.id and zaman > simdi - 86400) >= 150 then raise exception 'Bugün çok mesaj gönderdin. Yarın yeniden dene.' using errcode = hata; end if;
      if x <> '' and (select count(distinct kime) from public.ozel where kimden = u.id and metin = x and kime <> kim and zaman > simdi - 3600) >= 3 then raise exception 'Aynı mesajı çok kişiye gönderemezsin.' using errcode = hata; end if;
    end if;
    insert into public.ozel (kimden, kime, metin, zaman, dosya, dosya_ad) values (u.id, kim, x, simdi, f, case when f = '' then '' else left(coalesce(v->>'dosya_ad', 'dosya'), 80) end);
    return '{}'::jsonb;
  when 'engelle' then
    if coalesce(v->>'ac', '') = '1' then delete from public.engel where uye = u.id and engellenen = kim;
    else
      if not exists (select 1 from public.uye where id = kim and id <> u.id and rol <> 'yonetici') then raise exception 'Bu üye engellenemez.' using errcode = hata; end if;
      insert into public.engel values (u.id, kim) on conflict do nothing;
    end if;
    return '{}'::jsonb;
  when 'sikayet' then
    update public.ozel set sikayet = true where id = (v->>'no')::bigint and kime = u.id;
    return '{}'::jsonb;
  else
    if not yon then raise exception 'Yetkin yok.' using errcode = 'PT403'; end if;
    if i = 'denetim' then
      return jsonb_build_object('acik', acik, 'dosya', dosyali, 'l', coalesce((select jsonb_agg(to_jsonb(k) order by k.sikayet desc, k.id desc) from (
        select m.id, a.ad as kimden, b.ad as kime, m.kimden as kimden_id, m.metin, m.zaman, m.sikayet, m.dosya, m.dosya_ad
        from public.ozel m join public.uye a on a.id = m.kimden join public.uye b on b.id = m.kime
        order by m.sikayet desc, m.id desc limit 150) k), '[]'::jsonb));
    elsif i = 'sil' then
      delete from public.ozel where id = (v->>'no')::bigint returning dosya into f;
      return jsonb_build_object('dosya', coalesce(f, ''));
    elsif i = 'dosya-ayar' then update public.ayar set dosya = coalesce(v->>'acik', '') = '1'; return '{}'::jsonb;
    elsif i = 'yetim' then
      -- Mesajı silinmiş (ya da hiç gönderilmemiş) dosyalar.
      return jsonb_build_object('l', coalesce((select jsonb_agg(name) from (select o.name from storage.objects o where o.bucket_id = 'ek' and o.created_at < now() - interval '1 hour'
        and not exists (select 1 from public.ozel m where m.dosya = o.name) limit 100) k), '[]'::jsonb));
    elsif i = 'ayar' then update public.ayar set ozel = coalesce(v->>'acik', '') = '1'; return '{}'::jsonb;
    end if;
    raise exception 'Bilinmeyen işlem.' using errcode = hata;
  end case;
end $$;
revoke all on function public.emir_sohbet(text, jsonb) from public, anon, authenticated;
grant execute on function public.emir_sohbet(text, jsonb) to authenticated;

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
               where t.durum = 'etkin' and not t.gizli order by a.created_at desc limit 1),
      'dogum', coalesce((select jsonb_agg(jsonb_build_object('id', t.id, 'rol', t.rol, 'ad', coalesce(nullif(p.nick, ''), split_part(t.ad, ' ', 1))) order by t.ad)
        from public.ek_bilgi b join public.uye t on t.id = b.uye left join public.profil p on p.uye = t.id
        where t.durum = 'etkin' and not t.gizli and b.kutlama and b.dogum is not null and (to_char(b.dogum, 'MM-DD') = to_char(bugun, 'MM-DD')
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

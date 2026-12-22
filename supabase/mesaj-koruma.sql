-- Üyeler arası mesajlaşma ve kayıtta bot / spam koruması.
-- kurulum.sql, iletisim.sql ve profil.sql'den SONRA SQL Editor'de bir kez çalıştır. Tekrar çalıştırmak güvenlidir.
alter table public.ayar add column if not exists ozel boolean not null default true;
alter table public.ayar add column if not exists koruma boolean not null default true;
create table if not exists public.ozel (id bigint generated always as identity primary key,
  kimden uuid not null references public.uye(id) on delete cascade, kime uuid not null references public.uye(id) on delete cascade,
  metin text not null, zaman bigint not null, okundu boolean not null default false, sikayet boolean not null default false);
create index if not exists ozel_kime on public.ozel (kime, okundu);
create index if not exists ozel_kimden on public.ozel (kimden, zaman);
create table if not exists public.engel (uye uuid not null references public.uye(id) on delete cascade, engellenen uuid not null references public.uye(id) on delete cascade, primary key (uye, engellenen));
-- Kayıt bulmacaları: her biri tek kullanımlık, 30 dakika geçerli.
create table if not exists public.bulmaca (kimlik text primary key, zaman bigint not null);
alter table public.ozel enable row level security;
alter table public.engel enable row level security;
alter table public.bulmaca enable row level security;
revoke all on public.ozel, public.engel, public.bulmaca from anon, authenticated;

create or replace function public.emir_sade(t text) returns text language sql immutable set search_path = '' as $$
  select translate(lower(translate(coalesce(t, ''), 'İIÇĞÖŞÜÂÎÛ', 'iıçğöşüâîû')), 'çğıöşüâîû', 'cgiosuaiu') $$;
revoke all on function public.emir_sade(text) from public, anon, authenticated;

create or replace function public.emir_sohbet(i text, v jsonb default '{}'::jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  u public.uye; t public.uye; yon boolean; kim uuid; x text; acik boolean;
  simdi bigint := extract(epoch from now())::bigint;
  hata constant text := 'P0001';
begin
  select * into u from public.uye where id = auth.uid();
  if u.id is null or u.durum <> 'etkin' then raise exception 'Üyeliğin etkin değil.' using errcode = 'PT401'; end if;
  yon := u.rol = 'yonetici';
  select ozel into acik from public.ayar;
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
      where a.durum = 'etkin' and a.id <> u.id and strpos(public.emir_sade(a.ad || ' ' || coalesce(p.nick, '')), x) > 0
      order by a.ad limit 12) k), '[]'::jsonb));
  when 'kart' then
    return coalesce((select jsonb_build_object('id', a.id, 'ad', a.ad, 'rol', a.rol, 'nick', coalesce(p.nick, ''), 'foto', coalesce(p.foto, ''))
      from public.uye a left join public.profil p on p.uye = a.id where a.id = kim and a.durum = 'etkin'), '{}'::jsonb);
  when 'konusmalar' then
    return jsonb_build_object('acik', acik, 'l', coalesce((select jsonb_agg(to_jsonb(k) order by k.son desc) from (
      select a.id, a.ad, a.rol, coalesce(p.nick, '') as nick, coalesce(p.foto, '') as foto, g.son, g.yeni, m.metin, m.zaman
      from (select case when kimden = u.id then kime else kimden end as diger, max(id) as son,
              count(*) filter (where kime = u.id and not okundu) as yeni
            from public.ozel where kimden = u.id or kime = u.id group by 1) g
      join public.ozel m on m.id = g.son join public.uye a on a.id = g.diger left join public.profil p on p.uye = a.id) k), '[]'::jsonb));
  when 'mesajlar' then
    select * into t from public.uye where id = kim;
    if t.id is null or t.id = u.id then raise exception 'Üye bulunamadı.' using errcode = hata; end if;
    update public.ozel set okundu = true where kime = u.id and kimden = kim and not okundu;
    return jsonb_build_object('acik', acik,
      'kisi', (select jsonb_build_object('id', t.id, 'ad', t.ad, 'rol', t.rol, 'nick', coalesce(p.nick, ''), 'foto', coalesce(p.foto, '')) from (select 1) s left join public.profil p on p.uye = t.id),
      'engelledim', exists (select 1 from public.engel where uye = u.id and engellenen = kim),
      'l', coalesce((select jsonb_agg(to_jsonb(m) order by m.id) from (
        select id, kimden = u.id as benim, metin, zaman, sikayet from public.ozel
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
    if x = '' then raise exception 'Mesaj boş olamaz.' using errcode = hata; end if;
    if not yon then
      if x ~* '(https?://|www\.|\.(com|net|org)\M)' or regexp_replace(x, '[ ().\-]', '', 'g') ~ '[0-9]{10}' then
        raise exception 'Güvenlik için mesajda bağlantı ve telefon numarası gönderilemez.' using errcode = hata; end if;
      if (select count(*) from public.ozel where kimden = u.id and zaman > simdi - 60) >= 10 then raise exception 'Çok hızlı yazıyorsun. Biraz bekle.' using errcode = hata; end if;
      if (select count(*) from public.ozel where kimden = u.id and zaman > simdi - 86400) >= 150 then raise exception 'Bugün çok mesaj gönderdin. Yarın yeniden dene.' using errcode = hata; end if;
      if (select count(distinct kime) from public.ozel where kimden = u.id and metin = x and kime <> kim and zaman > simdi - 3600) >= 3 then raise exception 'Aynı mesajı çok kişiye gönderemezsin.' using errcode = hata; end if;
    end if;
    insert into public.ozel (kimden, kime, metin, zaman) values (u.id, kim, x, simdi);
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
      return jsonb_build_object('acik', acik, 'l', coalesce((select jsonb_agg(to_jsonb(k) order by k.sikayet desc, k.id desc) from (
        select m.id, a.ad as kimden, b.ad as kime, m.kimden as kimden_id, m.metin, m.zaman, m.sikayet
        from public.ozel m join public.uye a on a.id = m.kimden join public.uye b on b.id = m.kime
        order by m.sikayet desc, m.id desc limit 150) k), '[]'::jsonb));
    elsif i = 'sil' then delete from public.ozel where id = (v->>'no')::bigint; return '{}'::jsonb;
    elsif i = 'ayar' then update public.ayar set ozel = coalesce(v->>'acik', '') = '1'; return '{}'::jsonb;
    end if;
    raise exception 'Bilinmeyen işlem.' using errcode = hata;
  end case;
end $$;
revoke all on function public.emir_sohbet(text, jsonb) from public, anon, authenticated;
grant execute on function public.emir_sohbet(text, jsonb) to authenticated;

-- ---- Bot koruması: kayıt olan cihaz küçük bir bulmaca çözer; sunucu çözümü denetlemeden üyelik açılmaz.
create or replace function public.emir_koruma() returns jsonb language plpgsql security definer set search_path = '' as $$
declare k text := replace(gen_random_uuid()::text, '-', ''); simdi bigint := extract(epoch from now())::bigint;
begin
  delete from public.bulmaca where zaman < simdi - 1800;
  if (select count(*) from public.bulmaca) >= 3000 then raise exception 'Şu an çok fazla istek var. Biraz sonra yeniden dene.' using errcode = 'P0001'; end if;
  insert into public.bulmaca values (k, simdi);
  return jsonb_build_object('k', k);
end $$;
revoke all on function public.emir_koruma() from public, anon, authenticated;
grant execute on function public.emir_koruma() to anon, authenticated;

create or replace function public.emir_bot_engeli() returns trigger language plpgsql security definer set search_path = '' as $$
declare m jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb); simdi bigint := extract(epoch from now())::bigint; n int;
begin
  if not coalesce((select koruma from public.ayar), false) then return new; end if;
  -- Spam seli: bir saatte en çok 60 yeni hesap.
  if (select count(*) from public.uye a join auth.users b on b.id = a.id where b.created_at > now() - interval '1 hour') >= 60 then raise exception 'emir: cok fazla kayit'; end if;
  if coalesce(m->>'bn', '') !~ '^[0-9]{1,9}$' or encode(sha256(convert_to(coalesce(m->>'bk', '') || ':' || (m->>'bn'), 'UTF8')), 'hex') not like '0000%' then raise exception 'emir: bot korumasi'; end if;
  delete from public.bulmaca where kimlik = m->>'bk' and zaman between simdi - 1800 and simdi - 3;
  get diagnostics n = row_count;
  if n = 0 then raise exception 'emir: bot korumasi'; end if;
  new.raw_user_meta_data := m - 'bk' - 'bn';
  return new;
end $$;
revoke all on function public.emir_bot_engeli() from public, anon, authenticated;
drop trigger if exists emir_bot_engeli on auth.users;
create trigger emir_bot_engeli before insert on auth.users for each row execute function public.emir_bot_engeli();
notify pgrst, 'reload schema';

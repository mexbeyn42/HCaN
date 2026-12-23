-- Nick (takma ad): her üyenin tek bir nick'i olur, listelerde nick görünür, girişte e-posta yerine nick yazılabilir.
-- Bütün diğer dosyalardan SONRA SQL Editor'de bir kez çalıştır. Tekrar çalıştırmak güvenlidir; hiçbir üye ya da bilgi silinmez.
create extension if not exists pgcrypto with schema extensions;

-- Yazım denetimi: 2-20 karakter; harf, rakam, boşluk, nokta, tire. @ olamaz ki e-posta ile karışmasın.
create or replace function public.emir_nick_uygun(n text) returns boolean language sql immutable set search_path = '' as $$
  select coalesce(n, '') ~ '^[A-Za-z0-9ÇĞİÖŞÜçğıöşüÂÎÛâîû][A-Za-z0-9ÇĞİÖŞÜçğıöşüÂÎÛâîû ._-]{1,19}$' $$;
-- Uygun ve boş bir nick bulur: istenen doluysa sonuna sayı ekler (Ali, Ali2, Ali3).
create or replace function public.emir_nick_uret(n text, p uuid) returns text language plpgsql stable security definer set search_path = '' as $$
declare k text; s int := 1; r text;
begin
  -- Sırayla: istenen, üyenin ilk adı, "Üye". Uygun olmayan harfler atılır.
  foreach r in array array[n, (select split_part(btrim(ad), ' ', 1) from public.uye where id = p), 'Üye'] loop
    k := btrim(left(btrim(regexp_replace(regexp_replace(coalesce(r, ''), '[^A-Za-z0-9ÇĞİÖŞÜçğıöşüÂÎÛâîû ._-]', '', 'g'), '\s+', ' ', 'g'), ' ._-'), 20));
    exit when public.emir_nick_uygun(k) and public.emir_sade(k) not in ('admin', 'yonetici', 'moderator');
  end loop;
  r := k;
  while exists (select 1 from public.profil where public.emir_sade(nick) = public.emir_sade(r) and uye is distinct from p) loop s := s + 1; r := btrim(left(k, 16)) || s; end loop;
  return r;
end $$;
-- Üyenin görünen adı: nick, yoksa ilk adı.
create or replace function public.emir_ad(p uuid) returns text language sql stable security definer set search_path = '' as $$
  select coalesce(nullif(f.nick, ''), split_part(btrim(t.ad), ' ', 1)) from public.uye t left join public.profil f on f.uye = t.id where t.id = p $$;

-- Şimdiye kadarki üyeler: nick'i olmayanın ilk adı nick'i olur; uygulama sahibininki HCaN. Yalnız ilk çalıştırmada yapılır.
do $$
declare x record; s uuid;
begin
  if to_regclass('public.profil_nick_tek') is not null then return; end if;
  select id into s from public.uye where sahip limit 1;
  insert into public.profil (uye) select id from public.uye on conflict do nothing;
  if s is not null then
    update public.profil set nick = '' where public.emir_sade(btrim(nick)) = 'hcan';
    update public.profil set nick = 'HCaN' where uye = s;
  end if;
  -- Önce kendi seçtiği nick'i olanlar, sonra ötekiler; aynı adlardan ilk kayıt olan adı aynen alır.
  for x in select p.uye, p.nick, t.ad from public.profil p join public.uye t on t.id = p.uye join auth.users a on a.id = t.id where p.uye is distinct from s order by (btrim(p.nick) = ''), a.created_at loop
    update public.profil set nick = '' where uye = x.uye;
    update public.profil set nick = public.emir_nick_uret(coalesce(nullif(btrim(x.nick), ''), split_part(btrim(x.ad), ' ', 1)), x.uye) where uye = x.uye;
  end loop;
end $$;
create unique index if not exists profil_nick_tek on public.profil (public.emir_sade(nick)) where nick <> '';

-- Nick kaydedilirken denetlenir; boş bırakılırsa ilk ad yazılır.
create or replace function public.emir_nick_yaz() returns trigger language plpgsql security definer set search_path = '' as $$
declare t public.uye;
begin
  new.nick := btrim(regexp_replace(coalesce(new.nick, ''), '\s+', ' ', 'g')); select * into t from public.uye where id = new.uye;
  if new.nick = '' then new.nick := public.emir_nick_uret(split_part(btrim(t.ad), ' ', 1), new.uye); return new; end if;
  if tg_op = 'UPDATE' and new.nick = old.nick then return new; end if;
  if not public.emir_nick_uygun(new.nick) then raise exception 'Nick 2-20 karakter olmalı; harf, rakam, boşluk, nokta ve tire yazılabilir.' using errcode = 'P0001'; end if;
  if t.rol <> 'yonetici' and public.emir_sade(new.nick) in ('admin', 'yonetici', 'moderator') then raise exception 'Bu nick kullanılamaz. Başka bir nick seç.' using errcode = 'P0001'; end if;
  if exists (select 1 from public.profil where public.emir_sade(nick) = public.emir_sade(new.nick) and uye <> new.uye) then raise exception 'Bu nick alınmış. Başka bir nick seç.' using errcode = 'P0001'; end if;
  return new;
end $$;
drop trigger if exists emir_nick_yaz on public.profil;
create trigger emir_nick_yaz before insert or update of nick on public.profil for each row execute function public.emir_nick_yaz();

-- Yeni üye: kayıt formunda yazdığı nick (o arada alındıysa sonuna sayı eklenir), yazmadıysa ilk adı.
create or replace function public.emir_nick_ilk() returns trigger language plpgsql security definer set search_path = '' as $$
declare n text;
begin
  if tg_op = 'INSERT' then select a.raw_user_meta_data->>'nick' into n from auth.users a where a.id = new.id;
    insert into public.profil (uye, nick) values (new.id, public.emir_nick_uret(coalesce(nullif(btrim(n), ''), split_part(btrim(new.ad), ' ', 1)), new.id)) on conflict do nothing;
  -- Yönetici profili temizlerse nick yeniden ilk ad olur. Üye silinirken bir şey yazılmaz.
  elsif exists (select 1 from public.uye where id = old.uye) then insert into public.profil (uye) values (old.uye) on conflict do nothing; end if;
  return null;
end $$;
drop trigger if exists emir_nick_ilk on public.uye;
create trigger emir_nick_ilk after insert on public.uye for each row execute function public.emir_nick_ilk();
drop trigger if exists emir_nick_geri on public.profil;
create trigger emir_nick_geri after delete on public.profil for each row execute function public.emir_nick_ilk();

-- Deneme sınırı: 10 dakikada bir nick için en çok 10 yanlış şifre, bir IP için en çok 30 yanlış şifre ve 60 nick sorgusu.
create table if not exists public.nick_deneme (anahtar text not null, zaman bigint not null);
create index if not exists nick_deneme_i on public.nick_deneme (anahtar, zaman);
alter table public.nick_deneme enable row level security;
revoke all on public.nick_deneme from anon, authenticated;

-- i = 'bos': kayıt formu için nick boş mu? i = 'gir': nick ve şifre DOĞRUYSA giriş e-postasını verir. Yanlışta neyin yanlış olduğu söylenmez.
create or replace function public.emir_nick(i text, v jsonb default '{}'::jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  k text := btrim(regexp_replace(coalesce(v->>'k', ''), '\s+', ' ', 'g')); s text := coalesce(v->>'s', ''); x text := public.emir_sade(k);
  h json; a text := ''; simdi bigint := extract(epoch from now())::bigint; kim uuid; e text; p text;
  cok constant jsonb := '{"hata":"Çok fazla deneme yapıldı. 10 dakika sonra yeniden dene ya da e-posta adresinle gir."}'; yanlis constant jsonb := '{"hata":"Nick ya da şifre yanlış."}';
begin
  begin h := nullif(current_setting('request.headers', true), '')::json; exception when others then h := null; end;
  a := left(btrim(coalesce(h->>'cf-connecting-ip', split_part(coalesce(h->>'x-forwarded-for', ''), ',', 1))), 45);
  delete from public.nick_deneme where zaman < simdi - 600;
  if i = 'bos' then
    if a <> '' then
      if (select count(*) from public.nick_deneme where anahtar = 'b:' || a) >= 60 then return cok; end if;
      insert into public.nick_deneme values ('b:' || a, simdi);
    end if;
    return jsonb_build_object('hata', case when not public.emir_nick_uygun(k) then 'Nick 2-20 karakter olmalı; harf, rakam, boşluk, nokta ve tire yazılabilir.'
      when x in ('admin', 'yonetici', 'moderator') then 'Bu nick kullanılamaz. Başka bir nick seç.'
      when exists (select 1 from public.profil where public.emir_sade(nick) = x) then 'Bu nick alınmış. Başka bir nick seç.' end);
  elsif i = 'gir' then
    if k = '' or length(k) > 90 or s = '' or length(s) > 100 then return yanlis; end if;
    -- Aynı nick için denemeler sıraya girer; aynı anda çok istekle sınır aşılamaz.
    perform pg_advisory_xact_lock(hashtext('nick:' || x));
    if (select count(*) from public.nick_deneme where anahtar = 'n:' || x) >= 10 or (a <> '' and (select count(*) from public.nick_deneme where anahtar = 'i:' || a) >= 30) then return cok; end if;
    -- Önce nick; yoksa bu adı ya da ad soyadı taşıyan tek üye.
    select uye into kim from public.profil where nick <> '' and public.emir_sade(nick) = x;
    if kim is null then select case when count(*) = 1 then (array_agg(id))[1] end into kim from public.uye where x in (public.emir_sade(btrim(ad)), public.emir_sade(split_part(btrim(ad), ' ', 1))); end if;
    select email, encrypted_password into e, p from auth.users where id = kim;
    -- Üye yoksa da şifre hesaplanır; süreden nick'in var olup olmadığı anlaşılmaz.
    if extensions.crypt(s, coalesce(nullif(p, ''), '$2a$10$CwTycUXWue0Thq9StjUM0uJ8.kzD6s1Q0Q5n6m1mQ0m1rVnq0Yy5e')) = p then return jsonb_build_object('eposta', e); end if;
    insert into public.nick_deneme values ('n:' || x, simdi); if a <> '' then insert into public.nick_deneme values ('i:' || a, simdi); end if;
    return yanlis;
  end if;
  return '{}'::jsonb;
end $$;

-- Listeler tam ad yerine nick gönderir; oturum bilgisine üyenin nick'i eklenir.
do $$
declare r record; t text; y text;
begin
  for r in select * from (values
    ('emir_benim', '''kad'', u.eposta,', '''kad'', u.eposta, ''nick'', public.emir_ad(u.id),'),
    ('emir_canli', 'select t.id, t.ad, t.rol,', 'select t.id, public.emir_ad(t.id) as ad, t.rol,'),
    ('emir_ziyaret', 'select t.id, t.ad, t.rol,', 'select t.id, public.emir_ad(t.id) as ad, t.rol,'),
    ('emir_ziyaret', '''ad'', q.ad, ''rol''', '''ad'', q.ad, ''nick'', q.ad, ''rol'''),
    ('emir_ziyaret', 'w.ad, w.rol,', 'public.emir_ad(w.id) as ad, public.emir_ad(w.id) as nick, w.rol,')) z(f, eski, yeni) loop
    select pg_get_functiondef(p.oid) into t from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname = r.f limit 1;
    y := replace(t, r.eski, r.yeni); if t is not null and y <> t and position(r.yeni in t) = 0 then execute y; end if;
  end loop;
end $$;

revoke all on function public.emir_nick_uygun(text), public.emir_nick_uret(text, uuid), public.emir_ad(uuid), public.emir_nick_yaz(), public.emir_nick_ilk(), public.emir_nick(text, jsonb) from public, anon, authenticated;
grant execute on function public.emir_nick(text, jsonb) to anon, authenticated;
notify pgrst, 'reload schema';

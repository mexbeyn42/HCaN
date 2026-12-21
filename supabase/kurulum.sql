-- EMİR veritabanı kurulumu. Supabase > SQL Editor'e bu dosyanın tamamını yapıştırıp "Run" de.
-- Tekrar çalıştırmak güvenlidir; üyeler silinmez.

create table if not exists public.uye (
  id uuid primary key references auth.users(id) on delete cascade,
  eposta text not null,
  ad text not null default '',
  rol text not null default 'ogrenci' check (rol in ('ogrenci','ebeveyn','ogretmen','yonetici')),
  durum text not null default 'bekliyor' check (durum in ('bekliyor','etkin','askida')),
  sahip boolean not null default false,
  kod text not null unique,
  son bigint not null default 0,
  ilerleme text
);
create table if not exists public.gun (uye uuid not null references public.uye(id) on delete cascade, gun date not null, sn int not null default 0, dinle int not null default 0, soru int not null default 0, primary key (uye, gun));
create table if not exists public.sonuc (id bigint generated always as identity primary key, uye uuid not null references public.uye(id) on delete cascade, kimlik text not null, ad text not null, dogru int not null, soru int not null, zaman bigint not null, unique (uye, kimlik));
create table if not exists public.bag (takipci uuid not null references public.uye(id) on delete cascade, ogrenci uuid not null references public.uye(id) on delete cascade, primary key (takipci, ogrenci));
create table if not exists public.ayar (tek boolean primary key default true check (tek), kayit boolean not null default true);
insert into public.ayar default values on conflict do nothing;

-- Tablolara doğrudan erişim yok: her şey aşağıdaki yetki denetimli "emir" işlevinden geçer.
alter table public.uye enable row level security;
alter table public.gun enable row level security;
alter table public.sonuc enable row level security;
alter table public.bag enable row level security;
alter table public.ayar enable row level security;
revoke all on public.uye, public.gun, public.sonuc, public.bag, public.ayar from anon, authenticated;

-- Kayıt olan her kullanıcıya üyelik satırı açılır (onay bekler).
create or replace function public.emir_yeni_uye() returns trigger language plpgsql security definer set search_path = '' as $$
declare r text := new.raw_user_meta_data->>'rol'; k text; h text := 'ABCDEFGHJKLMNPRSTUVYZ23456789';
begin
  if not (select kayit from public.ayar) then raise exception 'kayit kapali'; end if;
  if r is null or r not in ('ogrenci','ebeveyn','ogretmen') then r := 'ogrenci'; end if;
  loop
    select string_agg(substr(h, 1 + floor(random() * length(h))::int, 1), '') into k from generate_series(1, 6);
    exit when not exists (select 1 from public.uye where kod = k);
  end loop;
  insert into public.uye (id, eposta, ad, rol, kod) values (new.id, lower(new.email), left(trim(coalesce(new.raw_user_meta_data->>'ad', '')), 90), r, k);
  return new;
end $$;
drop trigger if exists emir_yeni_uye on auth.users;
create trigger emir_yeni_uye after insert on auth.users for each row execute function public.emir_yeni_uye();

create or replace function public.emir_benim(p uuid) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('uye', jsonb_build_object('id', u.id, 'kad', u.eposta, 'ad', u.ad, 'rol', u.rol, 'durum', u.durum, 'sahip', u.sahip,
    'kod', case when u.rol in ('ogretmen','ebeveyn') and u.durum = 'etkin' then u.kod else '' end,
    'baglar', coalesce((select jsonb_agg(jsonb_build_object('id', t.id, 'ad', t.ad, 'rol', t.rol) order by t.ad) from public.bag b join public.uye t on t.id = b.takipci where b.ogrenci = u.id), '[]'::jsonb)))
  from public.uye u where u.id = p
$$;

-- Üye satırı ve toplamları
create or replace function public.emir_ozet(p uuid[]) returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', u.id, 'kad', u.eposta, 'ad', u.ad, 'rol', u.rol,
    'durum', case when a.email_confirmed_at is null then 'dogrulama' else u.durum end, 'sahip', u.sahip, 'son', u.son,
    'sn', coalesce(g.sn, 0), 'dinle', coalesce(g.dinle, 0), 'cevap', coalesce(g.soru, 0), 'bugun', coalesce(b.sn, 0),
    'test', coalesce(t.test, 0), 'soru', coalesce(t.soru, 0), 'dogru', coalesce(t.dogru, 0))), '[]'::jsonb)
  from public.uye u join auth.users a on a.id = u.id
  left join (select uye, sum(sn) sn, sum(dinle) dinle, sum(soru) soru from public.gun group by uye) g on g.uye = u.id
  left join public.gun b on b.uye = u.id and b.gun = (now() at time zone 'Europe/Istanbul')::date
  left join (select uye, count(*) test, sum(soru) soru, sum(dogru) dogru from public.sonuc group by uye) t on t.uye = u.id
  where u.id = any(p)
$$;

create or replace function public.emir(i text, v jsonb default '{}'::jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  u public.uye; h public.uye; t public.uye;
  yon boolean; hedef uuid := nullif(v->>'id', '')::uuid;
  simdi bigint := extract(epoch from now())::bigint;
  bugun date := (now() at time zone 'Europe/Istanbul')::date;
  f bigint; sure int; dinle int; cevap int; liste uuid[]; o jsonb; x text; r text; d text;
  hata constant text := 'P0001';
begin
  if i = 'acik' then return jsonb_build_object('acik', (select kayit from public.ayar)); end if;
  select * into u from public.uye where id = auth.uid();
  if u.id is null then raise exception 'Oturumun kapanmış. Yeniden giriş yap.' using errcode = 'PT401'; end if;
  if i = 'ben' then return public.emir_benim(u.id) || jsonb_build_object('acik', (select kayit from public.ayar)); end if;
  if u.durum <> 'etkin' then raise exception 'Üyeliğin etkin değil.' using errcode = 'PT401'; end if;
  yon := u.rol = 'yonetici';

  case i
  when 'nabiz' then
    select son into f from public.uye where id = u.id for update; f := simdi - f;
    if f > 0 then update public.uye set son = simdi where id = u.id; end if;
    sure := case when f > 0 and f <= 90 and coalesce((v->>'c')::int, 0) = 1 then f else 0 end;
    dinle := greatest(0, least(90, coalesce((v->>'d')::int, 0)));
    cevap := greatest(0, least(200, coalesce((v->>'s')::int, 0)));
    if sure + dinle + cevap > 0 then
      insert into public.gun as g (uye, gun, sn, dinle, soru) values (u.id, bugun, sure, dinle, cevap)
      on conflict (uye, gun) do update set sn = g.sn + excluded.sn, dinle = g.dinle + excluded.dinle, soru = g.soru + excluded.soru;
    end if;
    return jsonb_build_object('rol', u.rol, 'durum', u.durum);
  when 'test' then
    if coalesce(v->>'k', '') !~ '^[0-9a-f]{24}$' or coalesce((v->>'n')::int, 0) not between 1 and 200 or coalesce((v->>'d')::int, -1) not between 0 and (v->>'n')::int then raise exception 'Geçersiz sonuç.' using errcode = hata; end if;
    insert into public.sonuc (uye, kimlik, ad, dogru, soru, zaman) values (u.id, v->>'k', left(coalesce(v->>'ad', ''), 60), (v->>'d')::int, (v->>'n')::int, simdi) on conflict do nothing;
  when 'ilerleme-al' then return jsonb_build_object('v', u.ilerleme);
  when 'ilerleme-yaz' then
    x := v->>'v'; if x is null or length(x) > 400000 or jsonb_typeof(x::jsonb) <> 'object' then raise exception 'Geçersiz ilerleme.' using errcode = hata; end if;
    update public.uye set ilerleme = x where id = u.id;
  when 'ozet' then return jsonb_build_object('o', public.emir_ozet(array[u.id])->0);
  when 'bagla' then
    h := u; if hedef is not null and yon then select * into h from public.uye where id = hedef; end if;
    if h.id is null or h.rol <> 'ogrenci' then raise exception 'Takip kodu yalnızca öğrenci hesabına eklenir.' using errcode = hata; end if;
    select * into t from public.uye where kod = upper(trim(coalesce(v->>'kod', ''))) and rol in ('ogretmen','ebeveyn') and durum = 'etkin';
    if t.id is null then raise exception 'Bu kod bulunamadı. Harfleri kontrol et.' using errcode = hata; end if;
    insert into public.bag values (t.id, h.id) on conflict do nothing;
    return public.emir_benim(u.id);
  when 'bag-kaldir' then delete from public.bag where takipci = hedef and ogrenci = u.id; return public.emir_benim(u.id);
  when 'hesap-sil' then
    if u.sahip then raise exception 'Bu hesap silinemez.' using errcode = hata; end if;
    delete from auth.users where id = u.id;
  when 'uyeler' then
    if yon then select array_agg(id) into liste from public.uye;
    elsif u.rol in ('ogretmen','ebeveyn') then select array_agg(ogrenci) into liste from public.bag where takipci = u.id;
    end if;
    o := public.emir_ozet(coalesce(liste, '{}'));
    if not yon then select coalesce(jsonb_agg(e || '{"kad":""}'::jsonb), '[]'::jsonb) into o from jsonb_array_elements(o) e; end if;
    return jsonb_build_object('l', o, 'simdi', simdi, 'acik', (select kayit from public.ayar));
  when 'uye' then
    if not (yon or (u.rol in ('ogretmen','ebeveyn') and exists (select 1 from public.bag where takipci = u.id and ogrenci = hedef))) then raise exception 'Bu üyeyi görme yetkin yok.' using errcode = 'PT403'; end if;
    o := public.emir_ozet(array[hedef])->0; if o is null then raise exception 'Üye bulunamadı.' using errcode = hata; end if;
    if not yon then o := o || '{"kad":""}'::jsonb; end if;
    return jsonb_build_object('uye', o, 'simdi', simdi,
      'gunler', (select jsonb_agg(jsonb_build_object('gun', bugun - k, 'sn', coalesce(g.sn, 0), 'dinle', coalesce(g.dinle, 0), 'soru', coalesce(g.soru, 0)) order by k) from generate_series(0, 6) k left join public.gun g on g.uye = hedef and g.gun = bugun - k),
      'ilerleme', (select ilerleme from public.uye where id = hedef),
      'testler', coalesce((select jsonb_agg(to_jsonb(s) order by s.id desc) from (select id, ad, dogru, soru, zaman from public.sonuc where uye = hedef order by id desc limit 20) s), '[]'::jsonb),
      'baglar', case when yon then public.emir_benim(hedef)->'uye'->'baglar' else '[]'::jsonb end);
  when 'kayit-ayar' then
    if not yon then raise exception 'Yetkin yok.' using errcode = 'PT403'; end if;
    update public.ayar set kayit = coalesce((v->>'acik')::int, 0) = 1 where tek;
    return jsonb_build_object('acik', (select kayit from public.ayar));
  when 'onay', 'uye-duzenle', 'uye-sil' then
    if not yon then raise exception 'Yetkin yok.' using errcode = 'PT403'; end if;
    select * into h from public.uye where id = hedef; if h.id is null then raise exception 'Üye bulunamadı.' using errcode = hata; end if;
    -- Sahip hesabına kimse, yönetici hesaplarına yalnızca sahip dokunabilir.
    if h.sahip or h.id = u.id or (h.rol = 'yonetici' and not u.sahip) then raise exception 'Bu hesabı değiştirme yetkin yok.' using errcode = 'PT403'; end if;
    if i = 'uye-sil' then delete from auth.users where id = h.id;
    elsif i = 'onay' then
      if h.durum <> 'bekliyor' or (select email_confirmed_at from auth.users where id = h.id) is null then raise exception 'Bu üye onay beklemiyor.' using errcode = hata; end if;
      update public.uye set durum = 'etkin' where id = h.id; return jsonb_build_object('eposta', h.eposta);
    else
      r := v->>'rol'; d := v->>'durum'; x := left(trim(coalesce(v->>'ad', '')), 90);
      if r is null or r not in ('ogrenci','ebeveyn','ogretmen','yonetici') or d is null or d not in ('bekliyor','etkin','askida') or x = '' then raise exception 'Geçersiz bilgi.' using errcode = hata; end if;
      if r = 'yonetici' and not u.sahip then raise exception 'Yönetici atama yetkisi yalnızca ana yöneticide.' using errcode = 'PT403'; end if;
      update public.uye set rol = r, durum = d, ad = x where id = h.id;
      if r <> h.rol then delete from public.bag where takipci = h.id or ogrenci = h.id; end if;
      if d = 'etkin' and h.durum = 'bekliyor' then return jsonb_build_object('eposta', h.eposta); end if;
    end if;
  else raise exception 'Bilinmeyen işlem.' using errcode = hata;
  end case;
  return '{}'::jsonb;
end $$;

-- İç işlevler dışarıdan çağrılamaz.
revoke all on function public.emir_yeni_uye(), public.emir_benim(uuid), public.emir_ozet(uuid[]), public.emir(text, jsonb) from public, anon, authenticated;
grant execute on function public.emir(text, jsonb) to anon, authenticated;
notify pgrst, 'reload schema';

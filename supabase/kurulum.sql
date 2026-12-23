-- Bilgin veritabanı: tek kurulum dosyası. Boş bir Supabase projesinde SQL Editor'e tamamını yapıştırıp Run de.
-- Kurulu veritabanında yeniden çalıştırmak güvenlidir: üyeler ve kayıtlar silinmez, işlevler bu dosyadaki haline getirilir.
create extension if not exists pgcrypto with schema extensions;
create extension if not exists http with schema extensions;

-- ==== Tablolar. Hepsi dışarıya kapalıdır; her şey yetki denetimli "emir" işlevlerinden geçer.
create table if not exists public.ayar (
  tek boolean not null default true, kayit boolean not null default true, duyuru text not null default '', ozel boolean not null default true, koruma boolean not null default true, dosya boolean not null default true, site jsonb not null default '{}'::jsonb, gizli jsonb not null default '{}'::jsonb,
  primary key (tek),
  constraint ayar_tek_check CHECK (tek));
alter table public.ayar enable row level security; revoke all on public.ayar from anon, authenticated;
-- Kayıt bulmacaları: her biri tek kullanımlık, 30 dakika geçerli.
create table if not exists public.bulmaca (
  kimlik text not null, zaman bigint not null, dogru boolean not null default false, deneme integer not null default 0,
  primary key (kimlik));
alter table public.bulmaca enable row level security; revoke all on public.bulmaca from anon, authenticated;
create table if not exists public.ek_grup (
  id serial, ad text not null, renk text not null default '#1f73b7',
  primary key (id));
alter table public.ek_grup enable row level security; revoke all on public.ek_grup from anon, authenticated;
-- ---- Konu görüntülenme sayaçları. Toplamlar hiç sıfırlanmaz; üye silinse de kalır.
create table if not exists public.goruntu (
  konu text not null, n bigint not null default 0,
  primary key (konu));
alter table public.goruntu enable row level security; revoke all on public.goruntu from anon, authenticated;
-- ---- İzinler (XenForo düzeni): Evet / Hayır / Asla
-- kim: 'ogrenci' | 'ebeveyn' | 'ogretmen' | 'ek:<ek grup no>' | 'uye:<üye no>'   l: {"masa":"hayir","mesaj_gun":20}
create table if not exists public.izin (
  kim text not null, l jsonb not null default '{}'::jsonb,
  primary key (kim));
alter table public.izin enable row level security; revoke all on public.izin from anon, authenticated;
-- Deneme sınırı: 10 dakikada bir nick için en çok 10 yanlış şifre, bir IP için en çok 30 yanlış şifre ve 60 nick sorgusu.
create table if not exists public.nick_deneme (
  anahtar text not null, zaman bigint not null);
alter table public.nick_deneme enable row level security; revoke all on public.nick_deneme from anon, authenticated;
-- Bildirim imza anahtarını işlev kendisi üretir; tarayıcıdan okunamaz.
create table if not exists public.push_ayar (
  tek boolean not null default true, genel text not null, ozel jsonb not null,
  primary key (tek),
  constraint push_ayar_tek_check CHECK (tek));
alter table public.push_ayar enable row level security; revoke all on public.push_ayar from anon, authenticated;
create table if not exists public.uye (
  id uuid not null, eposta text not null, ad text not null default '', rol text not null default 'ogrenci', durum text not null default 'bekliyor', sahip boolean not null default false, kod text not null, son bigint not null default 0, ilerleme text, gizli boolean not null default false,
  primary key (id),
  constraint uye_durum_check CHECK ((durum = ANY (ARRAY['bekliyor'::text, 'etkin'::text, 'askida'::text]))),
  constraint uye_rol_check CHECK ((rol = ANY (ARRAY['ogrenci'::text, 'ebeveyn'::text, 'ogretmen'::text, 'yonetici'::text]))),
  foreign key (id) references auth.users(id) on delete cascade,
  constraint uye_kod_key UNIQUE (kod));
alter table public.uye enable row level security; revoke all on public.uye from anon, authenticated;
create table if not exists public.bag (
  takipci uuid not null, ogrenci uuid not null, iliski text not null default '',
  primary key (takipci, ogrenci),
  foreign key (ogrenci) references public.uye(id) on delete cascade,
  foreign key (takipci) references public.uye(id) on delete cascade);
alter table public.bag enable row level security; revoke all on public.bag from anon, authenticated;
create table if not exists public.begeni (
  uye uuid not null, konu text not null,
  primary key (uye, konu),
  foreign key (uye) references public.uye(id) on delete cascade);
alter table public.begeni enable row level security; revoke all on public.begeni from anon, authenticated;
create table if not exists public.ek_bilgi (
  uye uuid not null, dogum date, memleket text not null default '', kan text not null default '', kutlama boolean not null default true,
  primary key (uye),
  foreign key (uye) references public.uye(id) on delete cascade);
alter table public.ek_bilgi enable row level security; revoke all on public.ek_bilgi from anon, authenticated;
create table if not exists public.ek_grup_uye (
  grup integer not null, uye uuid not null,
  primary key (grup, uye),
  foreign key (grup) references public.ek_grup(id) on delete cascade,
  foreign key (uye) references public.uye(id) on delete cascade);
alter table public.ek_grup_uye enable row level security; revoke all on public.ek_grup_uye from anon, authenticated;
create table if not exists public.engel (
  uye uuid not null, engellenen uuid not null,
  primary key (uye, engellenen),
  foreign key (engellenen) references public.uye(id) on delete cascade,
  foreign key (uye) references public.uye(id) on delete cascade);
alter table public.engel enable row level security; revoke all on public.engel from anon, authenticated;
create table if not exists public.giris (
  id bigint generated always as identity, uye uuid not null, zaman bigint not null, cihaz text not null, uygulama boolean not null default false, ip text not null default '', il text not null default '', ulke text not null default '',
  primary key (id),
  foreign key (uye) references public.uye(id) on delete cascade);
alter table public.giris enable row level security; revoke all on public.giris from anon, authenticated;
-- Aynı üyenin sayfayı yenileyip durması sayacı şişirmesin diye son sayılma zamanı.
create table if not exists public.goruntu_son (
  uye uuid not null, konu text not null, zaman bigint not null,
  primary key (uye, konu),
  foreign key (uye) references public.uye(id) on delete cascade);
alter table public.goruntu_son enable row level security; revoke all on public.goruntu_son from anon, authenticated;
create table if not exists public.gun (
  uye uuid not null, gun date not null, sn integer not null default 0, dinle integer not null default 0, soru integer not null default 0,
  primary key (uye, gun),
  foreign key (uye) references public.uye(id) on delete cascade);
alter table public.gun enable row level security; revoke all on public.gun from anon, authenticated;
-- Diğer dosyalardan SONRA çalıştırılır (emir_rozet_sayi ve emir_rozet burada yenilenir).
create table if not exists public.haber (
  id bigint generated always as identity, tur text not null default 'duyuru', baslik text not null, metin text not null default '', bag text not null default '', onem boolean not null default false, yazan uuid, zaman bigint not null,
  primary key (id),
  constraint haber_tur_check CHECK ((tur = ANY (ARRAY['duyuru'::text, 'konu'::text, 'etkinlik'::text, 'guncelleme'::text]))),
  foreign key (yazan) references public.uye(id) on delete set null);
alter table public.haber enable row level security; revoke all on public.haber from anon, authenticated;
create table if not exists public.haber_okur (
  uye uuid not null, son bigint not null default 0,
  primary key (uye),
  foreign key (uye) references public.uye(id) on delete cascade);
alter table public.haber_okur enable row level security; revoke all on public.haber_okur from anon, authenticated;
create table if not exists public.istek (
  id bigserial, uye uuid not null, tur text not null, metin text not null, zaman bigint not null, durum text not null default 'Yeni', cevap text not null default '',
  primary key (id),
  foreign key (uye) references public.uye(id) on delete cascade);
alter table public.istek enable row level security; revoke all on public.istek from anon, authenticated;
create table if not exists public.mesaj (
  id bigint generated always as identity, uye uuid not null, yonetimden boolean not null, metin text not null, zaman bigint not null, okundu boolean not null default false,
  primary key (id),
  foreign key (uye) references public.uye(id) on delete cascade);
alter table public.mesaj enable row level security; revoke all on public.mesaj from anon, authenticated;
-- Üyenin o an baktığı sayfanın adresi (mesaj içeriği tutulmaz).
create table if not exists public.nerede (
  uye uuid not null, sayfa text not null default '', zaman bigint not null,
  primary key (uye),
  foreign key (uye) references public.uye(id) on delete cascade);
alter table public.nerede enable row level security; revoke all on public.nerede from anon, authenticated;
create table if not exists public.ozel (
  id bigint generated always as identity, kimden uuid not null, kime uuid not null, metin text not null, zaman bigint not null, okundu boolean not null default false, sikayet boolean not null default false, dosya text not null default '', dosya_ad text not null default '',
  primary key (id),
  foreign key (kimden) references public.uye(id) on delete cascade,
  foreign key (kime) references public.uye(id) on delete cascade);
alter table public.ozel enable row level security; revoke all on public.ozel from anon, authenticated;
create table if not exists public.panel_kayit (
  id bigint generated always as identity, uye uuid, zaman bigint not null, ne text not null,
  primary key (id),
  foreign key (uye) references public.uye(id) on delete set null);
alter table public.panel_kayit enable row level security; revoke all on public.panel_kayit from anon, authenticated;
create table if not exists public.profil (
  uye uuid not null, nick text not null default '', sube text not null default '', ders text not null default '', hedef text not null default '', hakkinda text not null default '', foto text not null default '',
  primary key (uye),
  foreign key (uye) references public.uye(id) on delete cascade);
alter table public.profil enable row level security; revoke all on public.profil from anon, authenticated;
-- Ardından supabase/functions/bildir/index.ts dosyasını "bildir" adlı Edge Function olarak yayınla.
create table if not exists public.push_abone (
  adres text not null, uye uuid not null, zaman bigint not null, son bigint not null default 0,
  primary key (adres),
  foreign key (uye) references public.uye(id) on delete cascade);
alter table public.push_abone add column if not exists plan bigint[] not null default '{}';
alter table public.push_ayar add column if not exists jeton text not null default replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '');
alter table public.push_abone enable row level security; revoke all on public.push_abone from anon, authenticated;
create table if not exists public.sonuc (
  id bigint generated always as identity, uye uuid not null, kimlik text not null, ad text not null, dogru integer not null, soru integer not null, zaman bigint not null,
  primary key (id),
  foreign key (uye) references public.uye(id) on delete cascade,
  constraint sonuc_uye_kimlik_key UNIQUE (uye, kimlik));
alter table public.sonuc enable row level security; revoke all on public.sonuc from anon, authenticated;
create table if not exists public.sure (
  uye uuid not null, sn bigint not null default 0, son bigint not null default 0,
  primary key (uye),
  foreign key (uye) references public.uye(id) on delete cascade);
alter table public.sure enable row level security; revoke all on public.sure from anon, authenticated;
-- ---- Ziyaretler: kim (üye ya da ziyaretçi) hangi sayfada, bugün kaç tekil kişi geldi
-- Üye günde bir satırdır; ziyaretçi, cihazdaki rastgele numarayla sayılır. IP 2 gün, satır 90 gün saklanır.
create table if not exists public.tekil (
  gun date not null, kimlik text not null, uye uuid, aygit text not null default '', ilk bigint not null, son bigint not null, hit integer not null default 1, sayfa text not null default '', cihaz text not null default 'web', bot text not null default '', ip text not null default '', say boolean not null default true,
  primary key (gun, kimlik),
  foreign key (uye) references public.uye(id) on delete cascade);
alter table public.tekil enable row level security; revoke all on public.tekil from anon, authenticated;
-- Ziyaretçi: giriş yapmamış cihazın rastgele numarası. Kişisel bilgi tutulmaz, 3 dakika sonra silinir.
create table if not exists public.ziyaret (
  kimlik text not null, son bigint not null,
  primary key (kimlik));
alter table public.ziyaret enable row level security; revoke all on public.ziyaret from anon, authenticated;
insert into public.ayar default values on conflict do nothing;

-- ==== İşlevler (birbirini çağıran işlevler hangi sırada olursa olsun kurulsun)
set local check_function_bodies = off;
create or replace function public.emir_sade(t text) returns text language sql immutable set search_path = '' as $function$
  select translate(lower(translate(coalesce(t, ''), 'İIÇĞÖŞÜÂÎÛ', 'iıçğöşüâîû')), 'çğıöşüâîû', 'cgiosuaiu') $function$;
revoke all on function public.emir_sade(text) from public, anon, authenticated;
create or replace function public.emir(i text, v jsonb default '{}'::jsonb) returns jsonb language plpgsql security definer set search_path = '' as $function$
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
end $function$;
revoke all on function public.emir(text, jsonb) from public, anon, authenticated; grant execute on function public.emir(text, jsonb) to anon, authenticated;
-- Üyenin görünen adı: nick, yoksa ilk adı.
create or replace function public.emir_ad(p uuid) returns text language sql stable security definer set search_path = '' as $function$
  select coalesce(nullif(f.nick, ''), split_part(btrim(t.ad), ' ', 1)) from public.uye t left join public.profil f on f.uye = t.id where t.id = p $function$;
revoke all on function public.emir_ad(uuid) from public, anon, authenticated;
-- ---- Profilde bağlı aile ve öğretmenler (öğrencide anne / baba / öğretmen, velide ve öğretmende öğrenciler)
create or replace function public.emir_aile(i text, v jsonb default '{}'::jsonb) returns jsonb language plpgsql security definer set search_path = '' as $function$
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
end $function$;
revoke all on function public.emir_aile(text, jsonb) from public, anon, authenticated; grant execute on function public.emir_aile(text, jsonb) to authenticated;
create or replace function public.emir_alan(i text default 'al'::text, v jsonb default '{}'::jsonb) returns jsonb language plpgsql stable security definer set search_path = '' as $function$
begin
  if not public.emir_yonetici_mi() then raise exception 'Yetkin yok.' using errcode = 'PT403'; end if;
  return jsonb_build_object(
    'vt', (select sum(pg_catalog.pg_database_size(d.oid)) from pg_catalog.pg_database d where d.datallowconn),
    'tablo', coalesce((select jsonb_agg(to_jsonb(z)) from (
      select n.nspname || '.' || c.relname as ad, pg_catalog.pg_total_relation_size(c.oid) as b, coalesce(s.n_live_tup, 0) as n, coalesce(s.n_dead_tup, 0) as olu
      from pg_catalog.pg_class c join pg_catalog.pg_namespace n on n.oid = c.relnamespace left join pg_catalog.pg_stat_all_tables s on s.relid = c.oid
      where c.relkind = 'r' and n.nspname in ('public', 'auth', 'storage', 'cron', 'net', 'realtime') order by 2 desc limit 60) z), '[]'::jsonb),
    'dosya', (select jsonb_build_object('n', count(*), 'b', coalesce(sum((o.metadata->>'size')::bigint), 0)) from storage.objects o),
    -- Mesajı silinmiş ya da hiç gönderilmemiş dosyalar (silme listesini emir_sohbet 'yetim' verir).
    'bos', (select jsonb_build_object('n', count(*), 'b', coalesce(sum((o.metadata->>'size')::bigint), 0)) from storage.objects o
      where o.bucket_id = 'ek' and o.created_at < now() - interval '1 hour' and not exists (select 1 from public.ozel m where m.dosya = o.name)));
end $function$;
revoke all on function public.emir_alan(text, jsonb) from public, anon, authenticated; grant execute on function public.emir_alan(text, jsonb) to authenticated;
create or replace function public.emir_ayar(i text, v jsonb default '{}'::jsonb) returns jsonb language plpgsql security definer set search_path = '' as $function$
declare u public.uye; a public.ayar; s jsonb; k text;
begin
  select * into a from public.ayar limit 1;
  select * into u from public.uye where id = auth.uid();
  if i = 'al' then -- giriş ekranı da okur; gizli anahtar asla gönderilmez
    return jsonb_build_object('site', a.site, 'kayit', a.kayit,
      'bot', case when coalesce(a.gizli->>'g', '') <> '' then coalesce(a.site->>'g', '') else '' end,
      'benim', case when u.id is not null then public.emir_izinlerim(u.id) end);
  end if;
  if u.id is null or u.durum <> 'etkin' then raise exception 'Üyeliğin etkin değil.' using errcode = 'PT401'; end if;
  if u.rol <> 'yonetici' then raise exception 'Yetkin yok.' using errcode = 'PT403'; end if;
  if i = 'site' then
    s := '{}'::jsonb;
    foreach k in array array['baslik','metin','bakimyazi'] loop
      if v ? k then s := s || jsonb_build_object(k, left(trim(coalesce(v->>k, '')), case k when 'baslik' then 90 else 600 end)); end if;
    end loop;
    if v ? 'bakim' then s := s || jsonb_build_object('bakim', v->>'bakim' = '1'); end if;
    update public.ayar set site = site || s;
  elsif i = 'bot' then
    if coalesce(v->>'g', '') = '' then
      update public.ayar set site = site - 'g', gizli = gizli - 'g';
    else
      if (v->>'g') !~ '^[A-Za-z0-9_-]{30,60}$' or coalesce(v->>'s', '') !~ '^[A-Za-z0-9_-]{30,60}$' or v->>'g' = v->>'s' then raise exception 'İki anahtarı da Google sayfasından eksiksiz kopyala.' using errcode = 'P0001'; end if;
      update public.ayar set site = site || jsonb_build_object('g', v->>'g'), gizli = gizli || jsonb_build_object('g', v->>'s');
    end if;
  elsif i = 'bot-gec' then -- yöneticinin panelden eklediği üye
    update public.bulmaca set dogru = true where kimlik = v->>'k';
  else raise exception 'Bilinmeyen işlem.' using errcode = 'P0001'; end if;
  return '{}'::jsonb;
end $function$;
revoke all on function public.emir_ayar(text, jsonb) from public, anon, authenticated; grant execute on function public.emir_ayar(text, jsonb) to anon, authenticated;
create or replace function public.emir_bag(i text, v jsonb default '{}'::jsonb) returns jsonb language plpgsql security definer set search_path = '' as $function$
declare
  u public.uye; o public.uye; t public.uye; kim uuid := nullif(v->>'id', '')::uuid; x text := coalesce(v->>'iliski', '');
  hata constant text := 'P0001';
begin
  select * into u from public.uye where id = auth.uid();
  if u.id is null or u.durum <> 'etkin' or u.rol <> 'yonetici' then raise exception 'Yetkin yok.' using errcode = 'PT403'; end if;
  if i = 'liste' then
    return jsonb_build_object('l', coalesce((select jsonb_agg(jsonb_build_object('takipci', a.id, 'tad', a.ad, 'trol', a.rol, 'ogrenci', s.id, 'oad', s.ad, 'iliski', b.iliski) order by a.ad, s.ad)
      from public.bag b join public.uye a on a.id = b.takipci join public.uye s on s.id = b.ogrenci where b.takipci = kim or b.ogrenci = kim), '[]'::jsonb));
  end if;
  select * into o from public.uye where id = nullif(v->>'ogrenci', '')::uuid;
  select * into t from public.uye where id = nullif(v->>'takipci', '')::uuid;
  if i = 'kaldir' then delete from public.bag where takipci = t.id and ogrenci = o.id; return '{}'::jsonb; end if;
  if i <> 'ekle' then raise exception 'Bilinmeyen işlem.' using errcode = hata; end if;
  if o.id is null or o.rol <> 'ogrenci' then raise exception 'Bağlanacak öğrenci bulunamadı.' using errcode = hata; end if;
  if t.id is null or t.rol = 'ogrenci' then raise exception 'Takip eden kişi veli, öğretmen ya da yönetici olmalı.' using errcode = hata; end if;
  if t.durum <> 'etkin' then raise exception 'Önce bu kişinin üyeliğini onayla.' using errcode = hata; end if;
  if x not in ('Anne','Baba','Öğretmen','Diğer yakını') then raise exception 'Kim olduğunu seç.' using errcode = hata; end if;
  insert into public.bag (takipci, ogrenci, iliski) values (t.id, o.id, x) on conflict (takipci, ogrenci) do update set iliski = excluded.iliski;
  return '{}'::jsonb;
end $function$;
revoke all on function public.emir_bag(text, jsonb) from public, anon, authenticated; grant execute on function public.emir_bag(text, jsonb) to authenticated;
create or replace function public.emir_begeni(i text, v jsonb default '{}'::jsonb) returns jsonb language plpgsql security definer set search_path = '' as $function$
declare u public.uye; k text := coalesce(v->>'konu', '');
begin
  select * into u from public.uye where id = auth.uid();
  if u.id is null or u.durum <> 'etkin' then raise exception 'Üyeliğin etkin değil.' using errcode = 'PT401'; end if;
  if k ~ '^[a-z0-9_-]{1,60}$' then
    if i = 'begen' and (select count(*) from public.begeni where uye = u.id) < 1000 then insert into public.begeni values (u.id, k) on conflict do nothing;
    elsif i = 'geri' then delete from public.begeni where uye = u.id and konu = k; end if;
  end if;
  return jsonb_build_object(
    'l', coalesce((select jsonb_object_agg(konu, n) from (select konu, count(*) n from public.begeni group by konu) x), '{}'::jsonb),
    'ben', coalesce((select jsonb_agg(konu) from public.begeni where uye = u.id), '[]'::jsonb));
end $function$;
revoke all on function public.emir_begeni(text, jsonb) from public, anon, authenticated; grant execute on function public.emir_begeni(text, jsonb) to authenticated;
-- Öğrencinin Hesabım sayfasında yakınlık da görünsün.
create or replace function public.emir_benim(p uuid) returns jsonb language sql stable security definer set search_path = '' as $function$
  select jsonb_build_object('uye', jsonb_build_object('id', u.id, 'kad', u.eposta, 'nick', public.emir_ad(u.id), 'ad', u.ad, 'rol', u.rol, 'durum', u.durum, 'sahip', u.sahip,
    'kod', case when u.rol in ('ogretmen','ebeveyn') and u.durum = 'etkin' then u.kod else '' end,
    'baglar', coalesce((select jsonb_agg(jsonb_build_object('id', t.id, 'ad', t.ad, 'rol', t.rol, 'iliski', b.iliski) order by t.ad) from public.bag b join public.uye t on t.id = b.takipci where b.ogrenci = u.id), '[]'::jsonb)))
  from public.uye u where u.id = p
$function$;
revoke all on function public.emir_benim(uuid) from public, anon, authenticated;
-- Üyenin cihazını kaydeder. "plan": iftar, kandil ve bayram haberinin saatleri (yazıları ve üyenin yeri sunucuya gelmez).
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
revoke all on function public.emir_bildirim(text, jsonb) from public, anon, authenticated; grant execute on function public.emir_bildirim(text, jsonb) to authenticated;
-- ---- Google reCAPTCHA: işareti sunucu Google'a sorar; onaylanan bulmaca kayıtta bir kez kullanılır.
create or replace function public.emir_bot(k text, t text) returns jsonb language plpgsql security definer set search_path = '' as $function$
declare s text; c text;
begin
  select gizli->>'g' into s from public.ayar limit 1;
  if coalesce(s, '') = '' then return '{"tamam":true}'::jsonb; end if;
  if coalesce(t, '') !~ '^[A-Za-z0-9_-]+$' or length(t) not between 20 and 6000 then raise exception 'Robot olmadığını göster.' using errcode = 'P0001'; end if;
  -- Her bulmacayla en çok 3 kez sorulabilir.
  update public.bulmaca set deneme = deneme + 1 where kimlik = k and not dogru and deneme < 3 and zaman > extract(epoch from now())::bigint - 1800;
  if not found then raise exception 'Doğrulamanın süresi doldu. Sayfayı yenile.' using errcode = 'P0001'; end if;
  begin
    perform extensions.http_set_curlopt('CURLOPT_TIMEOUT_MSEC', '5000');
    select content into c from extensions.http_post('https://www.google.com/recaptcha/api/siteverify', 'secret=' || s || '&response=' || t, 'application/x-www-form-urlencoded');
  exception when others then raise exception 'Google doğrulamasına ulaşılamadı. Biraz sonra yeniden dene.' using errcode = 'P0001'; end;
  if coalesce((c::jsonb->>'success')::boolean, false) then update public.bulmaca set dogru = true where kimlik = k; return '{"tamam":true}'::jsonb; end if;
  return '{"tamam":false}'::jsonb;
end $function$;
revoke all on function public.emir_bot(text, text) from public, anon, authenticated; grant execute on function public.emir_bot(text, text) to anon, authenticated;
create or replace function public.emir_bot_adi(ua text) returns text language sql immutable set search_path = '' as $function$
  select coalesce((select ad from (values ('googlebot|google-inspection|googleother|lighthouse', 'Google'), ('bingbot|bingpreview', 'Bing'), ('yandex', 'Yandex'), ('applebot', 'Apple'), ('duckduck', 'DuckDuckGo'),
    ('gptbot|chatgpt|oai-search', 'OpenAI'), ('claudebot|claude-|anthropic', 'Claude'), ('perplexity', 'Perplexity'), ('facebookexternal|meta-external', 'Meta'), ('pinterest', 'Pinterest'), ('petalbot', 'Petal'), ('ahrefs|semrush|dotbot|mj12', 'SEO robotu'),
    ('bot\M|crawl|spider|slurp|headless|preview|python-|curl/|wget', 'Robot')) b(kalip, ad) where lower(coalesce(ua, '')) ~ b.kalip limit 1), '') $function$;
revoke all on function public.emir_bot_adi(text) from public, anon, authenticated;
create or replace function public.emir_bot_engeli() returns trigger language plpgsql security definer set search_path = '' as $function$
declare m jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb); simdi bigint := extract(epoch from now())::bigint; g boolean; n int;
begin
  select coalesce(gizli->>'g', '') <> '' into g from public.ayar limit 1;
  if not coalesce((select koruma from public.ayar), false) and not g then return new; end if;
  if (select count(*) from public.uye a join auth.users b on b.id = a.id where b.created_at > now() - interval '1 hour') >= 60 then raise exception 'emir: cok fazla kayit'; end if;
  if coalesce(m->>'bn', '') !~ '^[0-9]{1,9}$' or encode(sha256(convert_to(coalesce(m->>'bk', '') || ':' || (m->>'bn'), 'UTF8')), 'hex') not like '0000%' then raise exception 'emir: bot korumasi'; end if;
  delete from public.bulmaca where kimlik = m->>'bk' and zaman between simdi - 1800 and simdi - 3 and (dogru or not g);
  get diagnostics n = row_count;
  if n = 0 then raise exception 'emir: bot korumasi'; end if;
  new.raw_user_meta_data := m - 'bk' - 'bn';
  return new;
end $function$;
revoke all on function public.emir_bot_engeli() from public, anon, authenticated;
create or replace function public.emir_canli() returns jsonb language plpgsql security definer set search_path = '' as $function$
declare u public.uye; yon boolean; simdi bigint := extract(epoch from now())::bigint;
begin
  select * into u from public.uye where id = auth.uid();
  if u.id is null or u.durum <> 'etkin' then raise exception 'Üyeliğin etkin değil.' using errcode = 'PT401'; end if;
  yon := u.rol = 'yonetici';
  -- Gizlenen üyeyi yalnızca sahip görür. Toplam süre yalnızca yöneticiye gider. Mesaj içeriği hiç gitmez.
  return jsonb_build_object('simdi', simdi, 'l', coalesce((select jsonb_agg(to_jsonb(k) order by k.son desc) from (
      select t.id, public.emir_ad(t.id) as ad, t.rol, coalesce(p.nick, '') as nick, coalesce(p.foto, '') as foto, coalesce(n.sayfa, '') as sayfa,
        greatest(t.son, coalesce(s.son, 0), coalesce(n.zaman, 0)) as son, case when yon then coalesce(s.sn, 0) end as sn
      from public.uye t left join public.sure s on s.uye = t.id left join public.nerede n on n.uye = t.id left join public.profil p on p.uye = t.id
      where t.durum = 'etkin' and (u.sahip or not t.gizli or t.id = u.id) and greatest(t.son, coalesce(s.son, 0), coalesce(n.zaman, 0)) > simdi - 150) k), '[]'::jsonb),
    'ziyaretci', (select count(*) from public.ziyaret where son > simdi - 180));
end $function$;
revoke all on function public.emir_canli() from public, anon, authenticated; grant execute on function public.emir_canli() to authenticated;
create or replace function public.emir_ek(i text, v jsonb default '{}'::jsonb) returns jsonb language plpgsql security definer set search_path = '' as $function$
declare
  u public.uye; yon boolean; hedef uuid := nullif(v->>'id', '')::uuid; x text;
  simdi bigint := extract(epoch from now())::bigint;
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
  else raise exception 'Bilinmeyen işlem.' using errcode = hata;
  end case;
end $function$;
revoke all on function public.emir_ek(text, jsonb) from public, anon, authenticated; grant execute on function public.emir_ek(text, jsonb) to authenticated;
-- Açma: yükleyen, mesajın alıcısı ve yönetici.
create or replace function public.emir_ek_gor(yol text) returns boolean language sql stable security definer set search_path = '' as $function$
  select exists (select 1 from public.uye u where u.id = auth.uid() and u.durum = 'etkin'
    and (u.rol = 'yonetici' or split_part(yol, '/', 1) = u.id::text or exists (select 1 from public.ozel m where m.dosya = yol and m.kime = u.id))) $function$;
revoke all on function public.emir_ek_gor(text) from public, anon, authenticated; grant execute on function public.emir_ek_gor(text) to authenticated;
-- Yükleme: yalnızca etkin üye, kendi klasörüne, günde en çok 20 dosya.
create or replace function public.emir_ek_yukle(yol text) returns boolean language sql security definer set search_path = '' as $function$
  select exists (select 1 from public.uye u, public.ayar a where u.id = auth.uid() and u.durum = 'etkin'
      and (u.rol = 'yonetici' or (a.ozel and a.dosya)))
    and yol ~ ('^' || auth.uid()::text || '/[0-9a-f]{24}\.(jpg|png|webp|gif|pdf)$')
    and (select count(*) from storage.objects o where o.bucket_id = 'ek' and split_part(o.name, '/', 1) = auth.uid()::text and o.created_at > now() - interval '1 day') < 20 $function$;
revoke all on function public.emir_ek_yukle(text) from public, anon, authenticated; grant execute on function public.emir_ek_yukle(text) to authenticated;
create or replace function public.emir_foto(v jsonb default '{}'::jsonb) returns jsonb language plpgsql stable security definer set search_path = '' as $function$
declare u public.uye;
begin
  select * into u from public.uye where id = auth.uid() and durum = 'etkin';
  if u.id is null then raise exception 'Üyeliğin etkin değil.' using errcode = 'PT401'; end if;
  if jsonb_typeof(v->'l') is distinct from 'array' then return '{}'::jsonb; end if;
  return coalesce((select jsonb_object_agg(p.uye, p.foto) from public.profil p join public.uye t on t.id = p.uye
    where p.foto <> '' and t.durum = 'etkin' and (not t.gizli or u.sahip or t.id = u.id)
      and p.uye::text in (select q.x from jsonb_array_elements_text(v->'l') with ordinality q(x, n) where q.n <= 40)), '{}'::jsonb);
end $function$;
revoke all on function public.emir_foto(jsonb) from public, anon, authenticated; grant execute on function public.emir_foto(jsonb) to authenticated;
create or replace function public.emir_giris(i text, v jsonb default '{}'::jsonb) returns jsonb language plpgsql security definer set search_path = '' as $function$
declare
  u public.uye; s public.giris; h json; a text := ''; c text; p boolean; simdi bigint := extract(epoch from now())::bigint;
begin
  select * into u from public.uye where id = auth.uid();
  if u.id is null or u.durum <> 'etkin' then raise exception 'Üyeliğin etkin değil.' using errcode = 'PT401'; end if;
  if i = 'yaz' then
    -- IP adresi tarayıcının söylediği değil, sunucuya gelen istektir.
    begin h := nullif(current_setting('request.headers', true), '')::json; exception when others then h := null; end;
    a := left(trim(coalesce(h->>'cf-connecting-ip', split_part(coalesce(h->>'x-forwarded-for', ''), ',', 1))), 45);
    c := case when v->>'cihaz' in ('android','ios','windows','mac','linux') then v->>'cihaz' else 'web' end;
    p := coalesce(v->>'uygulama', '') = '1';
    select * into s from public.giris where uye = u.id order by id desc limit 1;
    if s.id is not null and s.cihaz = c and s.uygulama = p and s.ip = a and s.zaman > simdi - 21600 then
      update public.giris set zaman = simdi, il = coalesce(nullif(left(v->>'il', 60), ''), il), ulke = coalesce(nullif(left(v->>'ulke', 60), ''), ulke) where id = s.id;
    else
      insert into public.giris (uye, zaman, cihaz, uygulama, ip, il, ulke) values (u.id, simdi, c, p, a, left(coalesce(v->>'il', ''), 60), left(coalesce(v->>'ulke', ''), 60));
      delete from public.giris where uye = u.id and id not in (select id from public.giris where uye = u.id order by id desc limit 30);
    end if;
    return '{}'::jsonb;
  end if;
  -- Kayıtları yalnızca yönetici görür.
  if u.rol <> 'yonetici' then raise exception 'Yetkin yok.' using errcode = 'PT403'; end if;
  if i = 'son' then
    return jsonb_build_object('l', coalesce((select jsonb_agg(to_jsonb(k)) from (select distinct on (uye) uye, zaman, cihaz, uygulama, ip, il, ulke from public.giris order by uye, id desc) k), '[]'::jsonb));
  elsif i = 'gecmis' then
    return jsonb_build_object('l', coalesce((select jsonb_agg(to_jsonb(k) order by k.zaman desc) from (select zaman, cihaz, uygulama, ip, il, ulke from public.giris where uye = nullif(v->>'id', '')::uuid order by id desc limit 30) k), '[]'::jsonb));
  end if;
  raise exception 'Bilinmeyen işlem.' using errcode = 'P0001';
end $function$;
revoke all on function public.emir_giris(text, jsonb) from public, anon, authenticated; grant execute on function public.emir_giris(text, jsonb) to authenticated;
create or replace function public.emir_goruntu(i text, v jsonb default '{}'::jsonb) returns jsonb language plpgsql security definer set search_path = '' as $function$
declare u public.uye; k text := coalesce(v->>'konu', ''); simdi bigint := extract(epoch from now())::bigint; yeni int;
begin
  select * into u from public.uye where id = auth.uid();
  if u.id is null or u.durum <> 'etkin' then raise exception 'Üyeliğin etkin değil.' using errcode = 'PT401'; end if;
  if i = 'say' and k ~ '^[a-z0-9_-]{1,60}$' and (exists (select 1 from public.goruntu where konu = k) or (select count(*) from public.goruntu) < 2000) then
    insert into public.goruntu_son as s (uye, konu, zaman) values (u.id, k, simdi)
    on conflict (uye, konu) do update set zaman = simdi where s.zaman <= simdi - 60;
    get diagnostics yeni = row_count;
    if yeni > 0 then insert into public.goruntu as g (konu, n) values (k, 1) on conflict (konu) do update set n = g.n + 1; end if;
  end if;
  return jsonb_build_object('l', coalesce((select jsonb_object_agg(konu, n) from public.goruntu), '{}'::jsonb));
end $function$;
revoke all on function public.emir_goruntu(text, jsonb) from public, anon, authenticated; grant execute on function public.emir_goruntu(text, jsonb) to authenticated;
create or replace function public.emir_haber(i text, v jsonb default '{}'::jsonb) returns jsonb language plpgsql security definer set search_path = '' as $function$
declare
  u public.uye; hata constant text := 'P0001'; b text; m text; g text; t text; n bigint; yon boolean;
begin
  select * into u from public.uye where id = auth.uid();
  if u.id is null or u.durum <> 'etkin' then raise exception 'Üyeliğin etkin değil.' using errcode = 'PT401'; end if;
  yon := public.emir_izin(u.id, 'haber_yaz');
  if i = 'liste' then
    return jsonb_build_object('okundu', coalesce((select son from public.haber_okur where uye = u.id), 0),
      'l', coalesce((select jsonb_agg(to_jsonb(k) order by k.id desc) from (
        select h.id, h.tur, h.baslik, h.metin, h.bag, h.onem, h.zaman, coalesce(y.ad, 'Yönetici') as ad,
          case when yon then (select count(*) from public.haber_okur o where o.son >= h.id) end as goren
        from public.haber h left join public.uye y on y.id = h.yazan order by h.id desc limit 50) k), '[]'::jsonb));
  elsif i = 'okudum' then
    -- Var olmayan bir numara gelecekteki bildirimleri okunmuş saydırmasın.
    n := least(coalesce(nullif(v->>'id', '')::bigint, 0), coalesce((select max(id) from public.haber), 0));
    insert into public.haber_okur (uye, son) values (u.id, n) on conflict (uye) do update set son = greatest(public.haber_okur.son, excluded.son);
    return '{}'::jsonb;
  end if;
  if not yon then raise exception 'Yetkin yok.' using errcode = 'PT403'; end if;
  if i = 'sil' then delete from public.haber where id = nullif(v->>'id', '')::bigint; return '{}'::jsonb; end if;
  if i <> 'yaz' then raise exception 'Bilinmeyen işlem.' using errcode = hata; end if;
  b := left(trim(coalesce(v->>'baslik', '')), 100); m := left(trim(coalesce(v->>'metin', '')), 6000); g := coalesce(v->>'bag', ''); t := coalesce(v->>'tur', 'duyuru');
  if b = '' then raise exception 'Başlık yaz.' using errcode = hata; end if;
  if t not in ('duyuru','konu','etkinlik','guncelleme') then t := 'duyuru'; end if;
  if g !~ '^[A-Za-z0-9_-]{0,60}$' then g := ''; end if;
  n := nullif(v->>'id', '')::bigint;
  if n is null then
    insert into public.haber (tur, baslik, metin, bag, onem, yazan, zaman) values (t, b, m, g, coalesce(v->>'onem', '') = '1', u.id, extract(epoch from now())::bigint) returning id into n;
  else
    update public.haber set tur = t, baslik = b, metin = m, bag = g, onem = coalesce(v->>'onem', '') = '1' where id = n;
    if not found then raise exception 'Bildirim bulunamadı.' using errcode = hata; end if;
  end if;
  return jsonb_build_object('id', n);
end $function$;
revoke all on function public.emir_haber(text, jsonb) from public, anon, authenticated; grant execute on function public.emir_haber(text, jsonb) to authenticated;
create or replace function public.emir_istek(i text, v jsonb default '{}'::jsonb) returns jsonb language plpgsql security definer set search_path = '' as $function$
declare
  u public.uye; yon boolean; x text; no bigint := nullif(v->>'no', '')::bigint;
  simdi bigint := extract(epoch from now())::bigint; hata constant text := 'P0001';
begin
  select * into u from public.uye where id = auth.uid();
  if u.id is null or u.durum <> 'etkin' then raise exception 'Üyeliğin etkin değil.' using errcode = 'PT401'; end if;
  yon := public.emir_izin(u.id, 'istek_cevap');
  if i = 'liste' then
    return jsonb_build_object('l', coalesce((select jsonb_agg(to_jsonb(k) order by k.id desc) from (
      select s.id, s.tur, s.metin, s.zaman, s.durum, s.cevap, t.id as uye, t.ad, t.rol from public.istek s join public.uye t on t.id = s.uye
      where yon or s.uye = u.id order by s.id desc limit 200) k), '[]'::jsonb));
  elsif i = 'gonder' then
    x := btrim(coalesce(v->>'metin', ''));
    if length(x) < 5 or length(x) > 600 then raise exception 'İsteğin 5 ile 600 harf arasında olsun.' using errcode = hata; end if;
    if coalesce(v->>'tur', '') not in ('Yeni konu ya da soru', 'Uygulama özelliği', 'Hata bildirimi', 'Diğer') then raise exception 'İstek türünü seç.' using errcode = hata; end if;
    if (select count(*) from public.istek where uye = u.id and zaman > simdi - 86400) >= 5 then raise exception 'Bir günde en çok 5 istek gönderebilirsin.' using errcode = hata; end if;
    insert into public.istek (uye, tur, metin, zaman) values (u.id, v->>'tur', x, simdi);
  elsif i = 'cevapla' then
    if not yon then raise exception 'Yetkin yok.' using errcode = 'PT403'; end if;
    if coalesce(v->>'durum', '') not in ('Yeni', 'İnceleniyor', 'Yapılacak', 'Yapıldı', 'Yapılmayacak') then raise exception 'Durumu seç.' using errcode = hata; end if;
    update public.istek set durum = v->>'durum', cevap = left(btrim(coalesce(v->>'cevap', '')), 600) where id = no;
  elsif i = 'sil' then
    delete from public.istek where id = no and (yon or (uye = u.id and durum = 'Yeni'));
  else raise exception 'Bilinmeyen işlem.' using errcode = hata;
  end if;
  return '{}'::jsonb;
end $function$;
revoke all on function public.emir_istek(text, jsonb) from public, anon, authenticated; grant execute on function public.emir_istek(text, jsonb) to authenticated;
-- Asla her şeyi yener; sonra Evet; hiçbiri yoksa Hayır. Yöneticiye her şey açıktır.
create or replace function public.emir_izin(p uuid, b text) returns boolean language sql stable security definer set search_path = '' as $function$
  select coalesce((select u.rol = 'yonetici' or (select not bool_or(d = 'asla') and bool_or(d = 'evet') from (
      select coalesce(k.l->>b, case when k.sira > 0 or b in ('ziyaret_gor','haber_yaz','istek_cevap') then 'hayir' else 'evet' end) as d from public.emir_izin_kaynak(p) k) x)
    from public.uye u where u.id = p), false) $function$;
revoke all on function public.emir_izin(uuid, text) from public, anon, authenticated;
-- Üyenin izinleri hangi listelerden geliyor? sira 0: üyelik türü, 1: ek gruplar, 2: üyeye özel
create or replace function public.emir_izin_kaynak(p uuid) returns TABLE(sira integer, l jsonb) language sql stable security definer set search_path = '' as $function$
  select 0, coalesce(i.l, '{}'::jsonb) from public.uye u left join public.izin i on i.kim = u.rol where u.id = p
  union all select 1, coalesce(i.l, '{}'::jsonb) from public.ek_grup_uye g left join public.izin i on i.kim = 'ek:' || g.grup where g.uye = p
  union all select 2, i.l from public.izin i where i.kim = 'uye:' || p $function$;
revoke all on function public.emir_izin_kaynak(uuid) from public, anon, authenticated;
-- Gelen listeden yalnız bilinen izinleri ve geçerli değerleri bırakır.
create or replace function public.emir_izin_sec(j jsonb) returns jsonb language sql stable set search_path = '' as $function$
  select coalesce(jsonb_object_agg(k, d), '{}'::jsonb) from jsonb_each(case when jsonb_typeof(j) = 'object' then j else '{}'::jsonb end) x(k, d)
  where ((k in ('masa','oyun','oda','kitaplar','harita','sozluk','sor','deneme','sohbet','rehber','istek','tarih','canli','ziyaret_gor','haber_yaz','istek_cevap') or k ~ '^oyun-[a-z0-9]{2,20}$') and d in ('"evet"','"hayir"','"asla"'))
     or (k in ('mesaj_gun','istek_gun','oyun_dk') and jsonb_typeof(d) = 'number' and d::text ~ '^(-1|[0-9]{1,4})$') $function$;
revoke all on function public.emir_izin_sec(jsonb) from public, anon, authenticated;
-- Üyenin uygulamasına giden özet
create or replace function public.emir_izinlerim(p uuid) returns jsonb language sql stable security definer set search_path = '' as $function$
  select jsonb_build_object(
    'kapali', coalesce((select jsonb_agg(distinct a) from public.emir_izin_kaynak(p) k cross join lateral jsonb_object_keys(k.l) a
      where a not in ('ziyaret_gor','haber_yaz','istek_cevap','mesaj_gun','istek_gun','oyun_dk') and not public.emir_izin(p, a)), '[]'::jsonb),
    'yetki', coalesce((select jsonb_agg(a) from unnest(array['ziyaret_gor','haber_yaz','istek_cevap']) a where public.emir_izin(p, a)), '[]'::jsonb),
    'sinir', jsonb_strip_nulls(jsonb_build_object('mesaj_gun', public.emir_sinir(p, 'mesaj_gun'), 'istek_gun', public.emir_sinir(p, 'istek_gun'), 'oyun_dk', public.emir_sinir(p, 'oyun_dk')))) $function$;
revoke all on function public.emir_izinlerim(uuid) from public, anon, authenticated;
create or replace function public.emir_kapali(p uuid, b text) returns boolean language sql stable security definer set search_path = '' as $function$
  select exists (select 1 from public.uye where id = p) and not public.emir_izin(p, b) $function$;
revoke all on function public.emir_kapali(uuid, text) from public, anon, authenticated;
-- ---- Kapalı bölüm ve günlük sınır sunucuda da uygulanır (mesaj, istek)
create or replace function public.emir_kapali_yazma() returns trigger language plpgsql security definer set search_path = '' as $function$
declare p uuid := auth.uid(); n int; s int; bas bigint := extract(epoch from date_trunc('day', now() at time zone 'Europe/Istanbul') at time zone 'Europe/Istanbul')::bigint;
begin
  if public.emir_kapali(p, tg_argv[0]) then raise exception 'Bu bölüm sana kapalı. Yöneticiye sorabilirsin.' using errcode = 'P0001'; end if;
  s := public.emir_sinir(p, tg_argv[1]);
  if s is not null then
    if tg_table_name = 'ozel' then select count(*) into n from public.ozel where kimden = p and zaman >= bas; else select count(*) into n from public.istek where uye = p and zaman >= bas; end if;
    if n >= s then raise exception 'Bugünkü sınırına ulaştın (%). Yarın yeniden yazabilirsin.', s using errcode = 'P0001'; end if;
  end if;
  return new;
end $function$;
revoke all on function public.emir_kapali_yazma() from public, anon, authenticated;
-- ---- Bot koruması: kayıt olan cihaz küçük bir bulmaca çözer; sunucu çözümü denetlemeden üyelik açılmaz.
create or replace function public.emir_koruma() returns jsonb language plpgsql security definer set search_path = '' as $function$
declare k text := replace(gen_random_uuid()::text, '-', ''); simdi bigint := extract(epoch from now())::bigint;
begin
  delete from public.bulmaca where zaman < simdi - 1800;
  if (select count(*) from public.bulmaca) >= 3000 then raise exception 'Şu an çok fazla istek var. Biraz sonra yeniden dene.' using errcode = 'P0001'; end if;
  insert into public.bulmaca values (k, simdi);
  return jsonb_build_object('k', k);
end $function$;
revoke all on function public.emir_koruma() from public, anon, authenticated; grant execute on function public.emir_koruma() to anon, authenticated;
-- i = 'bos': kayıt formu için nick boş mu? i = 'gir': nick ve şifre DOĞRUYSA giriş e-postasını verir. Yanlışta neyin yanlış olduğu söylenmez.
create or replace function public.emir_nick(i text, v jsonb default '{}'::jsonb) returns jsonb language plpgsql security definer set search_path = '' as $function$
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
end $function$;
revoke all on function public.emir_nick(text, jsonb) from public, anon, authenticated; grant execute on function public.emir_nick(text, jsonb) to anon, authenticated;
-- Yeni üye: kayıt formunda yazdığı nick (o arada alındıysa sonuna sayı eklenir), yazmadıysa ilk adı.
create or replace function public.emir_nick_ilk() returns trigger language plpgsql security definer set search_path = '' as $function$
declare n text;
begin
  if tg_op = 'INSERT' then select a.raw_user_meta_data->>'nick' into n from auth.users a where a.id = new.id;
    insert into public.profil (uye, nick) values (new.id, public.emir_nick_uret(coalesce(nullif(btrim(n), ''), split_part(btrim(new.ad), ' ', 1)), new.id)) on conflict do nothing;
  -- Yönetici profili temizlerse nick yeniden ilk ad olur. Üye silinirken bir şey yazılmaz.
  elsif exists (select 1 from public.uye where id = old.uye) then insert into public.profil (uye) values (old.uye) on conflict do nothing; end if;
  return null;
end $function$;
revoke all on function public.emir_nick_ilk() from public, anon, authenticated;
-- Uygun ve boş bir nick bulur: istenen doluysa sonuna sayı ekler (Ali, Ali2, Ali3).
create or replace function public.emir_nick_uret(n text, p uuid) returns text language plpgsql stable security definer set search_path = '' as $function$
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
end $function$;
revoke all on function public.emir_nick_uret(text, uuid) from public, anon, authenticated;
-- Yazım denetimi: 2-20 karakter; harf, rakam, boşluk, nokta, tire. @ olamaz ki e-posta ile karışmasın.
create or replace function public.emir_nick_uygun(n text) returns boolean language sql immutable set search_path = '' as $function$
  select coalesce(n, '') ~ '^[A-Za-z0-9ÇĞİÖŞÜçğıöşüÂÎÛâîû][A-Za-z0-9ÇĞİÖŞÜçğıöşüÂÎÛâîû ._-]{1,19}$' $function$;
revoke all on function public.emir_nick_uygun(text) from public, anon, authenticated;
-- Nick kaydedilirken denetlenir; boş bırakılırsa ilk ad yazılır.
create or replace function public.emir_nick_yaz() returns trigger language plpgsql security definer set search_path = '' as $function$
declare t public.uye;
begin
  new.nick := btrim(regexp_replace(coalesce(new.nick, ''), '\s+', ' ', 'g')); select * into t from public.uye where id = new.uye;
  if new.nick = '' then new.nick := public.emir_nick_uret(split_part(btrim(t.ad), ' ', 1), new.uye); return new; end if;
  if tg_op = 'UPDATE' and new.nick = old.nick then return new; end if;
  if not public.emir_nick_uygun(new.nick) then raise exception 'Nick 2-20 karakter olmalı; harf, rakam, boşluk, nokta ve tire yazılabilir.' using errcode = 'P0001'; end if;
  if t.rol <> 'yonetici' and public.emir_sade(new.nick) in ('admin', 'yonetici', 'moderator') then raise exception 'Bu nick kullanılamaz. Başka bir nick seç.' using errcode = 'P0001'; end if;
  if exists (select 1 from public.profil where public.emir_sade(nick) = public.emir_sade(new.nick) and uye <> new.uye) then raise exception 'Bu nick alınmış. Başka bir nick seç.' using errcode = 'P0001'; end if;
  return new;
end $function$;
revoke all on function public.emir_nick_yaz() from public, anon, authenticated;
-- Üye satırı ve toplamları
create or replace function public.emir_ozet(p uuid[]) returns jsonb language sql stable security definer set search_path = '' as $function$
  select coalesce(jsonb_agg(jsonb_build_object('id', u.id, 'kad', u.eposta, 'ad', u.ad, 'rol', u.rol,
    'durum', case when a.email_confirmed_at is null then 'dogrulama' else u.durum end, 'sahip', u.sahip, 'son', u.son,
    'sn', coalesce(g.sn, 0), 'dinle', coalesce(g.dinle, 0), 'cevap', coalesce(g.soru, 0), 'bugun', coalesce(b.sn, 0),
    'test', coalesce(t.test, 0), 'soru', coalesce(t.soru, 0), 'dogru', coalesce(t.dogru, 0))), '[]'::jsonb)
  from public.uye u join auth.users a on a.id = u.id
  left join (select uye, sum(sn) sn, sum(dinle) dinle, sum(soru) soru from public.gun group by uye) g on g.uye = u.id
  left join public.gun b on b.uye = u.id and b.gun = (now() at time zone 'Europe/Istanbul')::date
  left join (select uye, count(*) test, sum(soru) soru, sum(dogru) dogru from public.sonuc group by uye) t on t.uye = u.id
  where u.id = any(p)
$function$;
revoke all on function public.emir_ozet(uuid[]) from public, anon, authenticated;
-- Yönetici paneli: izinler, ek gruplar, işlem kayıtları. Yalnız yönetici çağırabilir.
create or replace function public.emir_panel(i text, v jsonb default '{}'::jsonb) returns jsonb language plpgsql security definer set search_path = '' as $function$
declare u public.uye; k text := coalesce(v->>'kim', ''); x text; n int; m uuid; simdi bigint := extract(epoch from now())::bigint; hata constant text := 'P0001';
begin
  select * into u from public.uye where id = auth.uid();
  if u.id is null or u.durum <> 'etkin' then raise exception 'Üyeliğin etkin değil.' using errcode = 'PT401'; end if;
  if u.rol <> 'yonetici' then raise exception 'Yetkin yok.' using errcode = 'PT403'; end if;
  if i = 'izin-yaz' then
    if k like 'uye:%' then
      select ad into x from public.uye where 'uye:' || id = k and rol <> 'yonetici';
      if x is null then raise exception 'Bu üyenin izinleri değiştirilemez.' using errcode = hata; end if;
    elsif k like 'ek:%' then
      select ad into x from public.ek_grup where 'ek:' || id = k;
      if x is null then raise exception 'Grup bulunamadı.' using errcode = hata; end if;
    elsif k in ('ogrenci','ebeveyn','ogretmen') then x := case k when 'ogrenci' then 'Öğrenci' when 'ebeveyn' then 'Veli' else 'Öğretmen' end;
    else raise exception 'Grup bulunamadı.' using errcode = hata; end if;
    insert into public.izin values (k, public.emir_izin_sec(v->'l')) on conflict (kim) do update set l = excluded.l;
    x := x || ' izinleri değişti';
  elsif i = 'grup-yaz' then
    x := left(btrim(coalesce(v->>'ad', '')), 40); n := nullif(v->>'id', '')::int;
    if x = '' then raise exception 'Grubun adını yaz.' using errcode = hata; end if;
    if coalesce(v->>'renk', '') !~ '^#[0-9a-fA-F]{6}$' then raise exception 'Rengi seç.' using errcode = hata; end if;
    if n is null then
      if (select count(*) from public.ek_grup) >= 30 then raise exception 'En çok 30 ek grup açılabilir.' using errcode = hata; end if;
      insert into public.ek_grup (ad, renk) values (x, v->>'renk'); x := 'Grup açıldı: ' || x;
    else update public.ek_grup set ad = x, renk = v->>'renk' where id = n; x := 'Grup düzenlendi: ' || x; end if;
  elsif i = 'grup-sil' then
    n := nullif(v->>'id', '')::int;
    delete from public.ek_grup where id = n returning 'Grup silindi: ' || ad into x;
    if x is null then raise exception 'Grup bulunamadı.' using errcode = hata; end if;
    delete from public.izin where kim = 'ek:' || n;
  elsif i = 'uye-grup' then
    select id, ad into m, x from public.uye where id = nullif(v->>'id', '')::uuid;
    if m is null then raise exception 'Üye bulunamadı.' using errcode = hata; end if;
    delete from public.ek_grup_uye where uye = m;
    insert into public.ek_grup_uye select g.id, m from public.ek_grup g where coalesce(v->'l', '[]'::jsonb) @> to_jsonb(g.id);
    x := x || ' ek grupları değişti';
  elsif i <> 'al' then raise exception 'Bilinmeyen işlem.' using errcode = hata; end if;
  if x is not null then
    insert into public.panel_kayit (uye, zaman, ne) values (u.id, simdi, x);
    delete from public.panel_kayit where id <= (select max(id) - 500 from public.panel_kayit);
  end if;
  return jsonb_build_object(
    'izin', coalesce((select jsonb_object_agg(kim, l) from public.izin where l <> '{}'::jsonb), '{}'::jsonb),
    'grup', coalesce((select jsonb_agg(jsonb_build_object('id', g.id, 'ad', g.ad, 'renk', g.renk, 'uye', coalesce((select jsonb_agg(q.uye) from public.ek_grup_uye q where q.grup = g.id), '[]'::jsonb)) order by g.id) from public.ek_grup g), '[]'::jsonb),
    'kayit', coalesce((select jsonb_agg(to_jsonb(z)) from (select p.zaman, p.ne, coalesce(t.ad, 'Silinmiş üye') as ad from public.panel_kayit p left join public.uye t on t.id = p.uye order by p.id desc limit 100) z), '[]'::jsonb));
end $function$;
revoke all on function public.emir_panel(text, jsonb) from public, anon, authenticated; grant execute on function public.emir_panel(text, jsonb) to authenticated;
create or replace function public.emir_profil(i text, v jsonb default '{}'::jsonb) returns jsonb language plpgsql security definer set search_path = '' as $function$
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
end $function$;
revoke all on function public.emir_profil(text, jsonb) from public, anon, authenticated; grant execute on function public.emir_profil(text, jsonb) to authenticated;
-- Telefon bildirimi: yeni kayıt olan (onay bekleyen) üye, yöneticilere bildirim gönderebilir.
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
revoke all on function public.emir_push(text, jsonb) from public, anon, authenticated; grant execute on function public.emir_push(text, jsonb) to service_role;
create or replace function public.emir_rehber(i text, v jsonb default '{}'::jsonb) returns jsonb language plpgsql security definer set search_path = '' as $function$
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
end $function$;
revoke all on function public.emir_rehber(text, jsonb) from public, anon, authenticated; grant execute on function public.emir_rehber(text, jsonb) to authenticated;
create or replace function public.emir_rozet(i text, v jsonb default '{}'::jsonb) returns jsonb language plpgsql security definer set search_path = '' as $function$
declare u public.uye; kim uuid;
begin
  select * into u from public.uye where id = auth.uid();
  if u.id is null or u.durum <> 'etkin' then raise exception 'Üyeliğin etkin değil.' using errcode = 'PT401'; end if;
  if i = 'hepsi' then
    -- Herkes yalnızca puanı görür; çalışma ayrıntıları gönderilmez.
    return jsonb_build_object('l', coalesce((select jsonb_agg(jsonb_build_object('id', t.id, 'rol', t.rol, 'sahip', t.sahip,
      'puan', (s->>'sn')::bigint / 60 + (s->>'dinle')::bigint / 60 + (s->>'cevap')::bigint + (s->>'test')::bigint * 20 + (s->>'konu')::bigint * 10 + (s->>'gun')::bigint * 15 + (s->>'oyun')::bigint * 2 + (s->>'galip')::bigint * 5))
      from public.uye t cross join lateral public.emir_rozet_sayi(t.id) s where t.durum = 'etkin'), '[]'::jsonb));
  end if;
  kim := coalesce(nullif(v->>'id', '')::uuid, u.id);
  if not (kim = u.id or u.rol = 'yonetici' or exists (select 1 from public.bag where takipci = u.id and ogrenci = kim)) then
    raise exception 'Bu bilgileri görme yetkin yok.' using errcode = 'PT403'; end if;
  return public.emir_rozet_sayi(kim);
end $function$;
revoke all on function public.emir_rozet(text, jsonb) from public, anon, authenticated; grant execute on function public.emir_rozet(text, jsonb) to authenticated;
-- Rozet için sayılar.
create or replace function public.emir_rozet_sayi(p uuid) returns jsonb language plpgsql stable security definer set search_path = '' as $function$
declare u public.uye; k int := 0; o jsonb; oyun int := 0; galip int := 0; cesit int := 0;
begin
  select * into u from public.uye where id = p;
  if u.id is null then return '{}'::jsonb; end if;
  begin
    select count(*) into k from jsonb_each(coalesce(nullif(u.ilerleme, '')::jsonb->'t', '{}'::jsonb)) t where coalesce(t.value->>'o', '') not in ('', '0', 'false');
  exception when others then k := 0; end;
  begin
    o := nullif(u.ilerleme, '')::jsonb->'oy';
    oyun := least(greatest(coalesce((o->>'n')::numeric, 0), 0), 5000)::int;
    galip := least(greatest(coalesce((o->>'g')::numeric, 0), 0), oyun)::int;
    cesit := least(coalesce(jsonb_array_length(o->'l'), 0), 60);
  exception when others then oyun := 0; galip := 0; cesit := 0; end;
  return jsonb_build_object('rol', u.rol, 'sahip', u.sahip, 'konu', k, 'oyun', oyun, 'galip', galip, 'cesit', cesit,
    'sn', (select coalesce(sum(sn), 0) from public.gun where uye = p),
    'dinle', (select coalesce(sum(dinle), 0) from public.gun where uye = p),
    'cevap', (select coalesce(sum(soru), 0) from public.gun where uye = p),
    'gun', (select count(*) from public.gun where uye = p),
    'test', (select count(*) from public.sonuc where uye = p),
    'bag', (select count(*) from public.bag where takipci = p or ogrenci = p));
end $function$;
revoke all on function public.emir_rozet_sayi(uuid) from public, anon, authenticated;
create or replace function public.emir_sayac(i text, v jsonb default '{}'::jsonb) returns jsonb language plpgsql security definer set search_path = '' as $function$
declare
  u public.uye; kim uuid; k text := coalesce(v->>'k', '');
  simdi bigint := extract(epoch from now())::bigint;
begin
  select * into u from public.uye where id = auth.uid() and durum = 'etkin';
  delete from public.ziyaret where son < simdi - 180;
  if i = 'nabiz' then
    if u.id is null then
      if k ~ '^[0-9a-f]{32}$' and (exists (select 1 from public.ziyaret where kimlik = k) or (select count(*) from public.ziyaret) < 1000) then
        insert into public.ziyaret values (k, simdi) on conflict (kimlik) do update set son = simdi;
      end if;
      return '{}'::jsonb;
    end if;
    delete from public.ziyaret where kimlik = k;
    -- Süreyi sunucu ölçer: iki nabız arası en çok 90 saniye sayılır, açık sekme sayısı süreyi artırmaz.
    insert into public.sure as s (uye, sn, son) values (u.id, 0, simdi)
    on conflict (uye) do update set
      sn = s.sn + case when coalesce(v->>'c', '') = '1' and simdi - s.son between 1 and 90 then simdi - s.son else 0 end,
      son = simdi;
  end if;
  if u.id is null then raise exception 'Oturumun kapanmış. Yeniden giriş yap.' using errcode = 'PT401'; end if;
  if i = 'sure' then
    kim := coalesce(nullif(v->>'id', '')::uuid, u.id);
    if not (kim = u.id or u.rol = 'yonetici' or exists (select 1 from public.bag where takipci = u.id and ogrenci = kim)) then raise exception 'Bu üyeyi görme yetkin yok.' using errcode = 'PT403'; end if;
    return jsonb_build_object('sn', coalesce((select sn from public.sure where uye = kim), 0));
  end if;
  -- Üyelere yalnızca sayılar gösterilir, isim gösterilmez.
  return jsonb_build_object(
    'uye', (select count(*) from public.uye where durum = 'etkin'),
    'cevrim', (select count(*) from public.uye t left join public.sure s on s.uye = t.id where t.durum = 'etkin' and greatest(t.son, coalesce(s.son, 0)) > simdi - 150),
    'ziyaretci', (select count(*) from public.ziyaret),
    'test', (select count(*) from public.sonuc));
end $function$;
revoke all on function public.emir_sayac(text, jsonb) from public, anon, authenticated; grant execute on function public.emir_sayac(text, jsonb) to anon, authenticated;
-- Günlük sınır: üyeye özel sayı varsa o, yoksa grupların en yükseği. null ya da -1: sınırsız.
create or replace function public.emir_sinir(p uuid, b text) returns integer language sql stable security definer set search_path = '' as $function$
  select nullif(coalesce((select (k.l->>b)::int from public.emir_izin_kaynak(p) k where k.sira = 2 and k.l ? b),
    (select case when bool_or(n = -1) then -1 else max(n) end from (select coalesce((k.l->>b)::int, -1) as n from public.emir_izin_kaynak(p) k where k.sira = 0 or (k.sira = 1 and k.l ? b)) x)), -1)
  from public.uye u where u.id = p and u.rol <> 'yonetici' $function$;
revoke all on function public.emir_sinir(uuid, text) from public, anon, authenticated;
create or replace function public.emir_sohbet(i text, v jsonb default '{}'::jsonb) returns jsonb language plpgsql security definer set search_path = '' as $function$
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
end $function$;
revoke all on function public.emir_sohbet(text, jsonb) from public, anon, authenticated; grant execute on function public.emir_sohbet(text, jsonb) to authenticated;
create or replace function public.emir_sosyal(i text, v jsonb default '{}'::jsonb) returns jsonb language plpgsql security definer set search_path = '' as $function$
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
  else raise exception 'Bilinmeyen işlem.' using errcode = hata;
  end case;
end $function$;
revoke all on function public.emir_sosyal(text, jsonb) from public, anon, authenticated; grant execute on function public.emir_sosyal(text, jsonb) to authenticated;
create or replace function public.emir_sunucu(i text default 'al'::text, v jsonb default '{}'::jsonb) returns jsonb language plpgsql stable security definer set search_path = '' as $function$
declare s bigint := extract(epoch from now())::bigint; g int[] := array[1, 7, 30];
begin
  if not public.emir_yonetici_mi() then raise exception 'Yetkin yok.' using errcode = 'PT403'; end if;
  return jsonb_build_object(
    'vt', (select sum(pg_catalog.pg_database_size(d.oid)) from pg_catalog.pg_database d where d.datallowconn),
    'tablo', (select jsonb_agg(to_jsonb(z)) from (select n.nspname || '.' || c.relname as ad, pg_catalog.pg_total_relation_size(c.oid) as b from pg_catalog.pg_class c join pg_catalog.pg_namespace n on n.oid = c.relnamespace
      where c.relkind = 'r' and n.nspname in ('public', 'auth', 'storage') order by 2 desc limit 10) z),
    'dosya', (select jsonb_build_object('n', count(*), 'b', coalesce(sum((o.metadata->>'size')::bigint), 0)) from storage.objects o),
    'surum', current_setting('server_version'), 'baslama', extract(epoch from pg_catalog.pg_postmaster_start_time())::bigint,
    'bagli', (select count(*) from pg_catalog.pg_stat_activity), 'enbagli', current_setting('max_connections')::int,
    'isabet', (select round(100.0 * sum(blks_hit) / nullif(sum(blks_hit + blks_read), 0), 1) from pg_catalog.pg_stat_database),
    'olay', jsonb_build_object(
      'giris', (select jsonb_agg((select count(*) from public.giris t where t.zaman > s - x * 86400)) from unnest(g) x),
      'kayit', (select jsonb_agg((select count(*) from auth.users t where t.created_at > now() - make_interval(days => x))) from unnest(g) x),
      'islem', (select jsonb_agg((select count(*) from public.panel_kayit t where t.zaman > s - x * 86400)) from unnest(g) x),
      'mesaj', (select jsonb_agg((select count(*) from public.ozel t where t.zaman > s - x * 86400)) from unnest(g) x),
      'sikayet', (select jsonb_agg((select count(*) from public.ozel t where t.sikayet and t.zaman > s - x * 86400)) from unnest(g) x),
      'istek', (select jsonb_agg((select count(*) from public.istek t where t.zaman > s - x * 86400)) from unnest(g) x)));
end $function$;
revoke all on function public.emir_sunucu(text, jsonb) from public, anon, authenticated; grant execute on function public.emir_sunucu(text, jsonb) to authenticated;
-- v.l verilirse yalnız seçilen bölümler silinir; verilmezse hepsi.
create or replace function public.emir_temizlik(i text default 'say'::text, v jsonb default '{}'::jsonb) returns jsonb language plpgsql security definer set search_path = '' as $function$
declare
  s bigint := extract(epoch from now())::bigint; b date := (now() at time zone 'Europe/Istanbul')::date; r record; n bigint; y bigint; top bigint := 0; l jsonb := '[]'::jsonb;
begin
  if not public.emir_yonetici_mi() then raise exception 'Yetkin yok.' using errcode = 'PT403'; end if;
  if i not in ('say', 'sil') then raise exception 'Bilinmeyen işlem.' using errcode = 'P0001'; end if;
  -- Üyelere, derslere, mesajlara ve test sonuçlarına dokunan bir satır bu listede yoktur.
  for r in select * from (values
    ('bulmaca', 'Süresi dolmuş kayıt soruları', 'public.bulmaca', format('zaman < %s', s - 1800)),
    ('robot', '7 günden eski robot ziyaretleri', 'public.tekil', format('bot <> '''' and gun < %L::date', b - 7)),
    ('ziyaret', '90 günden eski ziyaret kayıtları', 'public.tekil', format('gun < %L::date', b - 90)),
    ('sayac', 'Eski çevrim içi sayaçları', 'public.ziyaret', format('son < %s', s - 86400)),
    ('goruntu', '7 günden eski sayfa açma izleri', 'public.goruntu_son', format('zaman < %s', s - 604800)),
    ('gunluk', '30 günden eski oturum günlüğü', 'auth.audit_log_entries', 'created_at < now() - interval ''30 days'''),
    ('anahtar', 'İptal edilmiş eski oturum anahtarları', 'auth.refresh_tokens', 'revoked and updated_at < now() - interval ''30 days'''),
    ('yarim', 'Yarım kalmış eski girişler', 'auth.flow_state', 'created_at < now() - interval ''7 days'''),
    ('is', 'Zamanlanmış iş günlüğü', 'cron.job_run_details', 'end_time < now() - interval ''7 days''')) t(k, ad, tablo, kosul)
  loop
    continue when to_regclass(r.tablo) is null or (i = 'sil' and jsonb_typeof(v->'l') = 'array' and not v->'l' ? r.k);
    -- Yetki verilmeyen bir sistem tablosu ötekileri durdurmaz.
    begin
      execute format('select count(*), coalesce(sum(pg_catalog.pg_column_size(t.*)), 0) from %s t where %s', r.tablo, r.kosul) into n, y;
      if i = 'sil' and n > 0 then execute format('delete from %s where %s', r.tablo, r.kosul); get diagnostics n = row_count; end if;
    exception when insufficient_privilege or undefined_column or undefined_table then continue; end;
    top := top + n; l := l || jsonb_build_object('k', r.k, 'ad', r.ad, 'n', n, 'b', y);
  end loop;
  if i = 'sil' and top > 0 then insert into public.panel_kayit (uye, zaman, ne) values (auth.uid(), s, 'Artık veriler temizlendi: ' || top || ' kayıt'); end if;
  return jsonb_build_object('l', l, 'n', top);
end $function$;
revoke all on function public.emir_temizlik(text, jsonb) from public, anon, authenticated; grant execute on function public.emir_temizlik(text, jsonb) to authenticated;
create or replace function public.emir_uye(i text, v jsonb default '{}'::jsonb) returns jsonb language plpgsql security definer set search_path = '' as $function$
declare
  u public.uye; h public.uye; f text; e text; k text; d date;
  hata constant text := 'P0001';
begin
  select * into u from public.uye where id = auth.uid();
  if u.id is null or u.durum <> 'etkin' then raise exception 'Oturumun kapanmış. Yeniden giriş yap.' using errcode = 'PT401'; end if;
  if u.rol <> 'yonetici' then raise exception 'Yetkin yok.' using errcode = 'PT403'; end if;
  select * into h from public.uye where id = nullif(v->>'id', '')::uuid;
  if h.id is null then raise exception 'Üye bulunamadı.' using errcode = hata; end if;
  -- Sahip hesabını yalnızca kendisi, yönetici hesaplarını yalnızca sahip (ya da hesabın kendisi) değiştirir.
  if h.id <> u.id and (h.sahip or (h.rol = 'yonetici' and not u.sahip)) then raise exception 'Bu hesabı değiştirme yetkin yok.' using errcode = 'PT403'; end if;
  if i = 'al' then
    return jsonb_build_object(
      'profil', coalesce((select to_jsonb(p) - 'uye' from public.profil p where p.uye = h.id), '{}'::jsonb),
      'ek', coalesce((select to_jsonb(b) - 'uye' from public.ek_bilgi b where b.uye = h.id), '{}'::jsonb));
  elsif i = 'profil' then
    f := coalesce(v->>'foto', '');
    if f <> '' and (length(f) > 90000 or f !~ '^data:image/jpeg;base64,[A-Za-z0-9+/=]+$') then raise exception 'Resim uygun değil. Başka bir resim seç.' using errcode = hata; end if;
    insert into public.profil (uye, nick, sube, ders, hedef, hakkinda, foto) values (h.id,
      left(trim(coalesce(v->>'nick', '')), 20), left(trim(coalesce(v->>'sube', '')), 10), left(trim(coalesce(v->>'ders', '')), 40),
      left(trim(coalesce(v->>'hedef', '')), 120), left(trim(coalesce(v->>'hakkinda', '')), 300), f)
    on conflict (uye) do update set nick = excluded.nick, sube = excluded.sube, ders = excluded.ders, hedef = excluded.hedef, hakkinda = excluded.hakkinda, foto = excluded.foto;
  elsif i = 'ek' then
    begin d := nullif(v->>'dogum', '')::date; exception when others then raise exception 'Doğum tarihi geçersiz.' using errcode = hata; end;
    if d is not null and (d < date '1920-01-01' or d > current_date) then raise exception 'Doğum tarihi geçersiz.' using errcode = hata; end if;
    k := coalesce(v->>'kan', '');
    if k not in ('', 'A Rh+', 'A Rh-', 'B Rh+', 'B Rh-', 'AB Rh+', 'AB Rh-', '0 Rh+', '0 Rh-') then raise exception 'Kan grubu geçersiz.' using errcode = hata; end if;
    insert into public.ek_bilgi (uye, dogum, memleket, kan, kutlama) values (h.id, d, left(trim(coalesce(v->>'memleket', '')), 40), k, coalesce(v->>'kutlama', '') = '1')
    on conflict (uye) do update set dogum = excluded.dogum, memleket = excluded.memleket, kan = excluded.kan, kutlama = excluded.kutlama;
  elsif i = 'eposta' then
    e := lower(trim(coalesce(v->>'eposta', '')));
    if length(e) > 100 or e !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then raise exception 'E-posta adresi geçersiz.' using errcode = hata; end if;
    if exists (select 1 from auth.users where lower(email) = e and id <> h.id) then raise exception 'Bu e-posta başka bir hesapta kayıtlı.' using errcode = hata; end if;
    update auth.users set email = e, email_confirmed_at = coalesce(email_confirmed_at, now()), updated_at = now() where id = h.id;
    update auth.identities set identity_data = identity_data || jsonb_build_object('email', e), updated_at = now() where user_id = h.id and provider = 'email';
    update public.uye set eposta = e where id = h.id;
  else raise exception 'Bilinmeyen işlem.' using errcode = hata;
  end if;
  return '{}'::jsonb;
end $function$;
revoke all on function public.emir_uye(text, jsonb) from public, anon, authenticated; grant execute on function public.emir_uye(text, jsonb) to authenticated;
-- Kayıt olan her kullanıcıya üyelik satırı açılır (onay bekler).
create or replace function public.emir_yeni_uye() returns trigger language plpgsql security definer set search_path = '' as $function$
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
end $function$;
revoke all on function public.emir_yeni_uye() from public, anon, authenticated;
create or replace function public.emir_yonet(i text, v jsonb default '{}'::jsonb) returns jsonb language plpgsql security definer set search_path = '' as $function$
declare
  u public.uye; h public.uye; y text;
  hata constant text := 'P0001';
begin
  select * into u from public.uye where id = auth.uid();
  if u.id is null or u.durum <> 'etkin' then raise exception 'Oturumun kapanmış. Yeniden giriş yap.' using errcode = 'PT401'; end if;
  if i = 'duyuru' then return jsonb_build_object('duyuru', (select duyuru from public.ayar)); end if;
  if u.rol <> 'yonetici' then raise exception 'Yetkin yok.' using errcode = 'PT403'; end if;
  if i = 'duyuru-yaz' then update public.ayar set duyuru = left(trim(coalesce(v->>'m', '')), 500) where tek; return '{}'::jsonb; end if;
  select * into h from public.uye where id = nullif(v->>'id', '')::uuid;
  if h.id is null then raise exception 'Üye bulunamadı.' using errcode = hata; end if;
  if i = 'bilgi' then
    return (select jsonb_build_object('kayit', extract(epoch from a.created_at)::bigint, 'giris', coalesce(extract(epoch from a.last_sign_in_at)::bigint, 0), 'dogrulandi', a.email_confirmed_at is not null)
      from auth.users a where a.id = h.id);
  end if;
  -- Sahip hesabına kimse, yönetici hesaplarına yalnızca sahip dokunabilir. Kendi şifren Profilim sayfasından değişir.
  if h.sahip or h.id = u.id or (h.rol = 'yonetici' and not u.sahip) then raise exception 'Bu hesabı değiştirme yetkin yok.' using errcode = 'PT403'; end if;
  if i = 'sifre' then
    y := coalesce(v->>'yeni', '');
    if length(y) < 8 or octet_length(y) > 72 then raise exception 'Şifre en az 8, en çok 72 karakter olmalı.' using errcode = hata; end if;
    update auth.users set encrypted_password = extensions.crypt(y, extensions.gen_salt('bf', 10)), updated_at = now() where id = h.id;
    delete from auth.sessions where user_id = h.id;
  elsif i = 'cikis' then delete from auth.sessions where user_id = h.id;
  else raise exception 'Bilinmeyen işlem.' using errcode = hata;
  end if;
  return '{}'::jsonb;
end $function$;
revoke all on function public.emir_yonet(text, jsonb) from public, anon, authenticated; grant execute on function public.emir_yonet(text, jsonb) to authenticated;
create or replace function public.emir_yonetici_mi() returns boolean language sql stable security definer set search_path = '' as $function$
  select exists (select 1 from public.uye where id = auth.uid() and durum = 'etkin' and rol = 'yonetici') $function$;
revoke all on function public.emir_yonetici_mi() from public, anon, authenticated; grant execute on function public.emir_yonetici_mi() to authenticated;
create or replace function public.emir_ziyaret(i text, v jsonb default '{}'::jsonb) returns jsonb language plpgsql security definer set search_path = '' as $function$
declare
  u public.uye; yon boolean; h json; a text := ''; b text; c text; x text; k text := coalesce(v->>'k', ''); g date; n int; ilk_ bigint; hit_ int;
  simdi bigint := extract(epoch from now())::bigint; bugun date := (now() at time zone 'Europe/Istanbul')::date;
  bas bigint := extract(epoch from bugun::timestamp at time zone 'Europe/Istanbul')::bigint;
begin
  select * into u from public.uye where id = auth.uid() and durum = 'etkin';
  if i = 'yaz' then
    if k !~ '^[0-9a-f]{32}$' then return '{}'::jsonb; end if;
    x := left(coalesce(v->>'s', ''), 80); if x !~ '^[A-Za-z0-9_-]*$' then x := ''; end if;
    c := case when v->>'d' in ('android','ios','windows','mac','linux') then v->>'d' else 'web' end;
    n := case when v->>'h' = '1' then 1 else 0 end;
    begin h := nullif(current_setting('request.headers', true), '')::json; exception when others then h := null; end;
    a := left(trim(coalesce(h->>'cf-connecting-ip', split_part(coalesce(h->>'x-forwarded-for', ''), ',', 1))), 45); b := public.emir_bot_adi(h->>'user-agent');
    if u.id is not null then
      insert into public.nerede values (u.id, x, simdi) on conflict (uye) do update set sayfa = excluded.sayfa, zaman = excluded.zaman;
      -- Bugün aynı cihaz önce ziyaretçi olarak sayıldıysa iki kez sayılmaz.
      delete from public.tekil where gun = bugun and kimlik = k and uye is null returning ilk, hit into ilk_, hit_;
      insert into public.tekil as t (gun, kimlik, uye, aygit, ilk, son, hit, sayfa, cihaz, ip) values (bugun, 'u:' || u.id, u.id, k, coalesce(ilk_, simdi), simdi, coalesce(hit_, 0) + greatest(n, case when hit_ is null then 1 else 0 end), x, c, a)
      on conflict (gun, kimlik) do update set aygit = k, son = simdi, hit = t.hit + coalesce(hit_, 0) + n, sayfa = x, cihaz = c, ip = a, ilk = least(t.ilk, excluded.ilk);
    else
      update public.tekil set son = simdi, hit = hit + n, sayfa = x, ip = a where gun = bugun and kimlik = k;
      if not found then
        if (select count(*) from public.tekil where gun = bugun) >= 20000 or (a <> '' and (select count(*) from public.tekil where son > simdi - 3600 and ip = a and uye is null) >= 60) then return '{}'::jsonb; end if;
        insert into public.tekil (gun, kimlik, ilk, son, hit, sayfa, cihaz, bot, ip, say) values (bugun, k, simdi, simdi, 1, x, c, b, a, not exists (select 1 from public.tekil where gun = bugun and aygit = k)) on conflict do nothing;
        delete from public.tekil where gun < bugun - 90;
        update public.tekil set ip = '' where gun < bugun - 2 and ip <> '';
      end if;
    end if;
    return '{}'::jsonb;
  end if;
  if u.id is null then raise exception 'Oturumun kapanmış. Yeniden giriş yap.' using errcode = 'PT401'; end if;
  yon := u.rol = 'yonetici';
  if i = 'canli' then
    if public.emir_kapali(u.id, 'canli') then raise exception 'Bu bölüm sana kapalı.' using errcode = 'PT403'; end if;
    -- IP adresini yalnız yönetici görür.
    return public.emir_canli() || jsonb_build_object('z', coalesce((select jsonb_agg(to_jsonb(z) order by z.son desc) from (
        select substr(md5(t.kimlik || bugun), 1, 4) as no, t.sayfa, t.son, t.cihaz, t.bot, case when yon then t.ip end as ip from public.tekil t where t.uye is null and t.son > simdi - 180 order by t.son desc limit 200) z), '[]'::jsonb),
      'ip', case when yon then (select jsonb_object_agg(t.uye, t.ip) from public.tekil t where t.gun = bugun and t.uye is not null) end);
  elsif i = 'ozet' then
    return jsonb_build_object('simdi', simdi,
      'kisi', case when public.emir_izin(u.id, 'canli') then coalesce((select jsonb_agg(jsonb_build_object('id', q.id, 'ad', q.ad, 'nick', q.ad, 'rol', q.rol, 'son', q.gor, 'b', q.gor >= bas) order by q.gor desc) from (
        select t.id, public.emir_ad(t.id) as ad, t.rol, greatest(t.son, coalesce(s.son, 0), coalesce(e.zaman, 0)) as gor from public.uye t left join public.sure s on s.uye = t.id left join public.nerede e on e.uye = t.id
        where t.durum = 'etkin' and (u.sahip or not t.gizli or t.id = u.id)) q where q.gor > simdi - 172800), '[]'::jsonb) end,
      'yeni', case when public.emir_izin(u.id, 'rehber') then coalesce((select jsonb_agg(jsonb_build_object('id', q.id, 'ad', q.ad, 'nick', q.ad, 'rol', q.rol) order by q.created_at desc) from (
        select t.id, public.emir_ad(t.id) as ad, t.rol, w.created_at from public.uye t join auth.users w on w.id = t.id where t.durum = 'etkin' and (u.sahip or not t.gizli) order by w.created_at desc limit 12) q), '[]'::jsonb) end,
      'ziyaretci', (select count(*) from public.tekil where uye is null and bot = '' and son > simdi - 180),
      'robot', coalesce((select jsonb_agg(distinct bot) from public.tekil where bot <> '' and son > simdi - 900), '[]'::jsonb),
      'gun', case when public.emir_izin(u.id, 'ziyaret_gor') then (select jsonb_build_object('tekil', count(*) filter (where say and bot = '' and gun = bugun), 'uye', count(*) filter (where uye is not null and gun = bugun),
        'ziyaretci', count(*) filter (where uye is null and say and bot = '' and gun = bugun), 'hit', coalesce(sum(hit) filter (where bot = '' and gun = bugun), 0), 'dun', count(*) filter (where say and bot = '' and gun = bugun - 1)) from public.tekil where gun >= bugun - 1) end);
  elsif i = 'gunluk' then
    if not public.emir_izin(u.id, 'ziyaret_gor') then raise exception 'Günlük ziyaretçileri görme yetkin yok.' using errcode = 'PT403'; end if;
    g := bugun - least(greatest(coalesce(nullif(v->>'once', '')::int, 0), 0), 89);
    return jsonb_build_object('gun', g, 'yon', yon,
      'seri', (select jsonb_agg(jsonb_build_object('gun', d.g, 'uye', q.uye, 'ziyaretci', q.ziyaretci, 'hit', q.hit) order by d.g) from (select bugun - y as g from generate_series(0, 29) y) d
        cross join lateral (select count(*) filter (where t.uye is not null) as uye, count(*) filter (where t.uye is null and t.say and t.bot = '') as ziyaretci, coalesce(sum(t.hit) filter (where t.bot = ''), 0) as hit from public.tekil t where t.gun = d.g) q),
      'robot', (select count(*) from public.tekil where gun = g and bot <> ''),
      'l', coalesce((select jsonb_agg(to_jsonb(z) order by z.son desc) from (
        select t.uye as id, public.emir_ad(w.id) as ad, public.emir_ad(w.id) as nick, w.rol, case when t.uye is null then substr(md5(t.kimlik || t.gun), 1, 4) end as no, t.ilk, t.son, t.hit, t.sayfa, t.cihaz, t.bot, case when yon then t.ip end as ip
        from public.tekil t left join public.uye w on w.id = t.uye where t.gun = g and (w.id is null or u.sahip or not w.gizli) order by t.son desc limit 300) z), '[]'::jsonb));
  end if;
  raise exception 'Bilinmeyen işlem.' using errcode = 'P0001';
end $function$;
revoke all on function public.emir_ziyaret(text, jsonb) from public, anon, authenticated; grant execute on function public.emir_ziyaret(text, jsonb) to anon, authenticated;

-- ==== Dizinler
create index if not exists giris_uye ON public.giris USING btree (uye, id DESC);
create index if not exists mesaj_uye ON public.mesaj USING btree (uye, id);
create index if not exists nick_deneme_i ON public.nick_deneme USING btree (anahtar, zaman);
create index if not exists ozel_kimden ON public.ozel USING btree (kimden, zaman);
create index if not exists ozel_kime ON public.ozel USING btree (kime, okundu);
create unique index if not exists profil_nick_tek ON public.profil USING btree (emir_sade(nick)) WHERE (nick <> ''::text);
create index if not exists tekil_aygit ON public.tekil USING btree (gun, aygit);
create index if not exists tekil_son ON public.tekil USING btree (son);

-- ==== Tetikler
drop trigger if exists emir_bot_engeli on auth.users;
create trigger emir_bot_engeli BEFORE INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.emir_bot_engeli();
drop trigger if exists emir_yeni_uye on auth.users;
create trigger emir_yeni_uye AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.emir_yeni_uye();
drop trigger if exists emir_kapali on public.istek;
create trigger emir_kapali BEFORE INSERT ON public.istek FOR EACH ROW EXECUTE FUNCTION public.emir_kapali_yazma('istek', 'istek_gun');
drop trigger if exists emir_kapali on public.ozel;
create trigger emir_kapali BEFORE INSERT ON public.ozel FOR EACH ROW EXECUTE FUNCTION public.emir_kapali_yazma('sohbet', 'mesaj_gun');
drop trigger if exists emir_nick_geri on public.profil;
create trigger emir_nick_geri AFTER DELETE ON public.profil FOR EACH ROW EXECUTE FUNCTION public.emir_nick_ilk();
drop trigger if exists emir_nick_yaz on public.profil;
create trigger emir_nick_yaz BEFORE INSERT OR UPDATE OF nick ON public.profil FOR EACH ROW EXECUTE FUNCTION public.emir_nick_yaz();
drop trigger if exists emir_nick_ilk on public.uye;
create trigger emir_nick_ilk AFTER INSERT ON public.uye FOR EACH ROW EXECUTE FUNCTION public.emir_nick_ilk();

-- ==== Dosya deposu
-- Kapalı dosya deposu: en çok 5 MB; yalnızca resim ve PDF.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('ek', 'ek', false, 5242880, array['image/jpeg','image/png','image/webp','image/gif','application/pdf'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;
drop policy if exists emir_ek_yukle on storage.objects;
drop policy if exists emir_ek_gor on storage.objects;
drop policy if exists emir_ek_sil on storage.objects;
create policy emir_ek_yukle on storage.objects for insert to authenticated with check (bucket_id = 'ek' and public.emir_ek_yukle(name));
create policy emir_ek_gor on storage.objects for select to authenticated using (bucket_id = 'ek' and public.emir_ek_gor(name));
create policy emir_ek_sil on storage.objects for delete to authenticated using (bucket_id = 'ek' and public.emir_yonetici_mi());

-- ==== Ana yönetici: uygulamada kendi e-postanla kayıt ol, doğrula; sonra baştaki -- işaretini kaldırıp adresi değiştirerek yalnız bu satırı çalıştır.
-- update public.uye set rol = 'yonetici', durum = 'etkin', sahip = true where eposta = lower('SENIN-ADRESIN@ornek.com');
notify pgrst, 'reload schema';
-- ---- Zamanlanmış haberler (iftar, kandil, bayram)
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
-- Üye silme ve üyeye göre aramalar için dizinler
create index if not exists tekil_uye on public.tekil (uye); create index if not exists bag_ogrenci on public.bag (ogrenci);
create index if not exists push_abone_uye on public.push_abone (uye); create index if not exists engel_engellenen on public.engel (engellenen);
create index if not exists panel_kayit_uye on public.panel_kayit (uye); create index if not exists istek_uye on public.istek (uye);
create index if not exists haber_yazan on public.haber (yazan); create index if not exists ek_grup_uye_uye on public.ek_grup_uye (uye);

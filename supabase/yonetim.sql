-- Yönetici paneli: grup ve üye izinleri (Evet / Hayır / Asla), günlük ziyaretçiler, kimler çevrim içi, açılış yazısı, bakım modu, Google bot doğrulaması.
-- Bütün diğer dosyalardan SONRA SQL Editor'de bir kez çalıştır. Tekrar çalıştırmak güvenlidir; ayarların silinmez.
create extension if not exists http with schema extensions;
alter table public.ayar add column if not exists site jsonb not null default '{}'::jsonb;   -- herkese açık ayarlar
alter table public.ayar add column if not exists gizli jsonb not null default '{}'::jsonb;  -- yalnız sunucu okur (Google gizli anahtarı)
alter table public.bulmaca add column if not exists dogru boolean not null default false;
alter table public.bulmaca add column if not exists deneme int not null default 0;
revoke all on public.ayar, public.bulmaca from anon, authenticated;
-- Bu dosyanın ilk sürümünden kalanlar
drop function if exists public.emir_bolumler() cascade;
drop function if exists public.emir_sec(jsonb) cascade;

-- ---- İzinler (XenForo düzeni): Evet / Hayır / Asla
-- kim: 'ogrenci' | 'ebeveyn' | 'ogretmen' | 'ek:<ek grup no>' | 'uye:<üye no>'   l: {"masa":"hayir","mesaj_gun":20}
create table if not exists public.izin (kim text primary key, l jsonb not null default '{}'::jsonb);
create table if not exists public.ek_grup (id serial primary key, ad text not null, renk text not null default '#1f73b7');
create table if not exists public.ek_grup_uye (grup int not null references public.ek_grup(id) on delete cascade, uye uuid not null references public.uye(id) on delete cascade, primary key (grup, uye));
create table if not exists public.panel_kayit (id bigint generated always as identity primary key, uye uuid references public.uye(id) on delete set null, zaman bigint not null, ne text not null);
alter table public.izin enable row level security;
alter table public.ek_grup enable row level security;
alter table public.ek_grup_uye enable row level security;
alter table public.panel_kayit enable row level security;
revoke all on public.izin, public.ek_grup, public.ek_grup_uye, public.panel_kayit from anon, authenticated;
-- İlk sürümde kapatılan bölümler buraya taşınır.
insert into public.izin select r.key, (select jsonb_object_agg(b, 'hayir') from jsonb_array_elements_text(r.value) b) from public.ayar a cross join lateral jsonb_each(coalesce(a.site->'kapali', '{}'::jsonb)) r where jsonb_array_length(r.value) > 0 on conflict do nothing;
update public.ayar set site = site - 'kapali' where site ? 'kapali';
do $$ begin
  if to_regclass('public.uye_kapali') is not null then
    execute 'insert into public.izin select ''uye:'' || uye, (select jsonb_object_agg(b, ''asla'') from jsonb_array_elements_text(l) b) from public.uye_kapali where jsonb_array_length(l) > 0 on conflict do nothing';
    execute 'drop table public.uye_kapali';
  end if;
end $$;

-- Üyenin izinleri hangi listelerden geliyor? sira 0: üyelik türü, 1: ek gruplar, 2: üyeye özel
create or replace function public.emir_izin_kaynak(p uuid) returns table (sira int, l jsonb) language sql stable security definer set search_path = '' as $$
  select 0, coalesce(i.l, '{}'::jsonb) from public.uye u left join public.izin i on i.kim = u.rol where u.id = p
  union all select 1, coalesce(i.l, '{}'::jsonb) from public.ek_grup_uye g left join public.izin i on i.kim = 'ek:' || g.grup where g.uye = p
  union all select 2, i.l from public.izin i where i.kim = 'uye:' || p $$;

-- Asla her şeyi yener; sonra Evet; hiçbiri yoksa Hayır. Yöneticiye her şey açıktır.
create or replace function public.emir_izin(p uuid, b text) returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select u.rol = 'yonetici' or (select not bool_or(d = 'asla') and bool_or(d = 'evet') from (
      select coalesce(k.l->>b, case when k.sira > 0 or b in ('ziyaret_gor','haber_yaz','istek_cevap') then 'hayir' else 'evet' end) as d from public.emir_izin_kaynak(p) k) x)
    from public.uye u where u.id = p), false) $$;

-- Günlük sınır: üyeye özel sayı varsa o, yoksa grupların en yükseği. null ya da -1: sınırsız.
create or replace function public.emir_sinir(p uuid, b text) returns int language sql stable security definer set search_path = '' as $$
  select nullif(coalesce((select (k.l->>b)::int from public.emir_izin_kaynak(p) k where k.sira = 2 and k.l ? b),
    (select case when bool_or(n = -1) then -1 else max(n) end from (select coalesce((k.l->>b)::int, -1) as n from public.emir_izin_kaynak(p) k where k.sira = 0 or (k.sira = 1 and k.l ? b)) x)), -1)
  from public.uye u where u.id = p and u.rol <> 'yonetici' $$;

create or replace function public.emir_kapali(p uuid, b text) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.uye where id = p) and not public.emir_izin(p, b) $$;

-- Üyenin uygulamasına giden özet
create or replace function public.emir_izinlerim(p uuid) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'kapali', coalesce((select jsonb_agg(distinct a) from public.emir_izin_kaynak(p) k cross join lateral jsonb_object_keys(k.l) a
      where a not in ('ziyaret_gor','haber_yaz','istek_cevap','mesaj_gun','istek_gun','oyun_dk') and not public.emir_izin(p, a)), '[]'::jsonb),
    'yetki', coalesce((select jsonb_agg(a) from unnest(array['ziyaret_gor','haber_yaz','istek_cevap']) a where public.emir_izin(p, a)), '[]'::jsonb),
    'sinir', jsonb_strip_nulls(jsonb_build_object('mesaj_gun', public.emir_sinir(p, 'mesaj_gun'), 'istek_gun', public.emir_sinir(p, 'istek_gun'), 'oyun_dk', public.emir_sinir(p, 'oyun_dk')))) $$;

-- Gelen listeden yalnız bilinen izinleri ve geçerli değerleri bırakır.
create or replace function public.emir_izin_sec(j jsonb) returns jsonb language sql stable set search_path = '' as $$
  select coalesce(jsonb_object_agg(k, d), '{}'::jsonb) from jsonb_each(case when jsonb_typeof(j) = 'object' then j else '{}'::jsonb end) x(k, d)
  where ((k in ('masa','oyun','oda','kitaplar','harita','sozluk','sor','deneme','sohbet','rehber','istek','tarih','canli','ziyaret_gor','haber_yaz','istek_cevap') or k ~ '^oyun-[a-z0-9]{2,20}$') and d in ('"evet"','"hayir"','"asla"'))
     or (k in ('mesaj_gun','istek_gun','oyun_dk') and jsonb_typeof(d) = 'number' and d::text ~ '^(-1|[0-9]{1,4})$') $$;

revoke all on function public.emir_izin_kaynak(uuid), public.emir_izin(uuid, text), public.emir_sinir(uuid, text), public.emir_kapali(uuid, text), public.emir_izinlerim(uuid), public.emir_izin_sec(jsonb) from public, anon, authenticated;

-- Yönetici paneli: izinler, ek gruplar, işlem kayıtları. Yalnız yönetici çağırabilir.
create or replace function public.emir_panel(i text, v jsonb default '{}'::jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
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
end $$;
revoke all on function public.emir_panel(text, jsonb) from public, anon, authenticated;
grant execute on function public.emir_panel(text, jsonb) to authenticated;

create or replace function public.emir_ayar(i text, v jsonb default '{}'::jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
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
end $$;
revoke all on function public.emir_ayar(text, jsonb) from public, anon, authenticated;
grant execute on function public.emir_ayar(text, jsonb) to anon, authenticated;

-- ---- Kapalı bölüm ve günlük sınır sunucuda da uygulanır (mesaj, istek)
create or replace function public.emir_kapali_yazma() returns trigger language plpgsql security definer set search_path = '' as $$
declare p uuid := auth.uid(); n int; s int; bas bigint := extract(epoch from date_trunc('day', now() at time zone 'Europe/Istanbul') at time zone 'Europe/Istanbul')::bigint;
begin
  if public.emir_kapali(p, tg_argv[0]) then raise exception 'Bu bölüm sana kapalı. Yöneticiye sorabilirsin.' using errcode = 'P0001'; end if;
  s := public.emir_sinir(p, tg_argv[1]);
  if s is not null then
    if tg_table_name = 'ozel' then select count(*) into n from public.ozel where kimden = p and zaman >= bas; else select count(*) into n from public.istek where uye = p and zaman >= bas; end if;
    if n >= s then raise exception 'Bugünkü sınırına ulaştın (%). Yarın yeniden yazabilirsin.', s using errcode = 'P0001'; end if;
  end if;
  return new;
end $$;
revoke all on function public.emir_kapali_yazma() from public, anon, authenticated;
drop trigger if exists emir_kapali on public.ozel; create trigger emir_kapali before insert on public.ozel for each row execute function public.emir_kapali_yazma('sohbet', 'mesaj_gun');
drop trigger if exists emir_kapali on public.istek; create trigger emir_kapali before insert on public.istek for each row execute function public.emir_kapali_yazma('istek', 'istek_gun');

-- Bildirim yayınlama ve istek cevaplama artık yetki verilen üyeye de açılabilir.
do $$
declare f record; t text;
begin
  for f in select * from (values ('emir_haber', 'haber_yaz'), ('emir_istek', 'istek_cevap')) x(ad, izin) where to_regprocedure('public.' || ad || '(text,jsonb)') is not null loop
    t := pg_get_functiondef(to_regprocedure('public.' || f.ad || '(text,jsonb)'));
    if position('public.emir_izin(' in t) = 0 then execute replace(t, 'yon := u.rol = ''yonetici'';', 'yon := public.emir_izin(u.id, ''' || f.izin || ''');'); end if;
  end loop;
end $$;

-- ---- Ziyaretler: kim (üye ya da ziyaretçi) hangi sayfada, bugün kaç tekil kişi geldi
-- Üye günde bir satırdır; ziyaretçi, cihazdaki rastgele numarayla sayılır. IP 2 gün, satır 90 gün saklanır.
create table if not exists public.tekil (gun date not null, kimlik text not null, uye uuid references public.uye(id) on delete cascade, aygit text not null default '',
  ilk bigint not null, son bigint not null, hit int not null default 1, sayfa text not null default '', cihaz text not null default 'web', bot text not null default '', ip text not null default '',
  say boolean not null default true, primary key (gun, kimlik));
create index if not exists tekil_son on public.tekil (son);
create index if not exists tekil_aygit on public.tekil (gun, aygit);
alter table public.tekil enable row level security;
revoke all on public.tekil from anon, authenticated;

create or replace function public.emir_bot_adi(ua text) returns text language sql immutable set search_path = '' as $$
  select coalesce((select ad from (values ('googlebot|google-inspection|googleother|lighthouse', 'Google'), ('bingbot|bingpreview', 'Bing'), ('yandex', 'Yandex'), ('applebot', 'Apple'), ('duckduck', 'DuckDuckGo'),
    ('gptbot|chatgpt|oai-search', 'OpenAI'), ('claudebot|claude-|anthropic', 'Claude'), ('perplexity', 'Perplexity'), ('facebookexternal|meta-external', 'Meta'), ('pinterest', 'Pinterest'), ('petalbot', 'Petal'), ('ahrefs|semrush|dotbot|mj12', 'SEO robotu'),
    ('bot\M|crawl|spider|slurp|headless|preview|python-|curl/|wget', 'Robot')) b(kalip, ad) where lower(coalesce(ua, '')) ~ b.kalip limit 1), '') $$;
revoke all on function public.emir_bot_adi(text) from public, anon, authenticated;

create or replace function public.emir_ziyaret(i text, v jsonb default '{}'::jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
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
      'kisi', case when public.emir_izin(u.id, 'canli') then coalesce((select jsonb_agg(jsonb_build_object('id', q.id, 'ad', q.ad, 'rol', q.rol, 'son', q.gor, 'b', q.gor >= bas) order by q.gor desc) from (
        select t.id, t.ad, t.rol, greatest(t.son, coalesce(s.son, 0), coalesce(e.zaman, 0)) as gor from public.uye t left join public.sure s on s.uye = t.id left join public.nerede e on e.uye = t.id
        where t.durum = 'etkin' and (u.sahip or not t.gizli or t.id = u.id)) q where q.gor > simdi - 172800), '[]'::jsonb) end,
      'yeni', case when public.emir_izin(u.id, 'rehber') then coalesce((select jsonb_agg(jsonb_build_object('id', q.id, 'ad', q.ad, 'rol', q.rol) order by q.created_at desc) from (
        select t.id, t.ad, t.rol, w.created_at from public.uye t join auth.users w on w.id = t.id where t.durum = 'etkin' and (u.sahip or not t.gizli) order by w.created_at desc limit 12) q), '[]'::jsonb) end,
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
        select t.uye as id, w.ad, w.rol, case when t.uye is null then substr(md5(t.kimlik || t.gun), 1, 4) end as no, t.ilk, t.son, t.hit, t.sayfa, t.cihaz, t.bot, case when yon then t.ip end as ip
        from public.tekil t left join public.uye w on w.id = t.uye where t.gun = g and (w.id is null or u.sahip or not w.gizli) order by t.son desc limit 300) z), '[]'::jsonb));
  end if;
  raise exception 'Bilinmeyen işlem.' using errcode = 'P0001';
end $$;
revoke all on function public.emir_ziyaret(text, jsonb) from public, anon, authenticated;
grant execute on function public.emir_ziyaret(text, jsonb) to anon, authenticated;

-- ---- Google reCAPTCHA: işareti sunucu Google'a sorar; onaylanan bulmaca kayıtta bir kez kullanılır.
create or replace function public.emir_bot(k text, t text) returns jsonb language plpgsql security definer set search_path = '' as $$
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
end $$;
revoke all on function public.emir_bot(text, text) from public, anon, authenticated;
grant execute on function public.emir_bot(text, text) to anon, authenticated;

create or replace function public.emir_bot_engeli() returns trigger language plpgsql security definer set search_path = '' as $$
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
end $$;
revoke all on function public.emir_bot_engeli() from public, anon, authenticated;
notify pgrst, 'reload schema';

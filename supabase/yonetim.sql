-- Yönetici paneli ayarları: grup ve üye bazında bölüm kapatma, açılış yazısı, bakım modu, Google bot doğrulaması.
-- Bütün diğer dosyalardan SONRA SQL Editor'de bir kez çalıştır. Tekrar çalıştırmak güvenlidir; ayarların silinmez.
create extension if not exists http with schema extensions;
alter table public.ayar add column if not exists site jsonb not null default '{}'::jsonb;   -- herkese açık ayarlar
alter table public.ayar add column if not exists gizli jsonb not null default '{}'::jsonb;  -- yalnız sunucu okur (Google gizli anahtarı)
alter table public.bulmaca add column if not exists dogru boolean not null default false;
alter table public.bulmaca add column if not exists deneme int not null default 0;
create table if not exists public.uye_kapali (uye uuid primary key references public.uye(id) on delete cascade, l jsonb not null default '[]'::jsonb);
alter table public.uye_kapali enable row level security;
revoke all on public.uye_kapali, public.ayar, public.bulmaca from anon, authenticated;

create or replace function public.emir_bolumler() returns text[] language sql immutable set search_path = '' as $$
  select array['masa','oyun','oda','kitaplar','harita','sozluk','sor','deneme','sohbet','rehber','istek','tarih','canli'] $$;
revoke all on function public.emir_bolumler() from public, anon, authenticated;

-- Listeden yalnız bilinen bölüm adlarını bırakır.
create or replace function public.emir_sec(j jsonb) returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce((select jsonb_agg(distinct x) from jsonb_array_elements_text(case when jsonb_typeof(j) = 'array' then j else '[]'::jsonb end) x where x = any(public.emir_bolumler())), '[]'::jsonb) $$;
revoke all on function public.emir_sec(jsonb) from public, anon, authenticated;

-- Bu bölüm bu üyeye kapalı mı? Yöneticiye hiçbir bölüm kapanmaz.
create or replace function public.emir_kapali(p uuid, b text) returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select u.rol <> 'yonetici' and (coalesce(a.site->'kapali'->u.rol, '[]'::jsonb) ? b or coalesce(k.l, '[]'::jsonb) ? b)
    from public.uye u cross join public.ayar a left join public.uye_kapali k on k.uye = u.id where u.id = p), false) $$;
revoke all on function public.emir_kapali(uuid, text) from public, anon, authenticated;

create or replace function public.emir_ayar(i text, v jsonb default '{}'::jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare u public.uye; a public.ayar; s jsonb; k text; kim uuid;
begin
  select * into a from public.ayar limit 1;
  select * into u from public.uye where id = auth.uid();
  if i = 'al' then -- giriş ekranı da okur; gizli anahtar asla gönderilmez
    return jsonb_build_object('site', a.site, 'kayit', a.kayit,
      'bot', case when coalesce(a.gizli->>'g', '') <> '' then coalesce(a.site->>'g', '') else '' end,
      'benim', coalesce((select l from public.uye_kapali where uye = u.id), '[]'::jsonb));
  end if;
  if u.id is null or u.durum <> 'etkin' then raise exception 'Üyeliğin etkin değil.' using errcode = 'PT401'; end if;
  if u.rol <> 'yonetici' then raise exception 'Yetkin yok.' using errcode = 'PT403'; end if;
  if i = 'kapat' then
    select jsonb_object_agg(r, public.emir_sec(v->'kapali'->r)) into s from unnest(array['ogrenci','ebeveyn','ogretmen']) r;
    update public.ayar set site = site || jsonb_build_object('kapali', s);
  elsif i = 'site' then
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
  elsif i = 'uye' then
    return jsonb_build_object('l', coalesce((select l from public.uye_kapali where uye = nullif(v->>'id', '')::uuid), '[]'::jsonb));
  elsif i = 'uye-yaz' then
    select id into kim from public.uye where id = nullif(v->>'id', '')::uuid and rol <> 'yonetici';
    if kim is null then raise exception 'Bu üyenin bölümleri kapatılamaz.' using errcode = 'P0001'; end if;
    insert into public.uye_kapali values (kim, public.emir_sec(v->'l')) on conflict (uye) do update set l = excluded.l;
  else raise exception 'Bilinmeyen işlem.' using errcode = 'P0001'; end if;
  return '{}'::jsonb;
end $$;
revoke all on function public.emir_ayar(text, jsonb) from public, anon, authenticated;
grant execute on function public.emir_ayar(text, jsonb) to anon, authenticated;

-- ---- Kapalı bölüm sunucuda da kapalıdır (mesaj, üye listesi, istek)
create or replace function public.emir_kapali_yazma() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if public.emir_kapali(auth.uid(), tg_argv[0]) then raise exception 'Bu bölüm sana kapalı. Yöneticiye sorabilirsin.' using errcode = 'P0001'; end if;
  return new;
end $$;
revoke all on function public.emir_kapali_yazma() from public, anon, authenticated;
drop trigger if exists emir_kapali on public.ozel; create trigger emir_kapali before insert on public.ozel for each row execute function public.emir_kapali_yazma('sohbet');
drop trigger if exists emir_kapali on public.istek; create trigger emir_kapali before insert on public.istek for each row execute function public.emir_kapali_yazma('istek');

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

-- Giriş kayıtları (cihaz, IP, yaklaşık konum) ve rozetler.
-- kurulum.sql ve profil.sql'den SONRA SQL Editor'de bir kez çalıştır. Tekrar çalıştırmak güvenlidir.
create table if not exists public.giris (
  id bigint generated always as identity primary key,
  uye uuid not null references public.uye(id) on delete cascade,
  zaman bigint not null, cihaz text not null, uygulama boolean not null default false,
  ip text not null default '', il text not null default '', ulke text not null default '');
create index if not exists giris_uye on public.giris (uye, id desc);
alter table public.giris enable row level security;
revoke all on public.giris from anon, authenticated;

create or replace function public.emir_giris(i text, v jsonb default '{}'::jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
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
end $$;
revoke all on function public.emir_giris(text, jsonb) from public, anon, authenticated;
grant execute on function public.emir_giris(text, jsonb) to authenticated;

-- Rozet için sayılar.
create or replace function public.emir_rozet_sayi(p uuid) returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare u public.uye; k int := 0;
begin
  select * into u from public.uye where id = p;
  if u.id is null then return '{}'::jsonb; end if;
  begin
    select count(*) into k from jsonb_each(coalesce(nullif(u.ilerleme, '')::jsonb->'t', '{}'::jsonb)) t where coalesce(t.value->>'o', '') not in ('', '0', 'false');
  exception when others then k := 0; end;
  return jsonb_build_object('rol', u.rol, 'sahip', u.sahip, 'konu', k,
    'sn', (select coalesce(sum(sn), 0) from public.gun where uye = p),
    'dinle', (select coalesce(sum(dinle), 0) from public.gun where uye = p),
    'cevap', (select coalesce(sum(soru), 0) from public.gun where uye = p),
    'gun', (select count(*) from public.gun where uye = p),
    'test', (select count(*) from public.sonuc where uye = p),
    'bag', (select count(*) from public.bag where takipci = p or ogrenci = p));
end $$;
revoke all on function public.emir_rozet_sayi(uuid) from public, anon, authenticated;

create or replace function public.emir_rozet(i text, v jsonb default '{}'::jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare u public.uye; kim uuid;
begin
  select * into u from public.uye where id = auth.uid();
  if u.id is null or u.durum <> 'etkin' then raise exception 'Üyeliğin etkin değil.' using errcode = 'PT401'; end if;
  if i = 'hepsi' then
    -- Herkes yalnızca puanı görür; çalışma ayrıntıları gönderilmez.
    return jsonb_build_object('l', coalesce((select jsonb_agg(jsonb_build_object('id', t.id, 'rol', t.rol, 'sahip', t.sahip,
      'puan', (s->>'sn')::bigint / 60 + (s->>'dinle')::bigint / 60 + (s->>'cevap')::bigint + (s->>'test')::bigint * 20 + (s->>'konu')::bigint * 10 + (s->>'gun')::bigint * 15))
      from public.uye t cross join lateral public.emir_rozet_sayi(t.id) s where t.durum = 'etkin'), '[]'::jsonb));
  end if;
  kim := coalesce(nullif(v->>'id', '')::uuid, u.id);
  if not (kim = u.id or u.rol = 'yonetici' or exists (select 1 from public.bag where takipci = u.id and ogrenci = kim)) then
    raise exception 'Bu bilgileri görme yetkin yok.' using errcode = 'PT403'; end if;
  return public.emir_rozet_sayi(kim);
end $$;
revoke all on function public.emir_rozet(text, jsonb) from public, anon, authenticated;
grant execute on function public.emir_rozet(text, jsonb) to authenticated;
notify pgrst, 'reload schema';

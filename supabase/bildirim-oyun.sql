-- Bildirim yayınlama (zil) ve oyun rozetleri. SQL Editor'de bir kez çalıştır; tekrar çalıştırmak güvenlidir.
-- Diğer dosyalardan SONRA çalıştırılır (emir_rozet_sayi ve emir_rozet burada yenilenir).
create table if not exists public.haber (
  id bigint generated always as identity primary key,
  tur text not null default 'duyuru' check (tur in ('duyuru','konu','etkinlik','guncelleme')),
  baslik text not null, metin text not null default '', bag text not null default '', onem boolean not null default false,
  yazan uuid references public.uye(id) on delete set null, zaman bigint not null);
create table if not exists public.haber_okur (uye uuid primary key references public.uye(id) on delete cascade, son bigint not null default 0);
alter table public.haber enable row level security;
alter table public.haber_okur enable row level security;
revoke all on public.haber, public.haber_okur from anon, authenticated;

create or replace function public.emir_haber(i text, v jsonb default '{}'::jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  u public.uye; hata constant text := 'P0001'; b text; m text; g text; t text; n bigint; yon boolean;
begin
  select * into u from public.uye where id = auth.uid();
  if u.id is null or u.durum <> 'etkin' then raise exception 'Üyeliğin etkin değil.' using errcode = 'PT401'; end if;
  yon := u.rol = 'yonetici';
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
end $$;
revoke all on function public.emir_haber(text, jsonb) from public, anon, authenticated;
grant execute on function public.emir_haber(text, jsonb) to authenticated;

-- Rozet için sayılar: oyunlar da eklendi (üyenin eşitlenen ilerlemesinden okunur).
create or replace function public.emir_rozet_sayi(p uuid) returns jsonb language plpgsql stable security definer set search_path = '' as $$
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
      'puan', (s->>'sn')::bigint / 60 + (s->>'dinle')::bigint / 60 + (s->>'cevap')::bigint + (s->>'test')::bigint * 20 + (s->>'konu')::bigint * 10 + (s->>'gun')::bigint * 15 + (s->>'oyun')::bigint * 2 + (s->>'galip')::bigint * 5))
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

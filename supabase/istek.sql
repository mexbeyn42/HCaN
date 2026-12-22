-- İstek bölümü ve konu görüntülenme sayaçları. SQL Editor'de bir kez çalıştır; tekrar çalıştırmak güvenlidir.
create table if not exists public.istek (id bigserial primary key, uye uuid not null references public.uye(id) on delete cascade,
  tur text not null, metin text not null, zaman bigint not null, durum text not null default 'Yeni', cevap text not null default '');
alter table public.istek enable row level security;
revoke all on public.istek from anon, authenticated;

create or replace function public.emir_istek(i text, v jsonb default '{}'::jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  u public.uye; yon boolean; x text; no bigint := nullif(v->>'no', '')::bigint;
  simdi bigint := extract(epoch from now())::bigint; hata constant text := 'P0001';
begin
  select * into u from public.uye where id = auth.uid();
  if u.id is null or u.durum <> 'etkin' then raise exception 'Üyeliğin etkin değil.' using errcode = 'PT401'; end if;
  yon := u.rol = 'yonetici';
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
end $$;
revoke all on function public.emir_istek(text, jsonb) from public, anon, authenticated;
grant execute on function public.emir_istek(text, jsonb) to authenticated;
notify pgrst, 'reload schema';

-- ---- Konu görüntülenme sayaçları. Toplamlar hiç sıfırlanmaz; üye silinse de kalır.
create table if not exists public.goruntu (konu text primary key, n bigint not null default 0);
-- Aynı üyenin sayfayı yenileyip durması sayacı şişirmesin diye son sayılma zamanı.
create table if not exists public.goruntu_son (uye uuid references public.uye(id) on delete cascade, konu text, zaman bigint not null, primary key (uye, konu));
alter table public.goruntu enable row level security;
alter table public.goruntu_son enable row level security;
revoke all on public.goruntu, public.goruntu_son from anon, authenticated;

create or replace function public.emir_goruntu(i text, v jsonb default '{}'::jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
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
end $$;
revoke all on function public.emir_goruntu(text, jsonb) from public, anon, authenticated;
grant execute on function public.emir_goruntu(text, jsonb) to authenticated;
notify pgrst, 'reload schema';

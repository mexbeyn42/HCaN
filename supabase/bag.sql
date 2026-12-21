-- Yöneticinin isimle arayıp anne / baba / öğretmen bağlaması. SQL Editor'de bir kez çalıştır.
-- Tekrar çalıştırmak güvenlidir; var olan bağlantılar silinmez.
alter table public.bag add column if not exists iliski text not null default '';

-- Öğrencinin Hesabım sayfasında yakınlık da görünsün.
create or replace function public.emir_benim(p uuid) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('uye', jsonb_build_object('id', u.id, 'kad', u.eposta, 'ad', u.ad, 'rol', u.rol, 'durum', u.durum, 'sahip', u.sahip,
    'kod', case when u.rol in ('ogretmen','ebeveyn') and u.durum = 'etkin' then u.kod else '' end,
    'baglar', coalesce((select jsonb_agg(jsonb_build_object('id', t.id, 'ad', t.ad, 'rol', t.rol, 'iliski', b.iliski) order by t.ad) from public.bag b join public.uye t on t.id = b.takipci where b.ogrenci = u.id), '[]'::jsonb)))
  from public.uye u where u.id = p
$$;

create or replace function public.emir_bag(i text, v jsonb default '{}'::jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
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
end $$;
revoke all on function public.emir_benim(uuid), public.emir_bag(text, jsonb) from public, anon, authenticated;
grant execute on function public.emir_bag(text, jsonb) to authenticated;
notify pgrst, 'reload schema';

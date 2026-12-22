-- Sitede geçirilen süre, çevrim içi üye ve ziyaretçi sayıları. SQL Editor'de bir kez çalıştır.
-- Tekrar çalıştırmak güvenlidir.
create table if not exists public.sure (uye uuid primary key references public.uye(id) on delete cascade, sn bigint not null default 0, son bigint not null default 0);
-- Ziyaretçi: giriş yapmamış cihazın rastgele numarası. Kişisel bilgi tutulmaz, 3 dakika sonra silinir.
create table if not exists public.ziyaret (kimlik text primary key, son bigint not null);
alter table public.sure enable row level security;
alter table public.ziyaret enable row level security;
revoke all on public.sure, public.ziyaret from anon, authenticated;

create or replace function public.emir_sayac(i text, v jsonb default '{}'::jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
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
end $$;
revoke all on function public.emir_sayac(text, jsonb) from public, anon, authenticated;
grant execute on function public.emir_sayac(text, jsonb) to anon, authenticated;
notify pgrst, 'reload schema';

-- Hız ve bakım: üyeye göre aramalar ve üye silme için eksik dizinler. Birden çok kez çalıştırılabilir, veri silmez.
create index if not exists tekil_uye on public.tekil (uye); create index if not exists bag_ogrenci on public.bag (ogrenci);
create index if not exists push_abone_uye on public.push_abone (uye); create index if not exists engel_engellenen on public.engel (engellenen);
create index if not exists panel_kayit_uye on public.panel_kayit (uye); create index if not exists istek_uye on public.istek (uye);
create index if not exists haber_yazan on public.haber (yazan); create index if not exists ek_grup_uye_uye on public.ek_grup_uye (uye);
analyze;
select count(*) as dizin_sayisi from pg_indexes where schemaname = 'public' and indexname in ('tekil_uye','bag_ogrenci','push_abone_uye','engel_engellenen','panel_kayit_uye','istek_uye','haber_yazan','ek_grup_uye_uye');

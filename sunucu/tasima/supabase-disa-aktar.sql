-- Supabase'deki Bilgin kayıtlarını TEK bir dosyaya çıkarır. Yalnız OKUR: hiçbir şeyi değiştirmez, silmez.
-- Supabase > SQL Editor'e yapıştır, Run'a bas, sonucu "Download CSV" ile indir.
-- DİKKAT: inen dosyada üyelerin adları, e-postaları, mesajları ve şifre özetleri vardır. Kimseye gönderme, iş bitince sil.
select jsonb_build_object('bilgin', 1, 'zaman', extract(epoch from now())::bigint, 'tablolar', jsonb_build_object(
  'uye', (select coalesce(jsonb_agg(to_jsonb(u) || jsonb_build_object('sifre', a.encrypted_password, 'dogrulandi', extract(epoch from a.email_confirmed_at)::bigint, 'kayit', extract(epoch from a.created_at)::bigint, 'giris', extract(epoch from a.last_sign_in_at)::bigint)), '[]') from public.uye u join auth.users a on a.id = u.id),
  'ayar', (select coalesce(jsonb_agg(to_jsonb(t) - 'gizli'), '[]') from public.ayar t),
  'ek_grup', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from public.ek_grup t),
  'goruntu', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from public.goruntu t),
  'izin', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from public.izin t),
  'bag', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from public.bag t),
  'begeni', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from public.begeni t),
  'ek_bilgi', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from public.ek_bilgi t),
  'ek_grup_uye', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from public.ek_grup_uye t),
  'engel', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from public.engel t),
  'giris', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from public.giris t),
  'goruntu_son', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from public.goruntu_son t),
  'gun', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from public.gun t),
  'haber', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from public.haber t),
  'haber_okur', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from public.haber_okur t),
  'istek', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from public.istek t),
  'mesaj', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from public.mesaj t),
  'ozel', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from public.ozel t),
  'panel_kayit', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from public.panel_kayit t),
  'profil', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from public.profil t),
  'sonuc', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from public.sonuc t),
  'sure', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from public.sure t),
  'tekil', (select coalesce(jsonb_agg(to_jsonb(t) - 'ip'), '[]') from public.tekil t)
))::text as aktar;

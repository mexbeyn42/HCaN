-- Yönetici paneli: üye şifresi belirleme, hesap bilgileri, duyuru. SQL Editor'de bir kez çalıştır.
-- Tekrar çalıştırmak güvenlidir.
alter table public.ayar add column if not exists duyuru text not null default '';

create or replace function public.emir_yonet(i text, v jsonb default '{}'::jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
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
end $$;
revoke all on function public.emir_yonet(text, jsonb) from public, anon, authenticated;
grant execute on function public.emir_yonet(text, jsonb) to authenticated;
notify pgrst, 'reload schema';

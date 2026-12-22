-- Yönetici: üyenin resmini, bilgilerini ve e-postasını değiştirir; yeni kayıtta telefona bildirim gider.
-- bildirim.sql, profil.sql ve sosyal.sql'den SONRA SQL Editor'de bir kez çalıştır. Tekrar çalıştırmak güvenlidir.
create or replace function public.emir_uye(i text, v jsonb default '{}'::jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  u public.uye; h public.uye; f text; e text; k text; d date;
  hata constant text := 'P0001';
begin
  select * into u from public.uye where id = auth.uid();
  if u.id is null or u.durum <> 'etkin' then raise exception 'Oturumun kapanmış. Yeniden giriş yap.' using errcode = 'PT401'; end if;
  if u.rol <> 'yonetici' then raise exception 'Yetkin yok.' using errcode = 'PT403'; end if;
  select * into h from public.uye where id = nullif(v->>'id', '')::uuid;
  if h.id is null then raise exception 'Üye bulunamadı.' using errcode = hata; end if;
  -- Sahip hesabını yalnızca kendisi, yönetici hesaplarını yalnızca sahip (ya da hesabın kendisi) değiştirir.
  if h.id <> u.id and (h.sahip or (h.rol = 'yonetici' and not u.sahip)) then raise exception 'Bu hesabı değiştirme yetkin yok.' using errcode = 'PT403'; end if;
  if i = 'al' then
    return jsonb_build_object(
      'profil', coalesce((select to_jsonb(p) - 'uye' from public.profil p where p.uye = h.id), '{}'::jsonb),
      'ek', coalesce((select to_jsonb(b) - 'uye' from public.ek_bilgi b where b.uye = h.id), '{}'::jsonb));
  elsif i = 'profil' then
    f := coalesce(v->>'foto', '');
    if f <> '' and (length(f) > 90000 or f !~ '^data:image/jpeg;base64,[A-Za-z0-9+/=]+$') then raise exception 'Resim uygun değil. Başka bir resim seç.' using errcode = hata; end if;
    insert into public.profil (uye, nick, sube, ders, hedef, hakkinda, foto) values (h.id,
      left(trim(coalesce(v->>'nick', '')), 20), left(trim(coalesce(v->>'sube', '')), 10), left(trim(coalesce(v->>'ders', '')), 40),
      left(trim(coalesce(v->>'hedef', '')), 120), left(trim(coalesce(v->>'hakkinda', '')), 300), f)
    on conflict (uye) do update set nick = excluded.nick, sube = excluded.sube, ders = excluded.ders, hedef = excluded.hedef, hakkinda = excluded.hakkinda, foto = excluded.foto;
  elsif i = 'ek' then
    begin d := nullif(v->>'dogum', '')::date; exception when others then raise exception 'Doğum tarihi geçersiz.' using errcode = hata; end;
    if d is not null and (d < date '1920-01-01' or d > current_date) then raise exception 'Doğum tarihi geçersiz.' using errcode = hata; end if;
    k := coalesce(v->>'kan', '');
    if k not in ('', 'A Rh+', 'A Rh-', 'B Rh+', 'B Rh-', 'AB Rh+', 'AB Rh-', '0 Rh+', '0 Rh-') then raise exception 'Kan grubu geçersiz.' using errcode = hata; end if;
    insert into public.ek_bilgi (uye, dogum, memleket, kan, kutlama) values (h.id, d, left(trim(coalesce(v->>'memleket', '')), 40), k, coalesce(v->>'kutlama', '') = '1')
    on conflict (uye) do update set dogum = excluded.dogum, memleket = excluded.memleket, kan = excluded.kan, kutlama = excluded.kutlama;
  elsif i = 'eposta' then
    e := lower(trim(coalesce(v->>'eposta', '')));
    if length(e) > 100 or e !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then raise exception 'E-posta adresi geçersiz.' using errcode = hata; end if;
    if exists (select 1 from auth.users where lower(email) = e and id <> h.id) then raise exception 'Bu e-posta başka bir hesapta kayıtlı.' using errcode = hata; end if;
    update auth.users set email = e, email_confirmed_at = coalesce(email_confirmed_at, now()), updated_at = now() where id = h.id;
    update auth.identities set identity_data = identity_data || jsonb_build_object('email', e), updated_at = now() where user_id = h.id and provider = 'email';
    update public.uye set eposta = e where id = h.id;
  else raise exception 'Bilinmeyen işlem.' using errcode = hata;
  end if;
  return '{}'::jsonb;
end $$;
revoke all on function public.emir_uye(text, jsonb) from public, anon, authenticated;
grant execute on function public.emir_uye(text, jsonb) to authenticated;

-- Telefon bildirimi: yeni kayıt olan (onay bekleyen) üye, yöneticilere bildirim gönderebilir.
create or replace function public.emir_push(i text, v jsonb default '{}'::jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare kimden public.uye; kim uuid; hedefler uuid[] := '{}'; l jsonb; simdi bigint := extract(epoch from now())::bigint;
begin
  if i = 'anahtar' then
    return coalesce((select jsonb_build_object('genel', genel, 'ozel', ozel) from public.push_ayar), '{}'::jsonb);
  elsif i = 'anahtar-yaz' then
    insert into public.push_ayar (genel, ozel) values (v->>'genel', v->'ozel') on conflict do nothing;
    return (select jsonb_build_object('genel', genel, 'ozel', ozel) from public.push_ayar);
  elsif i = 'sil' then delete from public.push_abone where adres = v->>'e'; return '{}'::jsonb;
  elsif i <> 'hedef' then raise exception 'Bilinmeyen işlem.';
  end if;
  select * into kimden from public.uye where id = (v->>'kimden')::uuid;
  if kimden.id is null or kimden.durum = 'askida' then return jsonb_build_object('l', '[]'::jsonb); end if;
  kim := nullif(v->>'id', '')::uuid;
  if kimden.durum = 'bekliyor' then
    -- Yalnızca son on dakikada açılmış hesap için.
    if exists (select 1 from auth.users a where a.id = kimden.id and a.created_at > now() - interval '10 minutes') then
      hedefler := array(select id from public.uye where rol = 'yonetici' and durum = 'etkin');
    end if;
  elsif v->>'kanal' = 'deneme' then hedefler := array[kimden.id];
  elsif v->>'kanal' = 'iletisim' then
    if kimden.rol = 'yonetici' then
      if exists (select 1 from public.mesaj where uye = kim and yonetimden and zaman > simdi - 60) then hedefler := array[kim]; end if;
    elsif exists (select 1 from public.mesaj where uye = kimden.id and not yonetimden and zaman > simdi - 60) then
      hedefler := array(select id from public.uye where rol = 'yonetici' and durum = 'etkin');
    end if;
  elsif exists (select 1 from public.ozel o where o.kimden = (v->>'kimden')::uuid and o.kime = kim and o.zaman > simdi - 60) then hedefler := array[kim];
  end if;
  with s as (update public.push_abone p set son = simdi from public.uye t
    where p.uye = any(hedefler) and t.id = p.uye and t.durum = 'etkin' and p.son < simdi - 4 returning p.adres)
  select coalesce(jsonb_agg(adres), '[]'::jsonb) into l from s;
  return jsonb_build_object('l', l);
end $$;
revoke all on function public.emir_push(text, jsonb) from public, anon, authenticated;
grant execute on function public.emir_push(text, jsonb) to service_role;
notify pgrst, 'reload schema';

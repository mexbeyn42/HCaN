-- Üyelerin profil resimleri bütün onaylı üyelere görünür (emir_foto). Temizlik işlevi alan.sql dosyasındadır.
-- sunucu.sql'den SONRA SQL Editor'de bir kez çalıştır. Tekrar çalıştırmak güvenlidir; çalıştırmak hiçbir şey silmez.
create or replace function public.emir_foto(v jsonb default '{}'::jsonb) returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare u public.uye;
begin
  select * into u from public.uye where id = auth.uid() and durum = 'etkin';
  if u.id is null then raise exception 'Üyeliğin etkin değil.' using errcode = 'PT401'; end if;
  if jsonb_typeof(v->'l') is distinct from 'array' then return '{}'::jsonb; end if;
  return coalesce((select jsonb_object_agg(p.uye, p.foto) from public.profil p join public.uye t on t.id = p.uye
    where p.foto <> '' and t.durum = 'etkin' and (not t.gizli or u.sahip or t.id = u.id)
      and p.uye::text in (select q.x from jsonb_array_elements_text(v->'l') with ordinality q(x, n) where q.n <= 40)), '{}'::jsonb);
end $$;
revoke all on function public.emir_foto(jsonb) from public, anon, authenticated;
grant execute on function public.emir_foto(jsonb) to authenticated;

notify pgrst, 'reload schema';

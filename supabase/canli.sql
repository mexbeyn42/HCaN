-- "Şu an sitede" ekranı bütün üyelere açılır. uyeler-dosya.sql'den SONRA SQL Editor'de bir kez çalıştır.
-- Tekrar çalıştırmak güvenlidir.
create or replace function public.emir_canli() returns jsonb language plpgsql security definer set search_path = '' as $$
declare u public.uye; yon boolean; simdi bigint := extract(epoch from now())::bigint;
begin
  select * into u from public.uye where id = auth.uid();
  if u.id is null or u.durum <> 'etkin' then raise exception 'Üyeliğin etkin değil.' using errcode = 'PT401'; end if;
  yon := u.rol = 'yonetici';
  -- Gizlenen üyeyi yalnızca sahip görür. Toplam süre yalnızca yöneticiye gider. Mesaj içeriği hiç gitmez.
  return jsonb_build_object('simdi', simdi, 'l', coalesce((select jsonb_agg(to_jsonb(k) order by k.son desc) from (
      select t.id, t.ad, t.rol, coalesce(p.nick, '') as nick, coalesce(p.foto, '') as foto, coalesce(n.sayfa, '') as sayfa,
        greatest(t.son, coalesce(s.son, 0), coalesce(n.zaman, 0)) as son, case when yon then coalesce(s.sn, 0) end as sn
      from public.uye t left join public.sure s on s.uye = t.id left join public.nerede n on n.uye = t.id left join public.profil p on p.uye = t.id
      where t.durum = 'etkin' and (u.sahip or not t.gizli or t.id = u.id) and greatest(t.son, coalesce(s.son, 0), coalesce(n.zaman, 0)) > simdi - 150) k), '[]'::jsonb),
    'ziyaretci', (select count(*) from public.ziyaret where son > simdi - 180));
end $$;
revoke all on function public.emir_canli() from public, anon, authenticated;
grant execute on function public.emir_canli() to authenticated;
notify pgrst, 'reload schema';

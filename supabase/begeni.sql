-- Konu beğenileri (kalp). SQL Editor'de bir kez çalıştır; tekrar çalıştırmak güvenlidir.
create table if not exists public.begeni (uye uuid not null references public.uye(id) on delete cascade, konu text not null, primary key (uye, konu));
alter table public.begeni enable row level security;
revoke all on public.begeni from anon, authenticated;

create or replace function public.emir_begeni(i text, v jsonb default '{}'::jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare u public.uye; k text := coalesce(v->>'konu', '');
begin
  select * into u from public.uye where id = auth.uid();
  if u.id is null or u.durum <> 'etkin' then raise exception 'Üyeliğin etkin değil.' using errcode = 'PT401'; end if;
  if k ~ '^[a-z0-9_-]{1,60}$' then
    if i = 'begen' and (select count(*) from public.begeni where uye = u.id) < 1000 then insert into public.begeni values (u.id, k) on conflict do nothing;
    elsif i = 'geri' then delete from public.begeni where uye = u.id and konu = k; end if;
  end if;
  return jsonb_build_object(
    'l', coalesce((select jsonb_object_agg(konu, n) from (select konu, count(*) n from public.begeni group by konu) x), '{}'::jsonb),
    'ben', coalesce((select jsonb_agg(konu) from public.begeni where uye = u.id), '[]'::jsonb));
end $$;
revoke all on function public.emir_begeni(text, jsonb) from public, anon, authenticated;
grant execute on function public.emir_begeni(text, jsonb) to authenticated;
notify pgrst, 'reload schema';

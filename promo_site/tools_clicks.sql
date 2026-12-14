-- 홍보 사이트의 사람 클릭 수 (Supabase). 보는 곳: human_click_total (전체), human_clicks (날짜별, 한국 시각)
create table public.human_clicks (
  day date primary key default (now() at time zone 'Asia/Seoul')::date,
  start_work bigint not null default 0,
  demo bigint not null default 0,
  other bigint not null default 0,
  total bigint generated always as (start_work + demo + other) stored
);
alter table public.human_clicks enable row level security;   -- 정책 없음: 밖에서는 읽지도 고치지도 못한다
revoke all on public.human_clicks from anon, authenticated;

create view public.human_click_total with (security_invoker = true) as
  select coalesce(sum(total), 0) as total, coalesce(sum(start_work), 0) as start_work, coalesce(sum(demo), 0) as demo, coalesce(sum(other), 0) as other from public.human_clicks;
revoke all on public.human_click_total from anon, authenticated;

-- 사이트가 부르는 것은 이것 하나. 한 번에 더할 수 있는 수를 묶어 둔다
create function public.add_clicks(start integer default 0, demo integer default 0, other integer default 0) returns void
language plpgsql security definer set search_path = '' as $$
declare s int := least(greatest(coalesce(start, 0), 0), 5); d int := least(greatest(coalesce(demo, 0), 0), 5); o int := least(greatest(coalesce(other, 0), 0), 40);
begin
  if s + d + o = 0 then return; end if;
  insert into public.human_clicks as h (day, start_work, demo, other) values ((now() at time zone 'Asia/Seoul')::date, s, d, o)
  on conflict (day) do update set start_work = h.start_work + excluded.start_work, demo = h.demo + excluded.demo, other = h.other + excluded.other;
end $$;
revoke all on function public.add_clicks(integer, integer, integer) from public, authenticated;
grant execute on function public.add_clicks(integer, integer, integer) to anon;

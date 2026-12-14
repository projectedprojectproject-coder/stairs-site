-- 피드백 벽의 쪽지 (Supabase). 가리기: Table Editor > feedback_notes 에서 hidden 을 켠다 (지우려면 줄을 지운다)
create table public.feedback_notes (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  name text not null default '' check (char_length(name) <= 20),
  body text not null check (char_length(body) between 1 and 200),
  color smallint not null default 0 check (color between 0 and 3),
  hidden boolean not null default false
);
alter table public.feedback_notes enable row level security;
revoke all on public.feedback_notes from anon, authenticated;
grant select on public.feedback_notes to anon;
create policy "visible notes" on public.feedback_notes for select to anon using (not hidden);

-- 너무 자주 붙이는 것 막기: 주소(IP)는 그대로 두지 않고 되돌릴 수 없게 바꾼 값만 10분쯤 둔다
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
create table private.note_senders (who text not null, at timestamptz not null default now());
create table private.note_salt (salt text not null);
insert into private.note_salt values (gen_random_uuid()::text);

create function public.add_note(body text, name text default '', color integer default 0) returns setof public.feedback_notes
language plpgsql security definer set search_path = '' as $$
declare
  b text := btrim(regexp_replace(regexp_replace(coalesce(add_note.body, ''), '[[:cntrl:]]', E'\n', 'g'), '\s*\n\s*', E'\n', 'g'), E' \n');
  n text := btrim(regexp_replace(coalesce(add_note.name, ''), '[[:cntrl:][:space:]]+', ' ', 'g'));
  w text := md5((select salt from private.note_salt) || coalesce(current_setting('request.headers', true)::json ->> 'cf-connecting-ip', ''));
begin
  if b !~ '[^[:space:]]' then raise exception 'empty'; end if;
  if char_length(b) > 200 or char_length(n) > 20 then raise exception 'long'; end if;
  if (b || ' ' || n) ~* '(https?:|www\.|[a-z0-9-]\.(com|net|org|io|kr|cn|ru|xyz|shop|top|info|biz|me|co|app|link|site|online)\M)' then raise exception 'link'; end if;
  perform pg_advisory_xact_lock(7301);
  delete from private.note_senders where at < now() - interval '10 minutes';
  if (select count(*) from private.note_senders s where s.who = w) >= 3 or (select count(*) from private.note_senders s where s.at > now() - interval '1 minute') >= 30 then raise exception 'slow'; end if;
  insert into private.note_senders (who) values (w);
  return query insert into public.feedback_notes as f (name, body, color) values (n, b, least(greatest(coalesce(add_note.color, 0), 0), 3)) returning f.*;
end $$;
revoke all on function public.add_note(text, text, integer) from public, authenticated;
grant execute on function public.add_note(text, text, integer) to anon;

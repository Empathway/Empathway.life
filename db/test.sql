-- Checks db/001_waitlist.sql in a throwaway Postgres (db/test-local.sh).
-- Made-up addresses only.
\set ON_ERROR_STOP on

-- What Supabase has before any of our SQL runs: three roles, and every new table
-- and function open to all of them. Our file has to close that.
create role anon nologin;
create role authenticated nologin;
create role service_role nologin bypassrls;
grant usage on schema public to anon, authenticated, service_role;
alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
alter default privileges in schema public grant execute on functions to anon, authenticated, service_role;

\ir 001_waitlist.sql

create function pg_temp.refused(statement text) returns void language plpgsql as $$
begin
  execute statement;
  raise exception 'was allowed: %', statement;
exception when insufficient_privilege then null;
end $$;

create function pg_temp.expect(ok boolean, what text) returns void language plpgsql as $$
begin
  if ok is not true then raise exception 'failed: %', what; end if;
  raise notice 'ok: %', what;
end $$;
grant execute on all functions in schema pg_temp to public;

-- A real entry arrives, as the server adds it. The same address again is ignored.
set role service_role;
insert into public.waitlist (email, consent_version, consented_at, delete_after)
  values ('one@example.invalid', 'waitlist-v1', now(), ((now() at time zone 'UTC') + interval '12 months')::date);
insert into public.waitlist (email, consent_version, consented_at, delete_after)
  values ('one@example.invalid', 'waitlist-v1', now(), ((now() at time zone 'UTC') + interval '12 months')::date)
  on conflict (email) do nothing;
select pg_temp.expect((select count(*) from public.waitlist) = 1, 'one entry, listed once');
reset role;

-- The public keys cannot touch the table or call the functions.
set role anon;
select pg_temp.refused('select * from public.waitlist');
select pg_temp.refused('insert into public.waitlist (email, consent_version, consented_at, delete_after) values (''x@example.invalid'', ''v'', now(), current_date)');
select pg_temp.refused('delete from public.waitlist');
select pg_temp.refused('select public.waitlist_delete(''one@example.invalid'')');
select pg_temp.refused('select public.waitlist_delete_expired()');
select pg_temp.refused('select public.waitlist_sessions_opened(''2000-01-01'')');
reset role;
set role authenticated;
select pg_temp.refused('select * from public.waitlist');
select pg_temp.refused('select public.waitlist_delete(''one@example.invalid'')');
reset role;
select pg_temp.expect(true, 'public keys are refused');

-- Row-level security on its own: even if someone grants the table again.
grant select, insert, delete on public.waitlist to anon;
set role anon;
select pg_temp.expect((select count(*) from public.waitlist) = 0, 'with a grant, anon still reads nothing');
select pg_temp.refused('insert into public.waitlist (email, consent_version, consented_at, delete_after) values (''x@example.invalid'', ''v'', now(), current_date)');
delete from public.waitlist;
reset role;
revoke all on public.waitlist from anon;
select pg_temp.expect((select count(*) from public.waitlist) = 1, 'with a grant, anon still deletes nothing');

-- No row may outlive 12 months.
do $$ begin
  insert into public.waitlist (email, consent_version, consented_at, delete_after)
    values ('long@example.invalid', 'waitlist-v1', now(), current_date + 400);
  raise exception 'a 400 day row was allowed';
exception when check_violation then null;
end $$;

-- Deleted on request.
select pg_temp.expect(public.waitlist_delete(' ONE@Example.Invalid ') = 1, 'deleted on request');
select pg_temp.expect((select count(*) from public.waitlist) = 0, 'and gone');

-- Disappears by itself after its date: one past, one today, one tomorrow.
insert into public.waitlist (email, consent_version, consented_at, delete_after) values
  ('past@example.invalid', 'waitlist-v1', now() - interval '13 months', current_date - 40),
  ('today@example.invalid', 'waitlist-v1', now() - interval '6 months', (now() at time zone 'UTC')::date),
  ('later@example.invalid', 'waitlist-v1', now() - interval '6 months', (now() at time zone 'UTC')::date + 1);
select pg_temp.expect(public.waitlist_delete_expired() = 2, 'the daily job deletes rows whose date has come');
select pg_temp.expect((select string_agg(email, ',') from public.waitlist) = 'later@example.invalid', 'and keeps the rest');

-- Sessions open: dates move earlier, never later.
select pg_temp.expect(public.waitlist_sessions_opened((current_date - interval '3 months')::date - 1) = 1, 'sessions opened brings the date forward');
select pg_temp.expect(public.waitlist_delete_expired() = 1, 'and the job then deletes it');

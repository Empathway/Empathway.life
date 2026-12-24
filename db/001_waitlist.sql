-- The sessions waitlist (DESIGN.md 18.4). Run once, in a database in the EU.
--
-- Row-level security is on and there are NO policies: the public (anon) and
-- signed-in (authenticated) keys can read and write nothing. Only the server's
-- secret key, which never reaches a browser, gets in.
--
-- There is no support_type column: DESIGN.md 12.5 says to leave that question out
-- at launch, so there is nothing to hold.

create table public.waitlist (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (email = lower(email) and length(email) <= 254 and email !~ '[[:cntrl:]]'),
  name text check (length(name) <= 80 and name !~ '[[:cntrl:]]'),
  heard_from text check (length(heard_from) <= 120 and heard_from !~ '[[:cntrl:]]'),
  consent_version text not null,
  consented_at timestamptz not null,
  delete_after date not null,
  -- No row can be set to live longer than 12 months.
  check (delete_after <= ((consented_at at time zone 'UTC') + interval '12 months')::date)
);

alter table public.waitlist enable row level security;
revoke all on public.waitlist from public, anon, authenticated;

-- The daily job (db/002_daily_deletion.sql). Returns how many rows went.
create function public.waitlist_delete_expired() returns integer
language sql set search_path = '' as $$
  with gone as (delete from public.waitlist where delete_after <= (now() at time zone 'UTC')::date returning 1)
  select count(*)::integer from gone;
$$;

-- When someone asks to be deleted:  select public.waitlist_delete('name@example.invalid');
-- 1 means deleted, 0 means the address was not there.
create function public.waitlist_delete(p_email text) returns integer
language sql set search_path = '' as $$
  with gone as (delete from public.waitlist where email = lower(trim(p_email)) returning 1)
  select count(*)::integer from gone;
$$;

-- Once, on the day sessions open:  select public.waitlist_sessions_opened('2027-06-01');
-- Every row then goes 3 months after that day, or sooner if its 12 months end first.
create function public.waitlist_sessions_opened(p_opened date) returns integer
language sql set search_path = '' as $$
  with changed as (
    update public.waitlist set delete_after = (p_opened + interval '3 months')::date
    where delete_after > (p_opened + interval '3 months')::date returning 1
  )
  select count(*)::integer from changed;
$$;

-- A function can be called through the public API unless that is taken away.
revoke execute on function public.waitlist_delete_expired(), public.waitlist_delete(text), public.waitlist_sessions_opened(date)
  from public, anon, authenticated;

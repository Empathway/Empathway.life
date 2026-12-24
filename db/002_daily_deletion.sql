-- The daily deletion job. Needs the pg_cron extension (on Supabase: Database,
-- Extensions). Run once, after 001_waitlist.sql.
--
-- NEVER RUN: the Postgres used in testing has no pg_cron. The function it calls
-- is tested (db/test-local.sh); the schedule is not. Check it with
--   select * from cron.job_run_details order by start_time desc limit 5;

create extension if not exists pg_cron;

-- 03:17 every day, database time (UTC).
select cron.schedule('waitlist-delete-expired', '17 3 * * *', 'select public.waitlist_delete_expired()');

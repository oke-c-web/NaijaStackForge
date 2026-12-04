/* ===== 05-leaderboard.sql — real Top-Five leaderboard =====
   How to run: Supabase dashboard -> SQL Editor -> New query -> paste all of this -> Run.
   What it does:
     1. Adds a points column (pts) to profiles.
     2. top_five()  — public ranking: any signed-in member can read the top 5.
     3. sync_pts(p) — a member can only update their OWN points; the database
                      refuses to lower points and caps the value.
   Safe to re-run (if not exists / or replace). If you get an error, send the exact message. */

-- 1. Points column
alter table public.profiles add column if not exists pts integer not null default 0;

-- 2. Public top 5: active members (and suspensions that have expired),
--    highest points first, ties broken by earliest joined.
create or replace function public.top_five()
returns table(username text, pts integer)
language sql stable security definer
set search_path = public
as $$
  select p.username, greatest(coalesce(p.pts,0), 0)
  from public.profiles p
  where coalesce(p.status,'active') = 'active'
     or (coalesce(p.status,'active') = 'suspended'
         and p.suspended_until is not null and p.suspended_until <= now())
  order by greatest(coalesce(p.pts,0),0) desc, p.created_at asc
  limit 5;
$$;

-- 3. A member syncs their own points (can only go up, capped at 1,000,000).
create or replace function public.sync_pts(p integer)
returns void
language plpgsql security definer
set search_path = public
as $$
begin
  if auth.uid() is null then
    raise exception 'please log in again';
  end if;
  if p is null or p < 0 or p > 1000000 then
    raise exception 'bad points value';
  end if;
  update public.profiles
     set pts = greatest(coalesce(pts,0), p)
   where id = auth.uid();
end;
$$;

-- 4. Access: signed-in members only.
revoke all on function public.top_five() from public;
revoke all on function public.sync_pts(integer) from public;
grant execute on function public.top_five() to authenticated;
grant execute on function public.sync_pts(integer) to authenticated;

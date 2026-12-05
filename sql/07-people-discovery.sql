/* ===== People You May Know + new-member welcome post =====
   Review before running. New members receive a short profile-category post
   which can be liked/commented on by members allowed to read it. Recommendations
   are limited to active, same-age-group members who are not already connected,
   blocked, or the current user. No email, DOB, gender, or phone data is returned.
*/

begin;

alter table public.profiles
  add column if not exists avatar_path text;
alter table public.profiles
  drop constraint if exists profiles_avatar_path_owner_check,
  add constraint profiles_avatar_path_owner_check
    check (avatar_path is null or split_part(avatar_path, '/', 1) = id::text);

-- Replace the draft RPC signature so it may return the protected avatar path.
drop function if exists public.people_you_may_know(integer);
create function public.people_you_may_know(result_limit integer default 20)
returns table (id uuid, username text, state text, created_at timestamp with time zone, avatar_path text)
language sql
stable
security definer
set search_path = public
as $function$
  select p.id, p.username, p.state, p.created_at, p.avatar_path
    from public.profiles p
   where auth.uid() is not null
     and public.is_active()
     and p.id <> auth.uid()
     and public.active_of(p.id)
     and public.age_group_of(p.id) = public.age_group_of(auth.uid())
     and not public.blocked_between(p.id, auth.uid())
     and not exists (
       select 1 from public.friendships f
        where (f.requester_id = auth.uid() and f.addressee_id = p.id)
           or (f.requester_id = p.id and f.addressee_id = auth.uid())
     )
   order by p.created_at desc
   limit greatest(1, least(coalesce(result_limit, 20), 20));
$function$;

revoke all on function public.people_you_may_know(integer) from public, anon;
grant execute on function public.people_you_may_know(integer) to authenticated;

-- Extend private image reads to profile avatars. Keep the same-age and block
-- boundaries; the current user's own avatar remains readable to them.
drop policy if exists "community media read visible posts" on storage.objects;
create policy "community media read visible posts" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'community-media'
    and (
      exists (select 1 from public.posts p where p.image_path = storage.objects.name)
      or exists (
        select 1 from public.profiles pr
        where pr.avatar_path = storage.objects.name
          and (
            pr.id = auth.uid()
            or public.is_admin()
            or (
              public.is_active()
              and public.active_of(pr.id)
              and public.age_group_of(pr.id) = public.age_group_of(auth.uid())
              and not public.blocked_between(pr.id, auth.uid())
            )
          )
      )
    )
  );

-- Make a neutral welcome post at signup so a new member can be discovered and
-- welcomed. The regular posts SELECT policy still governs who can see it.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $function$
declare
  d date := (new.raw_user_meta_data->>'dob')::date;
  un text := new.raw_user_meta_data->>'username';
  g text := new.raw_user_meta_data->>'gender';
  st text := new.raw_user_meta_data->>'state';
  cs text := new.raw_user_meta_data->>'current_state';
begin
  if d is null or d > (current_date - interval '13 years') then
    raise exception 'You must be 13 or older to use NaijaStackForge';
  end if;
  insert into public.profiles (id, username, gender, state, current_state)
  values (new.id, un, g, st, cs);
  insert into public.private_info (id, dob) values (new.id, d);
  insert into public.posts (author_id, body, state, category)
  values (new.id, 'Just joined NaijaStackForge — say hello!', st, 'profile');
  return new;
end;
$function$;

commit;

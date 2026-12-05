/* ===== Community media posts (review before running) =====
   Adds image posts to the existing posts/likes/comments model, with a PRIVATE
   Storage bucket. Authenticated image reads are allowed only for media linked
   to a post that the same user can already read (the posts RLS policy enforces
   active-account, age-group, hidden-content and block rules).

   Run only after reviewing this migration. Never use a service_role key in the site.
*/

begin;

alter table public.posts
  add column if not exists category text not null default 'feed',
  add column if not exists image_path text;

alter table public.posts
  drop constraint if exists posts_category_check,
  add constraint posts_category_check
    check (category = any (array['feed','gifts','giving','new_year','events','profile']::text[])),
  drop constraint if exists posts_image_path_owner_check,
  add constraint posts_image_path_owner_check
    check (image_path is null or split_part(image_path, '/', 1) = author_id::text),
  drop constraint if exists posts_body_check,
  add constraint posts_body_check
    check (char_length(btrim(body)) <= 500 and (char_length(btrim(body)) > 0 or image_path is not null));

-- Keep the existing post policy protections and additionally bind uploaded
-- image paths to the authenticated author's own Storage folder.
drop policy if exists "create posts" on public.posts;
create policy "create posts" on public.posts
  for insert to authenticated
  with check (
    author_id = auth.uid()
    and is_active()
    and (image_path is null or split_part(image_path, '/', 1) = auth.uid()::text)
  );

drop policy if exists "edit own posts" on public.posts;
create policy "edit own posts" on public.posts
  for update to authenticated
  using (author_id = auth.uid() and not hidden)
  with check (
    author_id = auth.uid()
    and (image_path is null or split_part(image_path, '/', 1) = auth.uid()::text)
  );

-- Private means there is no public URL. The app downloads through the
-- authenticated Supabase client, which is also checked by storage.objects RLS.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('community-media', 'community-media', false, 5242880,
        array['image/jpeg','image/png','image/webp']::text[])
on conflict (id) do update set
  name = excluded.name,
  public = false,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- A member can only upload/update/delete objects in their own uid/ folder.
drop policy if exists "community media upload own" on storage.objects;
create policy "community media upload own" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'community-media'
    and public.is_active()
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "community media update own" on storage.objects;
create policy "community media update own" on storage.objects
  for update to authenticated
  using (
    bucket_id = 'community-media'
    and (storage.foldername(name))[1] = auth.uid()::text
  )
  with check (
    bucket_id = 'community-media'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "community media delete own" on storage.objects;
create policy "community media delete own" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'community-media'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- Images are downloadable only when attached to a post visible to this member.
-- The SELECT on public.posts inside EXISTS is itself subject to the existing
-- posts RLS policy, so age-group and block restrictions are preserved.
drop policy if exists "community media read visible posts" on storage.objects;
create policy "community media read visible posts" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'community-media'
    and exists (
      select 1 from public.posts p
      where p.image_path = storage.objects.name
    )
  );

commit;

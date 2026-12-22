-- 1. Storage bucket: public read, JPEG only, max 1 MB
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('provider-photos', 'provider-photos', true, 1048576, array['image/jpeg'])
on conflict (id) do nothing;

-- 2. Each user may only touch files inside their own folder (named after their user id)
create policy "providers upload own photos" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'provider-photos'
              and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "providers read own photos" on storage.objects
  for select to authenticated
  using (bucket_id = 'provider-photos'
         and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "providers update own photos" on storage.objects
  for update to authenticated
  using (bucket_id = 'provider-photos'
         and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "providers delete own photos" on storage.objects
  for delete to authenticated
  using (bucket_id = 'provider-photos'
         and (storage.foldername(name))[1] = (select auth.uid())::text);

-- 3. A NEW or CHANGED photo sends the listing back for approval. Removing one does not.
create or replace function public.reset_status_on_edit()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if not public.is_admin() and (
       (new.category_id, new.full_name, new.phone, new.area, new.bio, new.experience_years)
         is distinct from
       (old.category_id, old.full_name, old.phone, old.area, old.bio, old.experience_years)
       or (new.photo_url is not null and new.photo_url is distinct from old.photo_url)
     )
  then
    new.status := 'pending';
  end if;
  return new;
end;
$$;
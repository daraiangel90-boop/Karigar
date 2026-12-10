-- 1. Helper: is the current user an admin?
create or replace function public.is_admin()
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'admin'
  )
$$;
grant execute on function public.is_admin() to anon, authenticated;

-- 2. Admins can read every listing (pending and rejected included)
create policy "admins read all providers" on providers
  for select using (public.is_admin());

-- 3. Admin: change status, featured and verified
create or replace function public.admin_update_provider(
  p_id uuid, p_status text, p_is_featured boolean,
  p_featured_until timestamptz, p_is_verified boolean)
returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if not public.is_admin() then raise exception 'Not allowed'; end if;
  update public.providers
  set status = p_status,
      is_featured = p_is_featured,
      featured_until = case when p_is_featured then p_featured_until else null end,
      is_verified = p_is_verified
  where id = p_id;
end;
$$;

-- 4. Admin: add a provider who agreed over WhatsApp
create or replace function public.admin_add_provider(
  p_category_id int, p_full_name text, p_phone text, p_area text,
  p_bio text, p_experience_years int)
returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if not public.is_admin() then raise exception 'Not allowed'; end if;
  insert into public.providers
    (category_id, full_name, phone, area, bio, experience_years,
     status, consented_at, consent_source)
  values
    (p_category_id, p_full_name, p_phone, p_area, p_bio, p_experience_years,
     'approved', now(), 'whatsapp');
end;
$$;

-- 5. Admin: delete a listing
create or replace function public.admin_delete_provider(p_id uuid)
returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if not public.is_admin() then raise exception 'Not allowed'; end if;
  delete from public.providers where id = p_id;
end;
$$;

-- 6. Only logged-in users may call the admin functions
revoke execute on function public.admin_update_provider(uuid, text, boolean, timestamptz, boolean) from public, anon;
revoke execute on function public.admin_add_provider(int, text, text, text, text, int) from public, anon;
revoke execute on function public.admin_delete_provider(uuid) from public, anon;
grant execute on function public.admin_update_provider(uuid, text, boolean, timestamptz, boolean) to authenticated;
grant execute on function public.admin_add_provider(int, text, text, text, text, int) to authenticated;
grant execute on function public.admin_delete_provider(uuid) to authenticated;

-- 7. If a provider edits their public details, send the listing back for review
create or replace function public.reset_status_on_edit()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if not public.is_admin()
     and (new.category_id, new.full_name, new.phone, new.area, new.bio, new.experience_years)
         is distinct from
         (old.category_id, old.full_name, old.phone, old.area, old.bio, old.experience_years)
  then
    new.status := 'pending';
  end if;
  return new;
end;
$$;

create trigger providers_reset_status
  before update on providers
  for each row execute function public.reset_status_on_edit();
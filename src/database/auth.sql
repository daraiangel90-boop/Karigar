
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, role, name, phone)
  values (
    new.id,
    case when new.raw_user_meta_data->>'role' = 'provider' then 'provider' else 'user' end,
    new.raw_user_meta_data->>'name',
    new.raw_user_meta_data->>'phone'
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 2. New listing columns: verified badge and proof of consent
alter table providers
  add column is_verified boolean not null default false,
  add column consented_at timestamptz,
  add column consent_source text check (consent_source in ('self', 'whatsapp'));

-- 3. Data quality: Nepali mobile numbers only, one listing per account
alter table providers add constraint phone_format check (phone ~ '^9[78][0-9]{8}$');
create unique index providers_one_per_user on providers(user_id) where user_id is not null;

-- 4. Insert rule now also blocks self-verification
drop policy "providers create own pending listing" on providers;
create policy "providers create own pending listing" on providers
  for insert to authenticated
  with check (auth.uid() = user_id and status = 'pending'
              and is_featured = false and is_verified = false);

-- 5. Providers may edit or delete only their own listing, and only safe columns
grant update (category_id, full_name, phone, area, bio, experience_years, photo_url)
  on providers to authenticated;
grant delete on providers to authenticated;
create policy "providers edit own listing" on providers
  for update to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "providers delete own listing" on providers
  for delete to authenticated using (auth.uid() = user_id);

-- 6. Users may edit their own name and phone, but never their role
grant update (name, phone) on profiles to authenticated;
create policy "update own profile" on profiles
  for update to authenticated
  using (auth.uid() = id) with check (auth.uid() = id);
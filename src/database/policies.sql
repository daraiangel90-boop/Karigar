-- ALREADY APPLIED in Supabase (reference copy)
alter table profiles enable row level security;
alter table categories enable row level security;
alter table providers enable row level security;
alter table reviews enable row level security;

create policy "categories readable by all" on categories for select using (true);
create policy "approved providers readable by all" on providers for select using (status = 'approved');
create policy "providers see own listing" on providers for select using (auth.uid() = user_id);
create policy "providers create own pending listing" on providers
  for insert to authenticated
  with check (auth.uid() = user_id and status = 'pending' and is_featured = false);
create policy "reviews readable by all" on reviews for select using (true);
create policy "users add own review" on reviews
  for insert to authenticated with check (auth.uid() = user_id);
create policy "read own profile" on profiles for select using (auth.uid() = id);
create policy "create own profile" on profiles
  for insert to authenticated
  with check (auth.uid() = id and role in ('user','provider'));

grant usage on schema public to anon, authenticated;
grant select on categories to anon, authenticated;
grant select on providers to anon, authenticated;
grant insert on providers to authenticated;
grant select on reviews to anon, authenticated;
grant insert on reviews to authenticated;
grant select, insert on profiles to authenticated;
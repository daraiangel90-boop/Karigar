-- ===== REVIEWS =====
alter table reviews add column reviewer_name text;
alter table reviews add constraint one_review_per_user unique (provider_id, user_id);
alter table reviews add constraint comment_length
  check (comment is null or char_length(comment) <= 500);

-- Fill in the reviewer's first name on the server, so it can't be faked
create or replace function public.set_reviewer_name()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  new.reviewer_name := coalesce(
    nullif(split_part((select name from public.profiles where id = new.user_id), ' ', 1), ''),
    'User');
  return new;
end;
$$;

create trigger reviews_set_name
  before insert on reviews
  for each row execute function public.set_reviewer_name();

-- Only approved providers can be reviewed, and never your own listing
drop policy "users add own review" on reviews;
create policy "users review approved providers they do not own" on reviews
  for insert to authenticated
  with check (
    auth.uid() = user_id
    and provider_id in (
      select id from providers
      where status = 'approved' and user_id is distinct from auth.uid()
    )
  );

grant delete on reviews to authenticated;
create policy "users delete own review" on reviews
  for delete to authenticated using (auth.uid() = user_id);

-- ===== REPORTS =====
create table reports (
  id uuid primary key default gen_random_uuid(),
  review_id uuid not null references reviews(id) on delete cascade,
  reporter_id uuid not null references profiles(id) on delete cascade,
  reason text not null check (char_length(reason) between 1 and 300),
  created_at timestamptz default now(),
  unique (review_id, reporter_id)
);

alter table reports enable row level security;
create policy "users create own reports" on reports
  for insert to authenticated with check (auth.uid() = reporter_id);
create policy "admins read reports" on reports
  for select using (public.is_admin());
grant select, insert on reports to authenticated;

create or replace function public.admin_delete_review(p_id uuid)
returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if not public.is_admin() then raise exception 'Not allowed'; end if;
  delete from public.reviews where id = p_id;
end;
$$;

create or replace function public.admin_dismiss_report(p_id uuid)
returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if not public.is_admin() then raise exception 'Not allowed'; end if;
  delete from public.reports where id = p_id;
end;
$$;

-- ===== ACCOUNT DELETION =====
create or replace function public.delete_my_account()
returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if auth.uid() is null then raise exception 'Not logged in'; end if;
  if public.is_admin() then raise exception 'Admin accounts cannot be deleted here'; end if;
  delete from auth.users where id = auth.uid();
end;
$$;

-- ===== PERMISSIONS FOR THE NEW FUNCTIONS =====
revoke execute on function public.admin_delete_review(uuid) from public, anon;
revoke execute on function public.admin_dismiss_report(uuid) from public, anon;
revoke execute on function public.delete_my_account() from public, anon;
grant execute on function public.admin_delete_review(uuid) to authenticated;
grant execute on function public.admin_dismiss_report(uuid) to authenticated;
grant execute on function public.delete_my_account() to authenticated;
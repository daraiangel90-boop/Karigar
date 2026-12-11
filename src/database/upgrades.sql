-- 1. Table of upgrade requests
create table upgrade_requests (
  id uuid primary key default gen_random_uuid(),
  provider_id uuid not null references providers(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  plan text not null check (plan in ('featured', 'verified')),
  payment_method text not null check (payment_method in ('esewa', 'khalti')),
  payment_reference text not null,
  status text not null default 'pending' check (status in ('pending', 'activated', 'rejected')),
  created_at timestamptz default now(),
  unique (payment_method, payment_reference)
);

-- one pending request per provider per plan
create unique index one_pending_request
  on upgrade_requests (provider_id, plan) where status = 'pending';

-- 2. Security
alter table upgrade_requests enable row level security;

create policy "users read own requests" on upgrade_requests
  for select using (auth.uid() = user_id);

create policy "admins read all requests" on upgrade_requests
  for select using (public.is_admin());

create policy "users create own pending requests" on upgrade_requests
  for insert to authenticated
  with check (
    auth.uid() = user_id
    and status = 'pending'
    and provider_id in (select id from providers where user_id = auth.uid())
  );

grant select, insert on upgrade_requests to authenticated;

-- 3. Admin: activate or reject a request
create or replace function public.admin_resolve_request(p_id uuid, p_activate boolean)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  r public.upgrade_requests%rowtype;
begin
  if not public.is_admin() then raise exception 'Not allowed'; end if;

  select * into r from public.upgrade_requests where id = p_id;
  if not found then raise exception 'Request not found'; end if;
  if r.status <> 'pending' then raise exception 'Request already handled'; end if;

  if p_activate then
    if r.plan = 'featured' then
      update public.providers
      set is_featured = true,
          featured_until = greatest(coalesce(featured_until, now()), now()) + interval '30 days'
      where id = r.provider_id;
    else
      update public.providers set is_verified = true where id = r.provider_id;
    end if;
    update public.upgrade_requests set status = 'activated' where id = p_id;
  else
    update public.upgrade_requests set status = 'rejected' where id = p_id;
  end if;
end;
$$;

revoke execute on function public.admin_resolve_request(uuid, boolean) from public, anon;
grant execute on function public.admin_resolve_request(uuid, boolean) to authenticated;
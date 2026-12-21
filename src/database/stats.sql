create table provider_events (
  id bigint generated always as identity primary key,
  provider_id uuid not null references providers(id) on delete cascade,
  event_type text not null check (event_type in ('view', 'call', 'whatsapp')),
  created_at timestamptz not null default now()
);

create index provider_events_lookup on provider_events (provider_id, created_at);

-- RLS on with no policies and no grants: nobody touches this table directly
alter table provider_events enable row level security;

-- Anyone may log an event, but only for an approved provider, and never for their own listing
create or replace function public.log_provider_event(p_provider uuid, p_type text)
returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if p_type not in ('view', 'call', 'whatsapp') then return; end if;
  insert into public.provider_events (provider_id, event_type)
  select p.id, p_type
  from public.providers p
  where p.id = p_provider
    and p.status = 'approved'
    and p.user_id is distinct from (select auth.uid());
end;
$$;

-- A provider reads only their own totals
create or replace function public.my_stats(p_days int default 7)
returns table (views bigint, calls bigint, whatsapps bigint)
language sql stable security definer set search_path = ''
as $$
  select
    count(*) filter (where e.event_type = 'view'),
    count(*) filter (where e.event_type = 'call'),
    count(*) filter (where e.event_type = 'whatsapp')
  from public.provider_events e
  join public.providers p on p.id = e.provider_id
  where p.user_id = (select auth.uid())
    and e.created_at > now() - make_interval(days => least(greatest(p_days, 1), 90));
$$;

revoke execute on function public.log_provider_event(uuid, text) from public;
grant execute on function public.log_provider_event(uuid, text) to anon, authenticated;

revoke execute on function public.my_stats(int) from public, anon;
grant execute on function public.my_stats(int) to authenticated;
alter table providers add column available_until timestamptz;

-- providers may change only this column (the earlier grant listed other columns)
grant update (available_until) on providers to authenticated;

-- never allow "available" for more than 12 hours ahead, even if someone edits the app code
create or replace function public.cap_availability()
returns trigger
language plpgsql set search_path = ''
as $$
begin
  if new.available_until is not null
     and new.available_until > now() + interval '12 hours' then
    new.available_until := now() + interval '12 hours';
  end if;
  return new;
end;
$$;

create trigger providers_cap_availability
  before insert or update on providers
  for each row execute function public.cap_availability();
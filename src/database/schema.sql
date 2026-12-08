-- ALREADY APPLIED in Supabase (reference copy)
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'user' check (role in ('user','provider','admin')),
  name text,
  phone text,
  created_at timestamptz default now()
);

create table categories (
  id serial primary key,
  name_en text not null,
  name_ne text not null,
  icon text
);

create table providers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete cascade,
  category_id int not null references categories(id),
  full_name text not null,
  phone text not null,
  area text not null,
  bio text,
  experience_years int default 0,
  photo_url text,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  is_featured boolean not null default false,
  featured_until timestamptz,
  created_at timestamptz default now()
);

create table reviews (
  id uuid primary key default gen_random_uuid(),
  provider_id uuid not null references providers(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  rating int not null check (rating between 1 and 5),
  comment text,
  created_at timestamptz default now()
);
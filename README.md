
# Heritage Smoke Supply (React + Supabase)

Brand-themed gold-on-black e‑commerce catalog with customer accounts and an admin back office.

## Features
- Customer signup/login (email + password) with profile name
- Admin login page and protected admin dashboard
- Products CRUD with image uploads (Supabase Storage)
- Public product catalog with gold/black theme to match your logo
- Supabase Row-Level Security (admins can write; public can read active products)

## 1) Supabase setup

In SQL Editor run:

```sql
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users on delete cascade,
  email text unique,
  display_name text,
  role text not null default 'customer',
  created_at timestamp with time zone default now()
);

create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, display_name)
  values (new.id, new.email, split_part(new.email, '@', 1))
  on conflict (id) do nothing;
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  price_cents integer not null check (price_cents >= 0),
  image_url text,
  active boolean not null default true,
  created_at timestamp with time zone default now()
);

alter table public.profiles enable row level security;
alter table public.products enable row level security;

-- Read own profile or any if admin
create policy profiles_read_self on public.profiles
for select using (
  auth.uid() = id
  or exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
);

-- Everyone can read active products
create policy products_read_all on public.products
for select using (active = true);

-- Admin write
create policy products_admin_write on public.products
for all using (
  exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
) with check (
  exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
);
```

**Storage**: create bucket `product-images` (public read).  
Write policy for authenticated users (or just admins) like:

```sql
exists (select 1 from public.profiles p where p.id = auth.uid()) -- or add AND p.role='admin'
```

**Promote your admin:**

```sql
update public.profiles set role = 'admin' where email = 'YOUR_ADMIN_EMAIL';
```

## 2) Local run

Create `.env.local` in the project root:

```
VITE_SUPABASE_URL=YOUR_URL
VITE_SUPABASE_ANON_KEY=YOUR_ANON_KEY
```

Then:

```bash
npm i
npm run dev
```

## 3) Deploy

Push to GitHub, import into Vercel, set the same env vars in the project settings, and deploy.


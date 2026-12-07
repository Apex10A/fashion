-- The Rail: tables, read access and grants. Safe to run more than once.
-- Run in the Supabase dashboard: SQL Editor -> New query -> paste -> Run.

create table if not exists public.stores (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  whatsapp text not null,
  currency text not null default 'NGN',
  theme jsonb not null default '{}'::jsonb
);

create table if not exists public.outfits (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores (id) on delete cascade,
  slug text not null,
  name text not null,
  -- One short word painted large on the wall behind the rail (e.g. Sunset).
  place text not null,
  price integer not null check (price >= 0),
  shirt_colour text not null,
  trouser_pattern text not null,
  fabric text not null,
  fit text not null,
  made_in text not null,
  shirt_sizes text[] not null default '{}',
  waist_sizes text[] not null default '{}',
  -- Pocket patch on the front photo, as fractions: {"x","y","width","height"}.
  patch jsonb not null,
  sort integer not null default 0,
  published boolean not null default false,
  unique (store_id, slug)
);

create table if not exists public.outfit_images (
  id uuid primary key default gen_random_uuid(),
  outfit_id uuid not null references public.outfits (id) on delete cascade,
  kind text not null check (kind in ('shirt_front', 'shirt_back', 'trousers', 'model')),
  url text not null,
  width integer not null check (width > 0),
  height integer not null check (height > 0),
  unique (outfit_id, kind)
);

create index if not exists outfits_store_sort on public.outfits (store_id, sort);

alter table public.stores enable row level security;
alter table public.outfits enable row level security;
alter table public.outfit_images enable row level security;

-- Anyone may read stores and published outfits. Writes come in build step 7.
drop policy if exists "Public read" on public.stores;
create policy "Public read" on public.stores for select using (true);

drop policy if exists "Public read of published" on public.outfits;
create policy "Public read of published" on public.outfits for select using (published);

drop policy if exists "Public read of published" on public.outfit_images;
create policy "Public read of published" on public.outfit_images for select using (
  exists (select 1 from public.outfits o where o.id = outfit_id and o.published)
);

grant usage on schema public to anon, authenticated;
grant select on public.stores, public.outfits, public.outfit_images to anon, authenticated;

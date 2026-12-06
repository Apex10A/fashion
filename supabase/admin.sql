-- The Rail: admin access for build step 7. Run after schema.sql. Safe to run again.
-- Before running, put your own email in the insert at the bottom.

create table if not exists public.admins (
  email text primary key
);
alter table public.admins enable row level security;

-- True when the signed-in user's email is on the admins list.
-- security definer so it can read admins without opening that table to anyone.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.admins
    where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;
grant execute on function public.is_admin() to anon, authenticated;

-- Admins may read unpublished outfits too, and change everything.
drop policy if exists "Admins read all" on public.outfits;
create policy "Admins read all" on public.outfits for select to authenticated using (public.is_admin());
drop policy if exists "Admins write" on public.outfits;
create policy "Admins write" on public.outfits for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Admins read all" on public.outfit_images;
create policy "Admins read all" on public.outfit_images for select to authenticated using (public.is_admin());
drop policy if exists "Admins write" on public.outfit_images;
create policy "Admins write" on public.outfit_images for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Admins write" on public.stores;
create policy "Admins write" on public.stores for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

grant insert, update, delete on public.outfits, public.outfit_images to authenticated;
grant update on public.stores to authenticated;

-- Photo storage: anyone can view, only admins can upload, replace or delete.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('products', 'products', true, 5242880, array['image/webp', 'image/png', 'image/jpeg'])
on conflict (id) do update set public = true, file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Admins upload products" on storage.objects;
create policy "Admins upload products" on storage.objects for insert to authenticated
  with check (bucket_id = 'products' and public.is_admin());
drop policy if exists "Admins change products" on storage.objects;
create policy "Admins change products" on storage.objects for update to authenticated
  using (bucket_id = 'products' and public.is_admin());
drop policy if exists "Admins delete products" on storage.objects;
create policy "Admins delete products" on storage.objects for delete to authenticated
  using (bucket_id = 'products' and public.is_admin());

-- Who may sign in to /admin. Replace with your email, then run.
insert into public.admins (email) values ('YOUR-EMAIL@example.com') on conflict do nothing;

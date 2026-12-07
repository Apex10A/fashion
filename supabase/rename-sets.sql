-- One-off: moves the six demo sets from place names to fabric names.
-- Safe in any order and safe to run again:
--   if the new set already exists (seed.sql ran first), the old place-named set is deleted;
--   otherwise the old set is renamed in place.
-- Their photos rows go with them (on delete cascade). Then run supabase/seed.sql.

with names (old_slug, new_slug, new_name, new_place) as (
  values
    ('marina', 'sunset-geo', 'Sunset Geo Set', 'Sunset'),
    ('ikoyi', 'cobalt-crown', 'Cobalt Crown Set', 'Cobalt'),
    ('surulere', 'palm-gold', 'Palm Gold Set', 'Palm'),
    ('yaba', 'crimson-line', 'Crimson Line Set', 'Crimson'),
    ('ajah', 'indigo-wave', 'Indigo Wave Set', 'Indigo'),
    ('lekki', 'wine-ochre', 'Wine & Ochre Set', 'Wine')
),
store as (select id from public.stores where slug = 'sade-atelier'),
dropped as (
  delete from public.outfits o
  using names n, store s
  where o.store_id = s.id and o.slug = n.old_slug
    and exists (select 1 from public.outfits x where x.store_id = s.id and x.slug = n.new_slug)
  returning o.slug
)
update public.outfits o
set slug = n.new_slug, name = n.new_name, place = n.new_place
from names n, store s
where o.store_id = s.id and o.slug = n.old_slug
  and n.old_slug not in (select slug from dropped)
  and not exists (select 1 from public.outfits x where x.store_id = s.id and x.slug = n.new_slug);

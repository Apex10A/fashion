-- One-off: renames the six demo sets from place names to fabric names.
-- Run this BEFORE supabase/seed.sql (SQL Editor -> New query -> paste -> Run).
-- It renames the existing rows in place, so the seed then updates them instead of adding six new sets.
-- Safe to run more than once: rows already renamed are left alone.

update public.outfits set slug = 'sunset-geo', name = 'Sunset Geo Set', place = 'Sunset'
where slug = 'marina' and store_id = (select id from public.stores where slug = 'sade-atelier');
update public.outfits set slug = 'cobalt-crown', name = 'Cobalt Crown Set', place = 'Cobalt'
where slug = 'ikoyi' and store_id = (select id from public.stores where slug = 'sade-atelier');
update public.outfits set slug = 'palm-gold', name = 'Palm Gold Set', place = 'Palm'
where slug = 'surulere' and store_id = (select id from public.stores where slug = 'sade-atelier');
update public.outfits set slug = 'crimson-line', name = 'Crimson Line Set', place = 'Crimson'
where slug = 'yaba' and store_id = (select id from public.stores where slug = 'sade-atelier');
update public.outfits set slug = 'indigo-wave', name = 'Indigo Wave Set', place = 'Indigo'
where slug = 'ajah' and store_id = (select id from public.stores where slug = 'sade-atelier');
update public.outfits set slug = 'wine-ochre', name = 'Wine & Ochre Set', place = 'Wine'
where slug = 'lekki' and store_id = (select id from public.stores where slug = 'sade-atelier');

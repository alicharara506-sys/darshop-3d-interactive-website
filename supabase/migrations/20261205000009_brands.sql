-- The 25 brands DAR Building Materials sells (2026-12-05), same list as src/brands.js.
-- Logos are files in public/brands; NULL logo_url = no official logo found yet (the site shows the name).
-- Needs 20261126000007_admin_v2.sql first (it adds brands.logo_url). Safe to run more than once.
insert into public.brands (id, name, color, logo_url, sort) values
  ('total', 'TOTAL', '#0b7480', '/brands/total.webp', 1),
  ('jadever', 'Jadever', '#1f7a37', '/brands/jadever.webp', 2),
  ('meakida', 'Meakida', '#2f6b5c', '/brands/meakida.webp', 3),
  ('mg', 'MG', '#15171a', NULL, 4),
  ('cat', 'CAT', '#ffcd11', '/brands/cat.webp', 5),
  ('777', '777', '#15171a', NULL, 6),
  ('strong-arm', 'Strong Arm', '#15171a', NULL, 7),
  ('first', 'First', '#15171a', NULL, 8),
  ('grohe', 'GROHE', '#004a94', '/brands/grohe.svg', 9),
  ('vinus', 'VINUS', '#15171a', NULL, 10),
  ('siena', 'Siena', '#1f2124', '/brands/siena.webp', 11),
  ('cielo', 'Cielo', '#1d1d1b', '/brands/cielo.svg', 12),
  ('espania', 'ESPANIA', '#15171a', NULL, 13),
  ('konnice', 'KONNICE', '#cc151d', '/brands/konnice.webp', 14),
  ('chint', 'CHINT', '#1e50e6', '/brands/chint.webp', 15),
  ('starsat', 'STARSAT', '#ed1c2e', '/brands/starsat.webp', 16),
  ('build-master', 'Build Master', '#e96656', '/brands/build-master.webp', 17),
  ('stronghold', 'Stronghold', '#15171a', NULL, 18),
  ('meggo', 'MEGGO', '#15171a', NULL, 19),
  ('ff', 'FF', '#15171a', '/brands/ff.webp', 20),
  ('conan', 'Conan', '#fe9e1b', '/brands/conan.webp', 21),
  ('3m', '3M', '#ff0000', '/brands/3m.svg', 22),
  ('deutsch-color', 'Deutsch Color', '#f5c400', '/brands/deutsch-color.svg', 23),
  ('hadco', 'HADCO', '#0f2b38', '/brands/hadco.webp', 24),
  ('vimar', 'VIMAR', '#15171a', '/brands/vimar.svg', 25)
on conflict (id) do update set name = excluded.name, color = excluded.color, logo_url = excluded.logo_url, sort = excluded.sort;

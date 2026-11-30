-- DAR's shop categories, 2026-11-20. The website has 5 main categories: Tools, Electrical, Plumbing,
-- Building Materials and Home Appliances. Tools groups TOTAL's 11 categories (the website does the
-- grouping, see src/categories.js), so the table keeps leaf categories only.
-- Adds electrical, plumbing, building and appliances, re-orders all 15, and moves the products that fit.
-- Safe to run more than once.

insert into public.categories (id, sort, name_en, name_fr, name_ar) values
  ('electrical', 0, 'Electrical', 'Électricité', 'كهربا'),
  ('plumbing', 1, 'Plumbing', 'Plomberie', 'صحّية'),
  ('building', 2, 'Building Materials', 'Matériaux de construction', 'مواد بناء'),
  ('appliances', 3, 'Home Appliances', 'Électroménager', 'أجهزة منزلية'),
  ('power', 4, 'Power Tools', 'Outillage électrique', 'عدّة كهربائية'),
  ('accessories', 5, 'Power Tools Accessories', 'Accessoires d’outillage', 'ملحقات العدّة الكهربائية'),
  ('hand', 6, 'Hand Tools', 'Outils à main', 'أدوات يدوية'),
  ('measure', 7, 'Measuring Tools', 'Outils de mesure', 'أدوات قياس'),
  ('garden', 8, 'Garden Tools', 'Outils de jardin', 'أدوات حديقة'),
  ('construction', 9, 'Small Construction Equipment', 'Petit matériel de chantier', 'معدّات بناء صغيرة'),
  ('welding', 10, 'Welding Machines', 'Postes à souder', 'ماكينات لحام'),
  ('air', 11, 'Air Tools', 'Outils pneumatiques', 'عدّة هوائية'),
  ('safety', 12, 'Safety Products', 'Équipements de sécurité', 'معدّات سلامة'),
  ('generators', 13, 'Generators', 'Groupes électrogènes', 'مولّدات'),
  ('pumps', 14, 'Water Pumps', 'Pompes à eau', 'مضخات مياه')
on conflict (id) do update set sort = excluded.sort, name_en = excluded.name_en, name_fr = excluded.name_fr, name_ar = excluded.name_ar;

update public.products set category_id = 'electrical' where id in ('total-electrical-test-kit-3-pcs-total-tos23068', 'total-electric-soldering-iron-60w-total-tet2606', 'total-headlamp-total-thl013aaa5', 'total-socket-tester-total-tesst30002', 'total-li-ion-soldering-iron-battery-and-charger-not-included-total-tsili2001', 'jadever-electric-extension-cord-jadever', 'jadever-non-contact-ac-voltage-detector-jadever-jdtp3501', 'jadever-4-way-extension-socket-jadever-jdej7304');
update public.products set category_id = 'plumbing' where id in ('jadever-drain-auger-jadever-jddd3345');
update public.products set category_id = 'building' where id in ('jadever-wheelbarrow-jadever-jdwb1f01', 'jadever-wheelbarrow-jadever-jdwb8f01');

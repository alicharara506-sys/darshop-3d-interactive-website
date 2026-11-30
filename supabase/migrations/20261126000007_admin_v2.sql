-- New admin panel (2026-11-26): products in 3 languages, the website's categories, photos.
-- Safe to run more than once. Run the whole file in Supabase > SQL Editor.

-- 1. Products: name and description in English, French and Arabic.
--    "name" stays the English name (orders and old code use it).
alter table public.products add column if not exists name_fr text;
alter table public.products add column if not exists name_ar text;
alter table public.products add column if not exists description_en text;
alter table public.products add column if not exists description_fr text;
alter table public.products add column if not exists description_ar text;
alter table public.products add column if not exists featured boolean not null default false;

-- 2. Categories as on the website: 5 departments (Tools has TOTAL's 11 sub-categories) and Painting.
alter table public.categories add column if not exists parent text;          -- 'tools' for tool sub-categories
alter table public.categories add column if not exists coming_soon boolean not null default false;

insert into public.categories (id, sort, name_en, name_fr, name_ar, parent, coming_soon) values
  ('electrical', 0, 'Electrical', 'Électricité', 'الكهربا', null, false),
  ('plumbing', 1, 'Plumbing', 'Plomberie', 'السمكرة', null, false),
  ('building', 2, 'Building Materials', 'Matériaux de construction', 'مواد البناء', null, false),
  ('appliances', 3, 'Home Appliances', 'Électroménager', 'الأدوات المنزلية', null, false),
  ('painting', 4, 'Painting', 'Peinture', 'الدهان', null, true),
  ('power', 10, 'Power Tools', 'Outillage électrique', 'عدّة كهربائية', 'tools', false),
  ('accessories', 11, 'Power Tools Accessories', 'Accessoires d’outillage', 'ملحقات العدّة الكهربائية', 'tools', false),
  ('hand', 12, 'Hand Tools', 'Outils à main', 'أدوات يدوية', 'tools', false),
  ('measure', 13, 'Measuring Tools', 'Outils de mesure', 'أدوات قياس', 'tools', false),
  ('garden', 14, 'Garden Tools', 'Outils de jardin', 'أدوات حديقة', 'tools', false),
  ('construction', 15, 'Small Construction Equipment', 'Petit matériel de chantier', 'معدّات بناء صغيرة', 'tools', false),
  ('welding', 16, 'Welding Machines', 'Postes à souder', 'ماكينات تلحيم', 'tools', false),
  ('air', 17, 'Air Tools', 'Outils pneumatiques', 'عدّة هوائية', 'tools', false),
  ('safety', 18, 'Safety Products', 'Équipements de sécurité', 'معدّات سلامة', 'tools', false),
  ('generators', 19, 'Generators', 'Groupes électrogènes', 'مولّدات', 'tools', false),
  ('pumps', 20, 'Water Pumps', 'Pompes à eau', 'مضخات مياه', 'tools', false)
on conflict (id) do update set sort = excluded.sort, name_en = excluded.name_en, name_fr = excluded.name_fr,
  name_ar = excluded.name_ar, parent = excluded.parent, coming_soon = excluded.coming_soon;

-- Products that belong to the new departments (same moves as the 2026-11-20 file).
update public.products set category_id = 'electrical' where id in ('total-electrical-test-kit-3-pcs-total-tos23068', 'total-electric-soldering-iron-60w-total-tet2606', 'total-headlamp-total-thl013aaa5', 'total-socket-tester-total-tesst30002', 'total-li-ion-soldering-iron-battery-and-charger-not-included-total-tsili2001', 'jadever-electric-extension-cord-jadever', 'jadever-non-contact-ac-voltage-detector-jadever-jdtp3501', 'jadever-4-way-extension-socket-jadever-jdej7304');
update public.products set category_id = 'plumbing' where id in ('jadever-drain-auger-jadever-jddd3345');
update public.products set category_id = 'building' where id in ('jadever-wheelbarrow-jadever-jdwb1f01', 'jadever-wheelbarrow-jadever-jdwb8f01');

-- 3. Brands: DAR can add more brands from the admin panel later.
alter table public.brands add column if not exists logo_url text;

-- 4. Product photos: the official photos already on the website (only where none is set).
update public.products p set image_url = v.url
from (values
  ('total-3-pcs-abrasive-brush-total-tac38033', '/products/catalog/TAC38033.webp'),
  ('total-safety-boots-total-tsp201sb', '/products/catalog/TSP201SB.webp'),
  ('total-2-way-hose-connector-total-thhc1202', '/products/catalog/THHC1202.webp'),
  ('total-fast-intelligent-charger-total-tfcli2001', '/products/catalog/TFCLI2001.webp'),
  ('total-hose-reel-total-thhr40122', '/products/catalog/THHR40122.webp'),
  ('total-steel-ladder-2-steps-total-thlad09021', '/products/catalog/THLAD09021.webp'),
  ('total-5l-pressure-sprayer-total-thspp30502', '/products/catalog/THSPP30502.webp'),
  ('total-total-55-pcs-screwdriver-bit-set-tacsd30556', '/products/catalog/TACSD30556.webp'),
  ('total-mini-grinder-total-tg513326', '/products/catalog/TG513326.webp'),
  ('total-li-ion-mini-chain-saw-total-tgsli2068', '/products/catalog/TGSLI2068.webp'),
  ('total-total-tools-bag-tht261325', '/products/catalog/THT261325.webp'),
  ('total-safety-boots-sb-total-tsp205sb', '/products/catalog/TSP206SB.webp'),
  ('total-angle-square-total-tmt61212', '/products/catalog/TMT61212.webp'),
  ('total-metal-cutting-disc-set-total-tac22111550', '/products/catalog/TAC22111550.webp'),
  ('total-vacuum-cleaner-wet-dry-total-tvc14301', '/products/catalog/TVC14301.webp'),
  ('total-plastic-trigger-nozzle-total-thws010901', '/products/catalog/THWS010901.webp'),
  ('total-high-pressure-washer-total-tgt11316', '/products/catalog/TGT11316.webp'),
  ('total-lithium-ion-work-lamp-total-twli2023', '/products/catalog/TWLI2023.webp'),
  ('total-magnetic-welding-holder-4-total-tamwh50042', '/products/catalog/TAMWH50042.webp'),
  ('total-electric-soldering-iron-60w-total-tet2606', '/products/catalog/TET2606.webp'),
  ('total-headlamp-total-thl013aaa5', '/products/catalog/THL013AAA5.webp'),
  ('total-li-ion-cordless-drill-total-tdli200528', '/products/catalog/TDLI200528.webp'),
  ('total-4-pcs-wood-chisel-total-tht41k0401', '/products/catalog/THT41K0401.webp'),
  ('total-plastic-tool-box-archives-total-tpbx0201', '/products/catalog/TPBX0201.webp'),
  ('total-128-pcs-tools-set-total-thkthp11282', '/products/catalog/THKTHP11282.webp'),
  ('total-magnetic-welding-holder-3-total-tamwh25032', '/products/catalog/TAMWH25032.webp'),
  ('total-magnetic-welding-holder-total-tamwh50046', '/products/catalog/TAMWH50046.webp'),
  ('total-total-rotary-hammer-sds-plus-800w-th308268', '/products/catalog/TH308268.webp'),
  ('total-air-spray-gun-total-tat10605', '/products/catalog/TAT10605.webp'),
  ('total-7-pcs-pliers-set-total-tos23055', '/products/catalog/TOS23055.webp'),
  ('total-li-ion-vacuum-cleaner-total-tvli20126', '/products/catalog/TVLI20126.webp'),
  ('total-235mm-planer-total-tht9391', '/products/catalog/THT9391.webp'),
  ('total-socket-tester-total-tesst30002', '/products/catalog/TESST30002.webp'),
  ('total-li-ion-soldering-iron-battery-and-charger-not-included-total-tsili2001', '/products/catalog/TSILI2001.webp'),
  ('total-hand-level-10cm-total-tmt20105m', '/products/catalog/TMT20105M.webp'),
  ('total-cordless-blower-total-tabli200181', '/products/catalog/TABLI200181.webp'),
  ('total-18-gauge-crown-staple-total-tac918252', '/products/catalog/TAC918252.webp'),
  ('total-2-pcs-paint-tray-set-total-tchptt435105', '/products/catalog/TCHPTT435105.webp'),
  ('total-delta-sanding-sheet-total-tac78080202', '/products/catalog/TAC78080202.webp'),
  ('total-6-mini-hacksaw-frame-150mm-total-thmhf1501', '/products/catalog/THMHF1501.webp'),
  ('total-lithium-ion-mini-chain-saw-20v-2ah-total-tgsli20683', '/products/catalog/TGSLI20683.webp'),
  ('total-total-measure-metre-60cm-tmt646003', '/products/catalog/TMT646003.webp'),
  ('total-air-spray-gun-total-tat10402', '/products/catalog/TAT10402.webp'),
  ('total-high-pressure-washer-total-tgt11336', '/products/catalog/TGT11336.webp'),
  ('total-li-ion-pole-hedge-trimmer-total-tpht201601', '/products/catalog/TPHT201601.webp'),
  ('total-floor-based-spray-gun-total-tt5006', '/products/catalog/TT5006.webp'),
  ('total-inverter-flux-cord-arc-welding-fcaw-machine-total-tfc13012', '/products/catalog/TFC13012.webp'),
  ('jadever-temperature-and-humidity-watch-jadever-jdtm1505', '/products/catalog/JDTM1505.webp'),
  ('jadever-impact-screwdriver-bits-jadever-jdsv3k63', '/products/catalog/JDSV3K63.webp'),
  ('jadever-screwdriver-bits-jadever-jdsv0k11', '/products/catalog/JDSV0K11.webp'),
  ('jadever-impact-screwdriver-bits-jadever-jdsv3k62', '/products/catalog/JDSV3K62.webp'),
  ('jadever-impact-screwdriver-bits-jadever-jdsv6k66', '/products/catalog/JDSV6K66.webp'),
  ('jadever-staple-remover-jadever-jdqd1665', '/products/catalog/JDQD1665.webp'),
  ('jadever-impact-screwdriver-bits-jadever-jdsv2k61', '/products/catalog/JDSV2K61.webp'),
  ('jadever-31-in-1-precision-screwdriver-set-jadever-jdss1j31', '/products/catalog/JDSS1J31.webp'),
  ('jadever-40pcs-key-accessory-jadever-jdkc1b01', '/products/catalog/JDKC1B01.webp'),
  ('jadever-belt-press-jadever-jdcp6404', '/products/catalog/JDCP6404.webp'),
  ('jadever-low-loading-car-lift-platform-jadever-jdve2a25', '/products/catalog/JDVE2A25.webp'),
  ('jadever-orbital-sander-350w-jadever-jdfa55350', '/products/catalog/JDFA55350.webp'),
  ('jadever-miter-box-with-12-back-saw-set-jadever-jdhw2112', '/products/catalog/JDHW2112.webp'),
  ('jadever-mini-grinder-jadever-jdryp1504', '/products/catalog/JDRYP1504.webp'),
  ('jadever-wheelbarrow-jadever-jdwb1f01', '/products/catalog/JDWB1F01.webp'),
  ('jadever-cordless-garden-shear-20v-jadever-jdjc1520', '/products/catalog/JDJC1520.webp'),
  ('jadever-non-contact-ac-voltage-detector-jadever-jdtp3501', '/products/catalog/JDTP3501.webp'),
  ('jadever-wheelbarrow-jadever-jdwb8f01', '/products/catalog/JDWB8F01.webp'),
  ('jadever-heavy-duty-modular-garage-cabinets-jadever-jdcs3a08', '/products/catalog/JDCS3A08.webp'),
  ('jadever-aviation-snip-10-jadever-jdas2910', '/products/catalog/JDAS2910.webp'),
  ('jadever-2-piece-screwdriver-set-jadever-jdss1302', '/products/catalog/JDSS1302.webp'),
  ('jadever-cordless-hedge-trimmer-20v-jadever-jdlyp546', '/products/catalog/JDLYP546.webp'),
  ('jadever-plastic-air-blow-gun-jadever-jdga4611', '/products/catalog/JDGA4611.webp'),
  ('jadever-auto-darkening-welding-helmet-jadever-jdwh2501', '/products/catalog/JDWH2501.webp'),
  ('jadever-4-way-extension-socket-jadever-jdej7304', '/products/catalog/JDEJ7304.webp'),
  ('jadever-hex-key-set-9pcs-jadever-jdhk1292', '/products/catalog/JDHK1292.webp'),
  ('jadever-gasoline-grass-trimmer-and-brush-cutter-jadever-jdgm2543', '/products/catalog/JDGM2543.webp'),
  ('jadever-cordless-straight-shear-4v-jadever-jdjf1504', '/products/catalog/JDJF1504.webp'),
  ('jadever-cordless-pressure-washer-jadever-jdqx1528', '/products/catalog/JDQX1528.webp'),
  ('jadever-cordless-screwdriver-jadever-jdcv4401', '/products/catalog/JDCV4401.webp')
) as v(id, url)
where p.id = v.id and (p.image_url is null or p.image_url = '');

-- 5. Website settings the new admin can edit.
insert into public.site_settings (key, value) values
  ('phone', ''),
  ('email', ''),
  ('maps_url', 'https://www.google.com/maps/search/?api=1&query=Sfeir%20Raya%20Center%2C%20Beirut%2C%20Lebanon')
on conflict (key) do nothing;

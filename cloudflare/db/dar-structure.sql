-- DAR's catalogue structure (the final state of supabase/migrations 005, 007 and 008, which were
-- never run on Supabase). Loaded after the copied data: npm run db:load.
-- Safe to run more than once.
PRAGMA defer_foreign_keys = true;

INSERT INTO categories (id, sort, name_en, name_fr, name_ar, parent, coming_soon) VALUES
  ('tools', -1, 'Tools', 'Outillage', 'العدّة', NULL, 0),
  ('electrical', 0, 'Electrical', 'Électricité', 'الكهربا', NULL, 0),
  ('plumbing', 1, 'Plumbing', 'Plomberie', 'السمكرة', NULL, 0),
  ('building', 2, 'Building Materials', 'Matériaux de construction', 'مواد البناء', NULL, 0),
  ('appliances', 3, 'Home Appliances', 'Électroménager', 'الأدوات المنزلية', NULL, 0),
  ('painting', 4, 'Painting', 'Peinture', 'الدهان', NULL, 1),
  ('power', 10, 'Power Tools', 'Outillage électrique', 'عدّة كهربائية', 'tools', 0),
  ('accessories', 11, 'Power Tools Accessories', 'Accessoires d’outillage', 'ملحقات العدّة الكهربائية', 'tools', 0),
  ('hand', 12, 'Hand Tools', 'Outils à main', 'أدوات يدوية', 'tools', 0),
  ('measure', 13, 'Measuring Tools', 'Outils de mesure', 'أدوات قياس', 'tools', 0),
  ('garden', 14, 'Garden Tools', 'Outils de jardin', 'أدوات حديقة', 'tools', 0),
  ('construction', 15, 'Small Construction Equipment', 'Petit matériel de chantier', 'معدّات بناء صغيرة', 'tools', 0),
  ('welding', 16, 'Welding Machines', 'Postes à souder', 'ماكينات تلحيم', 'tools', 0),
  ('air', 17, 'Air Tools', 'Outils pneumatiques', 'عدّة هوائية', 'tools', 0),
  ('safety', 18, 'Safety Products', 'Équipements de sécurité', 'معدّات سلامة', 'tools', 0),
  ('generators', 19, 'Generators', 'Groupes électrogènes', 'مولّدات', 'tools', 0),
  ('pumps', 20, 'Water Pumps', 'Pompes à eau', 'مضخات مياه', 'tools', 0)
ON CONFLICT (id) DO UPDATE SET sort = excluded.sort, name_en = excluded.name_en, name_fr = excluded.name_fr,
  name_ar = excluded.name_ar, parent = excluded.parent, coming_soon = excluded.coming_soon;

UPDATE products set category_id = 'electrical' where id in ('total-electrical-test-kit-3-pcs-total-tos23068', 'total-electric-soldering-iron-60w-total-tet2606', 'total-headlamp-total-thl013aaa5', 'total-socket-tester-total-tesst30002', 'total-li-ion-soldering-iron-battery-and-charger-not-included-total-tsili2001', 'jadever-electric-extension-cord-jadever', 'jadever-non-contact-ac-voltage-detector-jadever-jdtp3501', 'jadever-4-way-extension-socket-jadever-jdej7304');
UPDATE products set category_id = 'plumbing' where id in ('jadever-drain-auger-jadever-jddd3345');
UPDATE products set category_id = 'building' where id in ('jadever-wheelbarrow-jadever-jdwb1f01', 'jadever-wheelbarrow-jadever-jdwb8f01');

-- Official photos already on the website, where a product has none.
UPDATE products SET image_url = '/products/catalog/TAC38033.webp' WHERE id = 'total-3-pcs-abrasive-brush-total-tac38033' AND (image_url IS NULL OR image_url = '');
UPDATE products SET image_url = '/products/catalog/TSP201SB.webp' WHERE id = 'total-safety-boots-total-tsp201sb' AND (image_url IS NULL OR image_url = '');
UPDATE products SET image_url = '/products/catalog/THHC1202.webp' WHERE id = 'total-2-way-hose-connector-total-thhc1202' AND (image_url IS NULL OR image_url = '');
UPDATE products SET image_url = '/products/catalog/TFCLI2001.webp' WHERE id = 'total-fast-intelligent-charger-total-tfcli2001' AND (image_url IS NULL OR image_url = '');
UPDATE products SET image_url = '/products/catalog/THHR40122.webp' WHERE id = 'total-hose-reel-total-thhr40122' AND (image_url IS NULL OR image_url = '');
UPDATE products SET image_url = '/products/catalog/THLAD09021.webp' WHERE id = 'total-steel-ladder-2-steps-total-thlad09021' AND (image_url IS NULL OR image_url = '');
UPDATE products SET image_url = '/products/catalog/THSPP30502.webp' WHERE id = 'total-5l-pressure-sprayer-total-thspp30502' AND (image_url IS NULL OR image_url = '');
UPDATE products SET image_url = '/products/catalog/TACSD30556.webp' WHERE id = 'total-total-55-pcs-screwdriver-bit-set-tacsd30556' AND (image_url IS NULL OR image_url = '');
UPDATE products SET image_url = '/products/catalog/TG513326.webp' WHERE id = 'total-mini-grinder-total-tg513326' AND (image_url IS NULL OR image_url = '');
UPDATE products SET image_url = '/products/catalog/TGSLI2068.webp' WHERE id = 'total-li-ion-mini-chain-saw-total-tgsli2068' AND (image_url IS NULL OR image_url = '');
UPDATE products SET image_url = '/products/catalog/THT261325.webp' WHERE id = 'total-total-tools-bag-tht261325' AND (image_url IS NULL OR image_url = '');
UPDATE products SET image_url = '/products/catalog/TSP206SB.webp' WHERE id = 'total-safety-boots-sb-total-tsp205sb' AND (image_url IS NULL OR image_url = '');
UPDATE products SET image_url = '/products/catalog/TMT61212.webp' WHERE id = 'total-angle-square-total-tmt61212' AND (image_url IS NULL OR image_url = '');
UPDATE products SET image_url = '/products/catalog/TAC22111550.webp' WHERE id = 'total-metal-cutting-disc-set-total-tac22111550' AND (image_url IS NULL OR image_url = '');
UPDATE products SET image_url = '/products/catalog/TVC14301.webp' WHERE id = 'total-vacuum-cleaner-wet-dry-total-tvc14301' AND (image_url IS NULL OR image_url = '');
UPDATE products SET image_url = '/products/catalog/THWS010901.webp' WHERE id = 'total-plastic-trigger-nozzle-total-thws010901' AND (image_url IS NULL OR image_url = '');
UPDATE products SET image_url = '/products/catalog/TGT11316.webp' WHERE id = 'total-high-pressure-washer-total-tgt11316' AND (image_url IS NULL OR image_url = '');
UPDATE products SET image_url = '/products/catalog/TWLI2023.webp' WHERE id = 'total-lithium-ion-work-lamp-total-twli2023' AND (image_url IS NULL OR image_url = '');
UPDATE products SET image_url = '/products/catalog/TAMWH50042.webp' WHERE id = 'total-magnetic-welding-holder-4-total-tamwh50042' AND (image_url IS NULL OR image_url = '');
UPDATE products SET image_url = '/products/catalog/TET2606.webp' WHERE id = 'total-electric-soldering-iron-60w-total-tet2606' AND (image_url IS NULL OR image_url = '');
UPDATE products SET image_url = '/products/catalog/THL013AAA5.webp' WHERE id = 'total-headlamp-total-thl013aaa5' AND (image_url IS NULL OR image_url = '');
UPDATE products SET image_url = '/products/catalog/TDLI200528.webp' WHERE id = 'total-li-ion-cordless-drill-total-tdli200528' AND (image_url IS NULL OR image_url = '');
UPDATE products SET image_url = '/products/catalog/THT41K0401.webp' WHERE id = 'total-4-pcs-wood-chisel-total-tht41k0401' AND (image_url IS NULL OR image_url = '');
UPDATE products SET image_url = '/products/catalog/TPBX0201.webp' WHERE id = 'total-plastic-tool-box-archives-total-tpbx0201' AND (image_url IS NULL OR image_url = '');
UPDATE products SET image_url = '/products/catalog/THKTHP11282.webp' WHERE id = 'total-128-pcs-tools-set-total-thkthp11282' AND (image_url IS NULL OR image_url = '');
UPDATE products SET image_url = '/products/catalog/TAMWH25032.webp' WHERE id = 'total-magnetic-welding-holder-3-total-tamwh25032' AND (image_url IS NULL OR image_url = '');
UPDATE products SET image_url = '/products/catalog/TAMWH50046.webp' WHERE id = 'total-magnetic-welding-holder-total-tamwh50046' AND (image_url IS NULL OR image_url = '');
UPDATE products SET image_url = '/products/catalog/TH308268.webp' WHERE id = 'total-total-rotary-hammer-sds-plus-800w-th308268' AND (image_url IS NULL OR image_url = '');
UPDATE products SET image_url = '/products/catalog/TAT10605.webp' WHERE id = 'total-air-spray-gun-total-tat10605' AND (image_url IS NULL OR image_url = '');
UPDATE products SET image_url = '/products/catalog/TOS23055.webp' WHERE id = 'total-7-pcs-pliers-set-total-tos23055' AND (image_url IS NULL OR image_url = '');
UPDATE products SET image_url = '/products/catalog/TVLI20126.webp' WHERE id = 'total-li-ion-vacuum-cleaner-total-tvli20126' AND (image_url IS NULL OR image_url = '');
UPDATE products SET image_url = '/products/catalog/THT9391.webp' WHERE id = 'total-235mm-planer-total-tht9391' AND (image_url IS NULL OR image_url = '');
UPDATE products SET image_url = '/products/catalog/TESST30002.webp' WHERE id = 'total-socket-tester-total-tesst30002' AND (image_url IS NULL OR image_url = '');
UPDATE products SET image_url = '/products/catalog/TSILI2001.webp' WHERE id = 'total-li-ion-soldering-iron-battery-and-charger-not-included-total-tsili2001' AND (image_url IS NULL OR image_url = '');
UPDATE products SET image_url = '/products/catalog/TMT20105M.webp' WHERE id = 'total-hand-level-10cm-total-tmt20105m' AND (image_url IS NULL OR image_url = '');
UPDATE products SET image_url = '/products/catalog/TABLI200181.webp' WHERE id = 'total-cordless-blower-total-tabli200181' AND (image_url IS NULL OR image_url = '');
UPDATE products SET image_url = '/products/catalog/TAC918252.webp' WHERE id = 'total-18-gauge-crown-staple-total-tac918252' AND (image_url IS NULL OR image_url = '');
UPDATE products SET image_url = '/products/catalog/TCHPTT435105.webp' WHERE id = 'total-2-pcs-paint-tray-set-total-tchptt435105' AND (image_url IS NULL OR image_url = '');
UPDATE products SET image_url = '/products/catalog/TAC78080202.webp' WHERE id = 'total-delta-sanding-sheet-total-tac78080202' AND (image_url IS NULL OR image_url = '');
UPDATE products SET image_url = '/products/catalog/THMHF1501.webp' WHERE id = 'total-6-mini-hacksaw-frame-150mm-total-thmhf1501' AND (image_url IS NULL OR image_url = '');
UPDATE products SET image_url = '/products/catalog/TGSLI20683.webp' WHERE id = 'total-lithium-ion-mini-chain-saw-20v-2ah-total-tgsli20683' AND (image_url IS NULL OR image_url = '');
UPDATE products SET image_url = '/products/catalog/TMT646003.webp' WHERE id = 'total-total-measure-metre-60cm-tmt646003' AND (image_url IS NULL OR image_url = '');
UPDATE products SET image_url = '/products/catalog/TAT10402.webp' WHERE id = 'total-air-spray-gun-total-tat10402' AND (image_url IS NULL OR image_url = '');
UPDATE products SET image_url = '/products/catalog/TGT11336.webp' WHERE id = 'total-high-pressure-washer-total-tgt11336' AND (image_url IS NULL OR image_url = '');
UPDATE products SET image_url = '/products/catalog/TPHT201601.webp' WHERE id = 'total-li-ion-pole-hedge-trimmer-total-tpht201601' AND (image_url IS NULL OR image_url = '');
UPDATE products SET image_url = '/products/catalog/TT5006.webp' WHERE id = 'total-floor-based-spray-gun-total-tt5006' AND (image_url IS NULL OR image_url = '');
UPDATE products SET image_url = '/products/catalog/TFC13012.webp' WHERE id = 'total-inverter-flux-cord-arc-welding-fcaw-machine-total-tfc13012' AND (image_url IS NULL OR image_url = '');
UPDATE products SET image_url = '/products/catalog/JDTM1505.webp' WHERE id = 'jadever-temperature-and-humidity-watch-jadever-jdtm1505' AND (image_url IS NULL OR image_url = '');
UPDATE products SET image_url = '/products/catalog/JDSV3K63.webp' WHERE id = 'jadever-impact-screwdriver-bits-jadever-jdsv3k63' AND (image_url IS NULL OR image_url = '');
UPDATE products SET image_url = '/products/catalog/JDSV0K11.webp' WHERE id = 'jadever-screwdriver-bits-jadever-jdsv0k11' AND (image_url IS NULL OR image_url = '');
UPDATE products SET image_url = '/products/catalog/JDSV3K62.webp' WHERE id = 'jadever-impact-screwdriver-bits-jadever-jdsv3k62' AND (image_url IS NULL OR image_url = '');
UPDATE products SET image_url = '/products/catalog/JDSV6K66.webp' WHERE id = 'jadever-impact-screwdriver-bits-jadever-jdsv6k66' AND (image_url IS NULL OR image_url = '');
UPDATE products SET image_url = '/products/catalog/JDQD1665.webp' WHERE id = 'jadever-staple-remover-jadever-jdqd1665' AND (image_url IS NULL OR image_url = '');
UPDATE products SET image_url = '/products/catalog/JDSV2K61.webp' WHERE id = 'jadever-impact-screwdriver-bits-jadever-jdsv2k61' AND (image_url IS NULL OR image_url = '');
UPDATE products SET image_url = '/products/catalog/JDSS1J31.webp' WHERE id = 'jadever-31-in-1-precision-screwdriver-set-jadever-jdss1j31' AND (image_url IS NULL OR image_url = '');
UPDATE products SET image_url = '/products/catalog/JDKC1B01.webp' WHERE id = 'jadever-40pcs-key-accessory-jadever-jdkc1b01' AND (image_url IS NULL OR image_url = '');
UPDATE products SET image_url = '/products/catalog/JDCP6404.webp' WHERE id = 'jadever-belt-press-jadever-jdcp6404' AND (image_url IS NULL OR image_url = '');
UPDATE products SET image_url = '/products/catalog/JDVE2A25.webp' WHERE id = 'jadever-low-loading-car-lift-platform-jadever-jdve2a25' AND (image_url IS NULL OR image_url = '');
UPDATE products SET image_url = '/products/catalog/JDFA55350.webp' WHERE id = 'jadever-orbital-sander-350w-jadever-jdfa55350' AND (image_url IS NULL OR image_url = '');
UPDATE products SET image_url = '/products/catalog/JDHW2112.webp' WHERE id = 'jadever-miter-box-with-12-back-saw-set-jadever-jdhw2112' AND (image_url IS NULL OR image_url = '');
UPDATE products SET image_url = '/products/catalog/JDRYP1504.webp' WHERE id = 'jadever-mini-grinder-jadever-jdryp1504' AND (image_url IS NULL OR image_url = '');
UPDATE products SET image_url = '/products/catalog/JDWB1F01.webp' WHERE id = 'jadever-wheelbarrow-jadever-jdwb1f01' AND (image_url IS NULL OR image_url = '');
UPDATE products SET image_url = '/products/catalog/JDJC1520.webp' WHERE id = 'jadever-cordless-garden-shear-20v-jadever-jdjc1520' AND (image_url IS NULL OR image_url = '');
UPDATE products SET image_url = '/products/catalog/JDTP3501.webp' WHERE id = 'jadever-non-contact-ac-voltage-detector-jadever-jdtp3501' AND (image_url IS NULL OR image_url = '');
UPDATE products SET image_url = '/products/catalog/JDWB8F01.webp' WHERE id = 'jadever-wheelbarrow-jadever-jdwb8f01' AND (image_url IS NULL OR image_url = '');
UPDATE products SET image_url = '/products/catalog/JDCS3A08.webp' WHERE id = 'jadever-heavy-duty-modular-garage-cabinets-jadever-jdcs3a08' AND (image_url IS NULL OR image_url = '');
UPDATE products SET image_url = '/products/catalog/JDAS2910.webp' WHERE id = 'jadever-aviation-snip-10-jadever-jdas2910' AND (image_url IS NULL OR image_url = '');
UPDATE products SET image_url = '/products/catalog/JDSS1302.webp' WHERE id = 'jadever-2-piece-screwdriver-set-jadever-jdss1302' AND (image_url IS NULL OR image_url = '');
UPDATE products SET image_url = '/products/catalog/JDLYP546.webp' WHERE id = 'jadever-cordless-hedge-trimmer-20v-jadever-jdlyp546' AND (image_url IS NULL OR image_url = '');
UPDATE products SET image_url = '/products/catalog/JDGA4611.webp' WHERE id = 'jadever-plastic-air-blow-gun-jadever-jdga4611' AND (image_url IS NULL OR image_url = '');
UPDATE products SET image_url = '/products/catalog/JDWH2501.webp' WHERE id = 'jadever-auto-darkening-welding-helmet-jadever-jdwh2501' AND (image_url IS NULL OR image_url = '');
UPDATE products SET image_url = '/products/catalog/JDEJ7304.webp' WHERE id = 'jadever-4-way-extension-socket-jadever-jdej7304' AND (image_url IS NULL OR image_url = '');
UPDATE products SET image_url = '/products/catalog/JDHK1292.webp' WHERE id = 'jadever-hex-key-set-9pcs-jadever-jdhk1292' AND (image_url IS NULL OR image_url = '');
UPDATE products SET image_url = '/products/catalog/JDGM2543.webp' WHERE id = 'jadever-gasoline-grass-trimmer-and-brush-cutter-jadever-jdgm2543' AND (image_url IS NULL OR image_url = '');
UPDATE products SET image_url = '/products/catalog/JDJF1504.webp' WHERE id = 'jadever-cordless-straight-shear-4v-jadever-jdjf1504' AND (image_url IS NULL OR image_url = '');
UPDATE products SET image_url = '/products/catalog/JDQX1528.webp' WHERE id = 'jadever-cordless-pressure-washer-jadever-jdqx1528' AND (image_url IS NULL OR image_url = '');
UPDATE products SET image_url = '/products/catalog/JDCV4401.webp' WHERE id = 'jadever-cordless-screwdriver-jadever-jdcv4401' AND (image_url IS NULL OR image_url = '');

-- Contact details and hours confirmed with DAR (2026-11-29 / 2026-12-01).
INSERT INTO site_settings (key, value) VALUES
  ('whatsapp', '96179390105'),
  ('instagram', 'https://www.instagram.com/dar.shop.tools/'),
  ('facebook', 'https://www.facebook.com/share/19w5hV3WDE/'),
  ('tiktok', 'https://www.tiktok.com/@dar.shop3'),
  ('hours_en', 'Monday to Friday 8am to 5pm · Saturday 8am to 2pm'),
  ('hours_fr', 'Du lundi au vendredi de 8h à 17h · samedi de 8h à 14h'),
  ('hours_ar', 'من الاثنين إلى الجمعة من ٨ صباحاً حتى ٥ مساءً · السبت من ٨ صباحاً حتى ٢ ظهراً')
ON CONFLICT (key) DO UPDATE SET value = excluded.value;

-- The 25 brands DAR sells (2026-12-05), same list as src/brands.js. Logos are in public/brands;
-- NULL logo_url = no official logo found yet (the site shows the name).
INSERT INTO brands (id, name, color, logo_url, sort) VALUES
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
ON CONFLICT (id) DO UPDATE SET name = excluded.name, color = excluded.color, logo_url = excluded.logo_url, sort = excluded.sort;

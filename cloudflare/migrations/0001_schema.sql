-- DAR Building Materials shop: Cloudflare D1 (SQLite) database.
-- Same tables as the Supabase version (supabase/migrations/*.sql, all 8 files folded in),
-- so the website and the admin panel see the same data in the same shape.
--
-- Security model (enforced by the API Worker in ../src, not by the database):
--   * Anyone can READ active brands, categories, products and the site settings.
--   * Visitors can only place orders, send messages and look up an order through the Worker,
--     which checks every input and takes prices from the products table.
--   * Signed-in staff (table staff) can read and change everything in the admin panel.
--
-- Dates are ISO text in UTC ("2026-12-03T10:15:00.000Z"). Booleans are 0/1.
-- Money is in US dollars.

-- ---------- catalogue ----------
CREATE TABLE brands (
  id        TEXT PRIMARY KEY,                 -- 'total', 'jadever'
  name      TEXT NOT NULL,
  color     TEXT,
  logo_url  TEXT,
  sort      INTEGER NOT NULL DEFAULT 0,
  active    INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE categories (
  id          TEXT PRIMARY KEY,               -- 'tools', 'power', 'electrical', ...
  sort        INTEGER NOT NULL DEFAULT 0,
  name_en     TEXT NOT NULL,
  name_fr     TEXT NOT NULL,
  name_ar     TEXT NOT NULL,
  parent      TEXT REFERENCES categories(id),  -- the department of a sub-category; NULL for a department
  coming_soon INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE products (
  id             TEXT PRIMARY KEY,
  brand_id       TEXT NOT NULL REFERENCES brands(id),
  category_id    TEXT NOT NULL REFERENCES categories(id),
  code           TEXT,
  name           TEXT NOT NULL,                -- English name (orders use it)
  name_fr        TEXT,
  name_ar        TEXT,
  description_en TEXT,
  description_fr TEXT,
  description_ar TEXT,
  price_usd      REAL NOT NULL CHECK (price_usd >= 0),
  price_max_usd  REAL CHECK (price_max_usd IS NULL OR price_max_usd >= price_usd),
  image_url      TEXT,
  model_url      TEXT,
  popularity     INTEGER NOT NULL DEFAULT 0,   -- lower = more popular
  stock_status   TEXT NOT NULL DEFAULT 'in_stock' CHECK (stock_status IN ('in_stock', 'low', 'out', 'on_order')),
  active         INTEGER NOT NULL DEFAULT 1,
  featured       INTEGER NOT NULL DEFAULT 0,
  source_url     TEXT,
  created_at     TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at     TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);
CREATE INDEX products_brand_idx    ON products (brand_id);
CREATE INDEX products_category_idx ON products (category_id);
CREATE INDEX products_code_idx     ON products (code);

-- ---------- orders ----------
CREATE TABLE orders (
  id               TEXT PRIMARY KEY,           -- random UUID
  ref              TEXT NOT NULL UNIQUE,       -- shown to the customer, e.g. 'DAR-261203-AB12'
  status           TEXT NOT NULL DEFAULT 'new'
                   CHECK (status IN ('new', 'confirmed', 'ready', 'out_for_delivery', 'completed', 'cancelled')),
  customer_name    TEXT NOT NULL CHECK (length(customer_name) BETWEEN 2 AND 120),
  customer_phone   TEXT NOT NULL CHECK (length(customer_phone) BETWEEN 7 AND 20),
  fulfilment       TEXT NOT NULL CHECK (fulfilment IN ('delivery', 'pickup')),
  address          TEXT,
  payment_method   TEXT NOT NULL CHECK (payment_method IN ('whatsapp', 'whish')),
  payment_status   TEXT NOT NULL DEFAULT 'unpaid' CHECK (payment_status IN ('unpaid', 'pending', 'paid', 'failed', 'refunded')),
  notes            TEXT CHECK (length(coalesce(notes, '')) <= 1000),
  lang             TEXT NOT NULL DEFAULT 'en' CHECK (lang IN ('en', 'fr', 'ar')),
  subtotal_usd     REAL NOT NULL DEFAULT 0 CHECK (subtotal_usd >= 0),
  delivery_fee_usd REAL,                       -- flat $5 for delivery, 0 for pickup; staff may change it
  whish_payment_id TEXT,
  source           TEXT NOT NULL DEFAULT 'website' CHECK (source IN ('website', 'whatsapp', 'phone', 'shop')),
  created_by       TEXT REFERENCES staff(id),
  created_at       TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at       TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  CHECK (fulfilment = 'pickup' OR length(coalesce(address, '')) >= 5)
);
CREATE INDEX orders_created_idx ON orders (created_at DESC);
CREATE INDEX orders_status_idx  ON orders (status);
CREATE INDEX orders_phone_idx   ON orders (customer_phone, created_at);

CREATE TABLE order_items (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id       TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id     TEXT REFERENCES products(id) ON DELETE SET NULL,
  name           TEXT NOT NULL,                -- snapshot at order time
  code           TEXT,
  unit_price_usd REAL NOT NULL CHECK (unit_price_usd >= 0),
  qty            INTEGER NOT NULL CHECK (qty BETWEEN 1 AND 999)
);
CREATE INDEX order_items_order_idx ON order_items (order_id);

-- ---------- contact form ----------
CREATE TABLE contact_messages (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  name       TEXT NOT NULL CHECK (length(name) BETWEEN 2 AND 120),
  phone      TEXT NOT NULL CHECK (length(phone) BETWEEN 7 AND 20),
  subject    TEXT CHECK (length(coalesce(subject, '')) <= 120),
  message    TEXT NOT NULL CHECK (length(message) BETWEEN 3 AND 4000),
  lang       TEXT NOT NULL DEFAULT 'en' CHECK (lang IN ('en', 'fr', 'ar')),
  handled    INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);
CREATE INDEX contact_phone_idx ON contact_messages (phone, created_at);

-- ---------- site settings (contact details shown on the website) ----------
CREATE TABLE site_settings (
  key        TEXT PRIMARY KEY,
  value      TEXT NOT NULL DEFAULT '',
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

-- ---------- staff and sign-in ----------
-- Staff are added with `npm run add-staff` (tools/add-staff.mjs); the password is typed by the
-- person themselves and only a salted hash (PBKDF2-SHA256) is stored.
CREATE TABLE staff (
  id         TEXT PRIMARY KEY,
  email      TEXT NOT NULL UNIQUE COLLATE NOCASE,
  name       TEXT NOT NULL,
  role       TEXT NOT NULL DEFAULT 'staff' CHECK (role IN ('staff', 'admin')),
  pass_hash  TEXT NOT NULL,                    -- hex
  pass_salt  TEXT NOT NULL,                    -- hex
  pass_iter  INTEGER NOT NULL DEFAULT 100000,
  active     INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

-- A signed-in browser holds a random token; only its SHA-256 hash is stored here.
CREATE TABLE sessions (
  token_hash TEXT PRIMARY KEY,
  staff_id   TEXT NOT NULL REFERENCES staff(id) ON DELETE CASCADE,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

-- Failed sign-ins, to slow down password guessing (10 per email per 15 minutes).
CREATE TABLE login_failures (
  email      TEXT NOT NULL COLLATE NOCASE,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);
CREATE INDEX login_failures_idx ON login_failures (email, created_at);

-- ---------- default settings ----------
INSERT INTO site_settings (key, value) VALUES
  ('whatsapp', ''), ('phone', ''), ('email', ''),
  ('instagram', ''), ('facebook', ''), ('tiktok', ''),
  ('hours_en', ''), ('hours_fr', ''), ('hours_ar', ''),
  ('maps_url', 'https://www.google.com/maps/search/?api=1&query=Sfeir%20Raya%20Center%2C%20Beirut%2C%20Lebanon');

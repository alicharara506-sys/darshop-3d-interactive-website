// DAR Building Materials: the shop's API Worker on Cloudflare.
// It is the shop's only backend (Supabase was dropped on 2026-12-05): the website and the admin panel call these addresses, and only this
// Worker can read or change the database (D1, binding DB) and the photos (R2, binding MEDIA).
//
// Public (anyone):
//   GET  /api/products            active products
//   GET  /api/categories          departments and sub-categories
//   GET  /api/settings            contact details, hours, links   { key: value }
//   POST /api/orders              place an order (prices come from the database, never the browser)
//   POST /api/contact             send a message from the contact form
//   POST /api/order-status        { ref, phone } -> status of one order
//   GET  /media/<path>            product photos stored in R2
// Staff (signed in, "Authorization: Bearer <token>"):
//   POST /api/auth/login | /api/auth/logout, GET /api/auth/me
//   /api/admin/orders, /messages, /products, /categories, /brands, /settings, /photos, /pulse
import { HttpError, fail, now, round2, shapeAll, dbError, readJson, pick, randomHex, sha256, hashPassword, sameText, orderRef, PHONE_RE, text, localPhone } from './lib.js';

const SESSION_DAYS = 30;
const MAX_PHOTO = 3 * 1024 * 1024;
const PHOTO_TYPES = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
const PRODUCT_COLS = ['brand_id', 'category_id', 'code', 'name', 'name_fr', 'name_ar', 'description_en', 'description_fr', 'description_ar',
  'price_usd', 'price_max_usd', 'image_url', 'model_url', 'popularity', 'stock_status', 'active', 'featured'];
const CATEGORY_COLS = ['sort', 'name_en', 'name_fr', 'name_ar', 'parent', 'coming_soon'];
const BRAND_COLS = ['name', 'color', 'logo_url', 'sort', 'active'];
const ORDER_PATCH_COLS = ['status', 'payment_status', 'delivery_fee_usd', 'notes', 'address'];

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const cors = corsHeaders(req, env, url.pathname.startsWith('/media/'));
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    try {
      const res = await route(req, env, url);
      for (const [k, v] of Object.entries(cors)) res.headers.set(k, v);
      return res;
    } catch (e) {
      const err = e instanceof HttpError ? e : dbError(e);
      if (!(err instanceof HttpError)) console.error(e);
      const status = err instanceof HttpError ? err.status : 500;
      const body = err instanceof HttpError ? { error: err.message, code: err.code } : { error: 'Server error', code: 'SERVER' };
      return Response.json(body, { status, headers: cors });
    }
  },
};

function corsHeaders(req, env, open) {
  const origin = req.headers.get('Origin');
  const allowed = String(env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);
  const h = { 'Access-Control-Allow-Methods': 'GET, POST, PATCH, PUT, DELETE, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type, Authorization', 'Access-Control-Max-Age': '86400', Vary: 'Origin' };
  if (open) h['Access-Control-Allow-Origin'] = '*';
  else if (origin && (allowed.includes(origin) || allowed.includes('*'))) h['Access-Control-Allow-Origin'] = origin;
  return h;
}

const ok = (data, status = 200, headers = {}) => Response.json(data, { status, headers });

async function route(req, env, url) {
  const p = url.pathname.replace(/\/+$/, '') || '/';
  const m = req.method;
  const db = env.DB;

  if (p.startsWith('/media/') && (m === 'GET' || m === 'HEAD')) return media(env, decodeURIComponent(p.slice(7)), m);
  if (p === '/' || p === '/api') return ok({ ok: true, service: 'dar-shop-api' });

  // ----- public -----
  if (p === '/api/products' && m === 'GET') {
    const { results } = await db.prepare('SELECT * FROM products WHERE active = 1 ORDER BY popularity, name').all();
    return ok(shapeAll(results), 200, { 'Cache-Control': 'public, max-age=60' });
  }
  if (p === '/api/categories' && m === 'GET') {
    const { results } = await db.prepare('SELECT * FROM categories ORDER BY sort').all();
    return ok(shapeAll(results), 200, { 'Cache-Control': 'public, max-age=60' });
  }
  if (p === '/api/settings' && m === 'GET') {
    const { results } = await db.prepare('SELECT key, value FROM site_settings').all();
    return ok(Object.fromEntries(results.map(r => [r.key, r.value])), 200, { 'Cache-Control': 'public, max-age=60' });
  }
  if (p === '/api/orders' && m === 'POST') return ok(await placeOrder(db, env, await readJson(req)));
  if (p === '/api/contact' && m === 'POST') return ok(await contact(db, await readJson(req)));
  if (p === '/api/order-status' && m === 'POST') return ok(await orderStatus(db, await readJson(req)));

  // ----- sign in -----
  if (p === '/api/auth/login' && m === 'POST') return ok(await login(db, await readJson(req)));
  if (p === '/api/auth/logout' && m === 'POST') {
    const token = bearer(req);
    if (token) await db.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(await sha256(token)).run();
    return ok({ ok: true });
  }
  if (p === '/api/auth/me' && m === 'GET') { const s = await staff(req, db); return ok({ name: s.name, role: s.role, email: s.email }); }

  // ----- staff only -----
  if (p.startsWith('/api/admin/')) {
    const me = await staff(req, db);
    return admin(req, env, db, me, p.slice('/api/admin/'.length).split('/'), m);
  }
  fail(404, 'Not found', 'NOT_FOUND');
}

// ---------- photos (R2) ----------
async function media(env, key, method) {
  if (!key || key.includes('..')) fail(404, 'Not found', 'NOT_FOUND');
  const obj = method === 'HEAD' ? await env.MEDIA.head(key) : await env.MEDIA.get(key);
  if (!obj) fail(404, 'Not found', 'NOT_FOUND');
  const h = new Headers();
  obj.writeHttpMetadata(h);
  h.set('ETag', obj.httpEtag);
  h.set('Cache-Control', 'public, max-age=31536000, immutable'); // every upload gets a new name
  return new Response(method === 'HEAD' ? null : obj.body, { headers: h });
}

// ---------- orders from the website ----------
async function placeOrder(db, env, p) {
  const name = text(p.name, 120), phone = text(p.phone, 20);
  const fulfilment = p.fulfilment === 'pickup' ? 'pickup' : 'delivery';
  const payment = p.payment === 'whish' ? 'whish' : 'whatsapp';
  const lang = ['en', 'fr', 'ar'].includes(p.lang) ? p.lang : 'en';
  const address = fulfilment === 'pickup' ? null : text(p.address, 500) || null;
  const notes = text(p.notes, 1000) || null;
  if (name.length < 2) fail(400, 'Name is required', 'BAD_NAME');
  if (!PHONE_RE.test(phone)) fail(400, 'Phone number is not valid', 'BAD_PHONE');
  if (fulfilment === 'delivery' && (!address || address.length < 5)) fail(400, 'Delivery address is required', 'BAD_ADDRESS');
  if (!Array.isArray(p.items) || !p.items.length) fail(400, 'The order is empty', 'ORDER_EMPTY');
  if (p.items.length > 50) fail(400, 'Too many products in one order', 'ORDER_TOO_LARGE');

  // simple spam guard: at most 5 orders per phone number in 10 minutes
  const since = new Date(Date.now() - 10 * 60000).toISOString();
  const recent = await db.prepare('SELECT count(*) AS n FROM orders WHERE customer_phone = ? AND created_at > ?').bind(phone, since).first('n');
  if (recent >= 5) fail(429, 'Too many orders, please wait a few minutes', 'TOO_MANY_ORDERS');

  // quantities per product (the same product twice is merged)
  const qty = new Map();
  for (const it of p.items) {
    const id = typeof it?.id === 'string' ? it.id : '';
    const n = Math.min(Math.max(parseInt(it?.qty, 10) || 1, 1), 999);
    if (id) qty.set(id, Math.min((qty.get(id) || 0) + n, 999));
  }
  const ids = [...qty.keys()];
  if (!ids.length) fail(400, 'No valid products', 'NO_VALID_PRODUCTS');
  const { results: found } = await db.prepare(`SELECT id, name, code, price_usd FROM products WHERE active = 1 AND id IN (${ids.map(() => '?').join(',')})`).bind(...ids).all();
  if (!found.length) fail(400, 'No valid products', 'NO_VALID_PRODUCTS');

  const items = found.map(pr => ({ id: pr.id, name: pr.name, code: pr.code, unit_price: round2(pr.price_usd), qty: qty.get(pr.id) }));
  const subtotal = round2(items.reduce((s, it) => s + it.unit_price * it.qty, 0));
  const fee = fulfilment === 'delivery' ? Number(env.DELIVERY_FEE ?? 5) : 0;
  const id = crypto.randomUUID(), ref = await freeRef(db, env), at = now();

  await db.batch([
    db.prepare(`INSERT INTO orders (id, ref, customer_name, customer_phone, fulfilment, address, payment_method, payment_status, notes, lang, subtotal_usd, delivery_fee_usd, source, created_at, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'website', ?, ?)`)
      .bind(id, ref, name, phone, fulfilment, address, payment, payment === 'whish' ? 'pending' : 'unpaid', notes, lang, subtotal, fee, at, at),
    ...items.map(it => db.prepare('INSERT INTO order_items (order_id, product_id, name, code, unit_price_usd, qty) VALUES (?, ?, ?, ?, ?, ?)')
      .bind(id, it.id, it.name, it.code, it.unit_price, it.qty)),
  ]);
  return { ref, subtotal, items, payment };
}

async function freeRef(db, env) {
  for (let i = 0; i < 8; i++) {
    const ref = orderRef(env.ORDER_PREFIX || 'DAR');
    if (!(await db.prepare('SELECT 1 FROM orders WHERE ref = ?').bind(ref).first())) return ref;
  }
  fail(500, 'Could not create an order number', 'REF');
}

async function contact(db, p) {
  const name = text(p.name, 120), phone = text(p.phone, 20), subject = text(p.subject, 120) || null, message = text(p.message, 4000);
  const lang = ['en', 'fr', 'ar'].includes(p.lang) ? p.lang : 'en';
  if (name.length < 2) fail(400, 'Name is required', 'BAD_NAME');
  if (!PHONE_RE.test(phone)) fail(400, 'Phone number is not valid', 'BAD_PHONE');
  if (message.length < 3) fail(400, 'Message is required', 'BAD_MESSAGE');
  const since = new Date(Date.now() - 10 * 60000).toISOString();
  const recent = await db.prepare('SELECT count(*) AS n FROM contact_messages WHERE phone = ? AND created_at > ?').bind(phone, since).first('n');
  if (recent >= 5) fail(429, 'Too many messages, please wait a few minutes', 'TOO_MANY_MESSAGES');
  const r = await db.prepare('INSERT INTO contact_messages (name, phone, subject, message, lang) VALUES (?, ?, ?, ?, ?)').bind(name, phone, subject, message, lang).run();
  return { ok: true, id: r.meta.last_row_id };
}

// A customer checks an order with its reference AND the phone number used.
async function orderStatus(db, p) {
  const ref = text(p.ref, 40).toUpperCase(), digits = localPhone(text(p.phone, 30));
  if (!ref || digits.length < 6) return null;
  const o = await db.prepare('SELECT ref, status, payment_status, subtotal_usd + coalesce(delivery_fee_usd, 0) AS total, created_at, customer_phone FROM orders WHERE ref = ?').bind(ref).first();
  if (!o || localPhone(o.customer_phone) !== digits) return null;
  delete o.customer_phone;
  return o;
}

// ---------- sign in ----------
const bearer = req => (req.headers.get('Authorization') || '').match(/^Bearer\s+([a-f0-9]{64})$/i)?.[1] || null;

async function login(db, p) {
  const email = text(p.email, 200).toLowerCase(), password = typeof p.password === 'string' ? p.password : '';
  if (!email || !password) fail(400, 'Enter your email and password', 'MISSING');
  const since = new Date(Date.now() - 15 * 60000).toISOString();
  const tries = await db.prepare('SELECT count(*) AS n FROM login_failures WHERE email = ? AND created_at > ?').bind(email, since).first('n');
  if (tries >= 10) fail(429, 'Too many wrong passwords. Try again in 15 minutes.', 'TOO_MANY_TRIES');
  const s = await db.prepare('SELECT * FROM staff WHERE email = ? AND active = 1').bind(email).first();
  const good = s && sameText(await hashPassword(password, s.pass_salt, s.pass_iter), s.pass_hash);
  if (!good) {
    await db.prepare('INSERT INTO login_failures (email) VALUES (?)').bind(email).run();
    fail(401, 'Wrong email or password.', 'BAD_LOGIN');
  }
  const token = randomHex(32), expires = new Date(Date.now() + SESSION_DAYS * 86400000).toISOString();
  await db.batch([
    db.prepare('INSERT INTO sessions (token_hash, staff_id, expires_at) VALUES (?, ?, ?)').bind(await sha256(token), s.id, expires),
    db.prepare('DELETE FROM sessions WHERE expires_at < ?').bind(now()),
    db.prepare('DELETE FROM login_failures WHERE email = ? OR created_at < ?').bind(email, since),
  ]);
  return { token, staff: { name: s.name, role: s.role, email: s.email } };
}

async function staff(req, db) {
  const token = bearer(req);
  if (!token) fail(401, 'Please sign in', 'NO_SESSION');
  const s = await db.prepare(`SELECT st.id, st.name, st.role, st.email FROM sessions se JOIN staff st ON st.id = se.staff_id
                              WHERE se.token_hash = ? AND se.expires_at > ? AND st.active = 1`).bind(await sha256(token), now()).first();
  if (!s) fail(401, 'Please sign in again', 'NO_SESSION');
  return s;
}

// ---------- admin panel ----------
async function admin(req, env, db, me, [what, id], m) {
  id = id ? decodeURIComponent(id) : id;

  if (what === 'pulse' && m === 'GET') {
    // The admin panel asks every few seconds whether a new order or message has arrived.
    const o = await db.prepare('SELECT count(*) AS n, max(created_at) AS last FROM orders').first();
    const c = await db.prepare('SELECT count(*) AS n, max(created_at) AS last FROM contact_messages').first();
    return ok({ orders: o.n, last_order: o.last, messages: c.n, last_message: c.last });
  }

  if (what === 'orders') {
    if (m === 'GET' && !id) {
      const { results: orders } = await db.prepare('SELECT *, subtotal_usd + coalesce(delivery_fee_usd, 0) AS total_usd FROM orders ORDER BY created_at DESC LIMIT 500').all();
      const { results: items } = await db.prepare(`SELECT *, unit_price_usd * qty AS line_total_usd FROM order_items
                                                    WHERE order_id IN (SELECT id FROM orders ORDER BY created_at DESC LIMIT 500) ORDER BY id`).all();
      const by = new Map(orders.map(o => [o.id, Object.assign(o, { order_items: [] })]));
      for (const it of items) by.get(it.order_id)?.order_items.push(it);
      return ok(orders);
    }
    if (m === 'POST' && !id) return ok(await staffOrder(db, env, me, await readJson(req)));
    if (m === 'PATCH' && id) {
      const patch = pick(await readJson(req), ORDER_PATCH_COLS);
      if ('delivery_fee_usd' in patch && patch.delivery_fee_usd !== null && !(Number(patch.delivery_fee_usd) >= 0)) fail(400, 'Delivery fee must be 0 or more', 'BAD_FEE');
      await update(db, 'orders', id, patch);
      return ok({ ok: true });
    }
    if (m === 'DELETE' && id) {
      // order_items go with it (ON DELETE CASCADE)
      const r = await db.prepare('DELETE FROM orders WHERE id = ?').bind(id).run();
      if (!r.meta.changes) fail(404, 'Order not found', 'NOT_FOUND');
      return ok({ ok: true });
    }
  }

  if (what === 'messages') {
    if (m === 'GET' && !id) {
      const { results } = await db.prepare('SELECT * FROM contact_messages ORDER BY created_at DESC LIMIT 300').all();
      return ok(shapeAll(results));
    }
    if (m === 'PATCH' && id) {
      const body = await readJson(req);
      const r = await db.prepare('UPDATE contact_messages SET handled = ? WHERE id = ?').bind(body.handled ? 1 : 0, Number(id)).run();
      if (!r.meta.changes) fail(404, 'Message not found', 'NOT_FOUND');
      return ok({ ok: true });
    }
  }

  if (what === 'products') {
    if (m === 'GET' && !id) {
      const { results } = await db.prepare('SELECT * FROM products ORDER BY popularity, name').all();
      return ok(shapeAll(results));
    }
    if (m === 'POST' && !id) {
      const body = await readJson(req);
      const row = { id: text(body.id, 120), ...pick(body, PRODUCT_COLS) };
      if (!/^[a-z0-9][a-z0-9-]{1,119}$/.test(row.id)) fail(400, 'Bad product id', 'BAD_ID');
      checkProduct(row, true);
      await insert(db, 'products', row);
      return ok({ ok: true, id: row.id }, 201);
    }
    if (m === 'PATCH' && id) {
      const patch = pick(await readJson(req), PRODUCT_COLS);
      checkProduct(patch, false);
      await update(db, 'products', id, patch);
      return ok({ ok: true });
    }
  }

  if (what === 'categories') {
    if (m === 'POST' && !id) {
      const body = await readJson(req);
      const row = { id: text(body.id, 60), ...pick(body, CATEGORY_COLS) };
      if (!/^[a-z0-9][a-z0-9-]{0,59}$/.test(row.id)) fail(400, 'Bad category id', 'BAD_ID');
      await checkParent(db, row.id, row.parent, true);
      await insert(db, 'categories', row);
      return ok({ ok: true, id: row.id }, 201);
    }
    if (m === 'PATCH' && id) {
      const patch = pick(await readJson(req), CATEGORY_COLS);
      if ('parent' in patch) await checkParent(db, id, patch.parent, false);
      await update(db, 'categories', id, patch, false);
      return ok({ ok: true });
    }
    if (m === 'DELETE' && id) {
      // a category still used by products or sub-categories cannot go (foreign keys say no)
      const r = await db.prepare('DELETE FROM categories WHERE id = ?').bind(id).run();
      if (!r.meta.changes) fail(404, 'Category not found', 'NOT_FOUND');
      return ok({ ok: true });
    }
  }

  if (what === 'brands') {
    if (m === 'GET' && !id) {
      const { results } = await db.prepare('SELECT * FROM brands ORDER BY sort').all();
      return ok(shapeAll(results));
    }
    if (m === 'POST' && !id) {
      const body = await readJson(req);
      const row = { id: text(body.id, 60), ...pick(body, BRAND_COLS) };
      if (!/^[a-z0-9][a-z0-9-]{0,59}$/.test(row.id) || !row.name) fail(400, 'Brand name is required', 'BAD_ID');
      await insert(db, 'brands', row);
      return ok({ ok: true, id: row.id }, 201);
    }
    if (m === 'PATCH' && id) {
      await update(db, 'brands', id, pick(await readJson(req), BRAND_COLS), false);
      return ok({ ok: true });
    }
  }

  if (what === 'settings' && m === 'PUT' && !id) {
    const rows = await readJson(req);
    if (!Array.isArray(rows) || rows.length > 50) fail(400, 'Send a list of { key, value }', 'BAD_SETTINGS');
    const at = now();
    await db.batch(rows.map(r => {
      if (!/^[a-z0-9_]{1,40}$/.test(r?.key || '')) fail(400, 'Bad setting name', 'BAD_SETTINGS');
      return db.prepare('INSERT INTO site_settings (key, value, updated_at) VALUES (?, ?, ?) ON CONFLICT (key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at')
        .bind(r.key, text(r.value, 2000), at);
    }));
    return ok({ ok: true });
  }

  if (what === 'photos' && m === 'POST' && !id) {
    const type = (req.headers.get('Content-Type') || '').split(';')[0].trim();
    const ext = PHOTO_TYPES[type];
    if (!ext) fail(400, 'Use a JPG, PNG or WebP photo', 'BAD_TYPE');
    const body = await req.arrayBuffer();
    if (!body.byteLength) fail(400, 'The photo is empty', 'EMPTY');
    if (body.byteLength > MAX_PHOTO) fail(413, 'The photo is larger than 3 MB', 'TOO_BIG');
    const base = (new URL(req.url).searchParams.get('name') || 'photo').toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80) || 'photo';
    const key = `products/${base}-${Date.now()}.${ext}`;
    await env.MEDIA.put(key, body, { httpMetadata: { contentType: type } });
    const origin = env.PUBLIC_MEDIA_URL || new URL(req.url).origin;
    return ok({ url: `${origin.replace(/\/$/, '')}/media/${key}`, key }, 201);
  }

  fail(404, 'Not found', 'NOT_FOUND');
}

function checkProduct(row, isNew) {
  if (isNew || 'name' in row) if (!row.name || String(row.name).length < 2) fail(400, 'The English product name is required', 'BAD_NAME');
  for (const k of ['price_usd', 'price_max_usd', 'popularity']) {
    if (k in row && row[k] !== null) { row[k] = Number(row[k]); if (!Number.isFinite(row[k]) || row[k] < 0) fail(400, `Bad value for ${k}`, 'BAD_VALUE'); }
  }
  if (isNew && !(row.price_usd >= 0)) fail(400, 'Enter a price', 'BAD_PRICE');
  if (isNew && (!row.brand_id || !row.category_id)) fail(400, 'Brand and category are required', 'BAD_VALUE');
}

// A sub-category must point at a department (a category with no parent), never at itself,
// and a department that has sub-categories cannot itself move inside another one.
async function checkParent(db, id, parent, isNew) {
  if (!parent) return;
  if (parent === id) fail(400, 'A category cannot be inside itself', 'CATEGORY_OWN_PARENT');
  const p = await db.prepare('SELECT parent FROM categories WHERE id = ?').bind(parent).first();
  if (!p || p.parent) fail(400, 'A sub-category can only go inside a department', 'PARENT_MUST_BE_A_DEPARTMENT');
  if (!isNew && await db.prepare('SELECT 1 FROM categories WHERE parent = ?').bind(id).first()) fail(400, 'This department has sub-categories', 'PARENT_MUST_BE_A_DEPARTMENT');
}

// Orders staff type in from a WhatsApp chat, a phone call or the shop counter.
// Staff may set the agreed price per line; otherwise the catalogue price is used.
async function staffOrder(db, env, me, p) {
  const name = text(p.name, 120), phone = text(p.phone, 20);
  const fulfilment = p.fulfilment === 'pickup' ? 'pickup' : 'delivery';
  const address = fulfilment === 'pickup' ? null : text(p.address, 500) || null;
  if (name.length < 2) fail(400, 'Enter the customer’s name', 'BAD_NAME');
  if (!PHONE_RE.test(phone)) fail(400, 'Enter a valid phone number', 'BAD_PHONE');
  if (fulfilment === 'delivery' && (!address || address.length < 5)) fail(400, 'Enter the delivery address', 'BAD_ADDRESS');
  if (!Array.isArray(p.items) || !p.items.length) fail(400, 'Add at least one product', 'ORDER_EMPTY');
  if (p.items.length > 50) fail(400, 'Too many products in one order', 'ORDER_TOO_LARGE');
  const pickOne = (v, list, d) => list.includes(v) ? v : d;
  const status = pickOne(p.status, ['new', 'confirmed', 'ready', 'out_for_delivery', 'completed', 'cancelled'], 'confirmed');
  const payStatus = pickOne(p.payment_status, ['unpaid', 'pending', 'paid', 'failed', 'refunded'], 'unpaid');
  const source = pickOne(p.source, ['whatsapp', 'phone', 'shop'], 'whatsapp');
  const payment = p.payment === 'whish' ? 'whish' : 'whatsapp';
  const fee = fulfilment === 'pickup' ? 0 : (Number.isFinite(Number(p.delivery_fee)) && p.delivery_fee !== null && p.delivery_fee !== '' ? Math.max(0, Number(p.delivery_fee)) : Number(env.DELIVERY_FEE ?? 5));

  const ids = [...new Set(p.items.map(it => it?.id).filter(x => typeof x === 'string'))];
  if (!ids.length) fail(400, 'No valid products', 'NO_VALID_PRODUCTS');
  const { results } = await db.prepare(`SELECT id, name, code, price_usd FROM products WHERE id IN (${ids.map(() => '?').join(',')})`).bind(...ids).all();
  const byId = new Map(results.map(r => [r.id, r]));
  const lines = p.items.map(it => {
    const pr = byId.get(it?.id); if (!pr) return null;
    const price = it.price === '' || it.price === null || it.price === undefined || !(Number(it.price) >= 0) ? pr.price_usd : Number(it.price);
    return { ...pr, price: round2(price), qty: Math.min(Math.max(parseInt(it.qty, 10) || 1, 1), 999) };
  }).filter(Boolean);
  if (!lines.length) fail(400, 'No valid products', 'NO_VALID_PRODUCTS');

  const subtotal = round2(lines.reduce((s, l) => s + l.price * l.qty, 0));
  const id = crypto.randomUUID(), ref = await freeRef(db, env), at = now();
  await db.batch([
    db.prepare(`INSERT INTO orders (id, ref, status, customer_name, customer_phone, fulfilment, address, payment_method, payment_status, notes, lang, subtotal_usd, delivery_fee_usd, source, created_by, created_at, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
      .bind(id, ref, status, name, phone, fulfilment, address, payment, payStatus, text(p.notes, 1000) || null, ['en', 'fr', 'ar'].includes(p.lang) ? p.lang : 'en', subtotal, fee, source, me.id, at, at),
    ...lines.map(l => db.prepare('INSERT INTO order_items (order_id, product_id, name, code, unit_price_usd, qty) VALUES (?, ?, ?, ?, ?, ?)').bind(id, l.id, l.name, l.code, l.price, l.qty)),
  ]);
  return { id, ref };
}

async function insert(db, table, row) {
  const cols = Object.keys(row);
  await db.prepare(`INSERT INTO ${table} (${cols.join(', ')}) VALUES (${cols.map(() => '?').join(', ')})`).bind(...cols.map(c => row[c])).run();
}
async function update(db, table, id, patch, touch = true) {
  const cols = Object.keys(patch);
  if (!cols.length) fail(400, 'Nothing to change', 'EMPTY');
  const sets = cols.map(c => `${c} = ?`);
  if (touch) sets.push('updated_at = ?');
  const values = cols.map(c => patch[c]);
  if (touch) values.push(now());
  const r = await db.prepare(`UPDATE ${table} SET ${sets.join(', ')} WHERE id = ?`).bind(...values, id).run();
  if (!r.meta.changes) fail(404, 'Not found', 'NOT_FOUND');
}

// End-to-end check of the API on the laptop. Start `npm run dev` first, then:
//   node test/api.test.mjs
// Uses the test login from dev-test-login.txt (npm run add-staff -- --dev-test).
// It creates a few test rows (orders, a message, a product, a category, a photo) and removes
// the ones it can, so the local database stays tidy. Never run against the real database.
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const API = process.env.API || 'http://localhost:8787';
const ORIGIN = 'http://localhost:3231';
const login = Object.fromEntries(readFileSync(new URL('../dev-test-login.txt', import.meta.url), 'utf8')
  .split(/\r?\n/).map(l => l.match(/^(email|password): (.*)$/)).filter(Boolean).map(m => [m[1], m[2]]));

let token = null, passed = 0;
async function call(method, path, body, headers = {}) {
  const h = { Origin: ORIGIN, ...headers };
  if (token) h.Authorization = `Bearer ${token}`;
  if (body !== undefined && !(body instanceof Uint8Array)) h['Content-Type'] = 'application/json';
  const res = await fetch(API + path, { method, headers: h, body: body === undefined ? undefined : body instanceof Uint8Array ? body : JSON.stringify(body) });
  const data = res.headers.get('content-type')?.includes('json') ? await res.json() : await res.arrayBuffer();
  return { status: res.status, data, headers: res.headers };
}
async function step(name, fn) { await fn(); passed++; console.log('  ok  ', name); }

for (let i = 0; i < 60; i++) { try { await fetch(API); break; } catch { await new Promise(r => setTimeout(r, 1000)); } }

console.log(`Testing ${API}`);
let products, order, staffOrder, msgId, cat;

await step('public: products, categories and settings load', async () => {
  const p = await call('GET', '/api/products');
  assert.equal(p.status, 200); assert.ok(p.data.length >= 100); products = p.data;
  assert.equal(typeof p.data[0].active, 'boolean');
  assert.equal(p.headers.get('access-control-allow-origin'), ORIGIN);
  const c = await call('GET', '/api/categories');
  assert.ok(c.data.some(x => x.id === 'tools' && x.parent === null));
  assert.equal(c.data.filter(x => x.parent === 'tools').length, 11);
  const s = await call('GET', '/api/settings');
  assert.match(s.data.hours_en, /Monday to Friday/);
});

await step('public: an unknown website is not allowed to call the API', async () => {
  const r = await fetch(API + '/api/products', { headers: { Origin: 'https://evil.example' } });
  assert.equal(r.headers.get('access-control-allow-origin'), null);
});

await step('order: prices come from the database, not the browser; $5 delivery', async () => {
  const pr = products[0];
  const r = await call('POST', '/api/orders', { name: 'Test Customer', phone: '+961 70 000 001', fulfilment: 'delivery', address: 'Test street, Beirut', payment: 'whatsapp', lang: 'en',
    items: [{ id: pr.id, qty: 2, price: 0.01 }, { id: 'does-not-exist', qty: 1 }] });
  assert.equal(r.status, 200, JSON.stringify(r.data));
  assert.match(r.data.ref, /^DAR-\d{6}-[0-9A-F]{4}$/);
  assert.equal(r.data.items.length, 1);
  assert.equal(r.data.subtotal, Math.round(pr.price_usd * 2 * 100) / 100);
  order = r.data;
});

await step('order: bad input is refused (empty cart, bad phone, no address)', async () => {
  assert.equal((await call('POST', '/api/orders', { name: 'Ab', phone: '+96170000001', fulfilment: 'pickup', items: [] })).data.code, 'ORDER_EMPTY');
  assert.equal((await call('POST', '/api/orders', { name: 'Ab', phone: 'call me', fulfilment: 'pickup', items: [{ id: products[0].id }] })).data.code, 'BAD_PHONE');
  assert.equal((await call('POST', '/api/orders', { name: 'Ab', phone: '+96170000001', fulfilment: 'delivery', items: [{ id: products[0].id }] })).data.code, 'BAD_ADDRESS');
});

await step('order: spam guard stops a 6th order from one phone in 10 minutes', async () => {
  const body = { name: 'Spam Test', phone: `+961 71 ${String(Date.now()).slice(-6)}`, fulfilment: 'pickup', items: [{ id: products[1].id, qty: 1 }] };
  for (let i = 0; i < 5; i++) assert.equal((await call('POST', '/api/orders', body)).status, 200);
  const r = await call('POST', '/api/orders', body);
  assert.equal(r.status, 429); assert.equal(r.data.code, 'TOO_MANY_ORDERS');
});

await step('order tracking needs the right phone number', async () => {
  const good = await call('POST', '/api/order-status', { ref: order.ref.toLowerCase(), phone: '070 000 001' });
  assert.equal(good.data?.status, 'new'); assert.equal(good.data.total, order.subtotal + 5);
  assert.equal((await call('POST', '/api/order-status', { ref: order.ref, phone: '+961 71 111 111' })).data, null);
});

await step('contact form message is saved', async () => {
  const r = await call('POST', '/api/contact', { name: 'Test Customer', phone: '+961 70 000 001', subject: 'Test', message: 'Do you sell cement?', lang: 'en' });
  assert.equal(r.status, 200); msgId = r.data.id;
});

await step('admin: nothing without signing in; wrong password refused', async () => {
  assert.equal((await call('GET', '/api/admin/orders')).status, 401);
  const bad = await call('POST', '/api/auth/login', { email: login.email, password: 'definitely-wrong' });
  assert.equal(bad.status, 401); assert.equal(bad.data.error, 'Wrong email or password.');
});

await step('admin: sign in works and returns the staff name', async () => {
  const r = await call('POST', '/api/auth/login', login);
  assert.equal(r.status, 200, JSON.stringify(r.data)); token = r.data.token;
  assert.equal((await call('GET', '/api/auth/me')).data.name, 'Test Admin');
});

await step('admin: orders list with items and totals; update status and fee', async () => {
  const list = await call('GET', '/api/admin/orders');
  const o = list.data.find(x => x.ref === order.ref);
  assert.ok(o); assert.equal(o.order_items.length, 1); assert.equal(o.total_usd, order.subtotal + 5);
  assert.equal((await call('PATCH', `/api/admin/orders/${o.id}`, { status: 'confirmed', payment_status: 'paid', delivery_fee_usd: 3 })).status, 200);
  const again = (await call('GET', '/api/admin/orders')).data.find(x => x.id === o.id);
  assert.equal(again.status, 'confirmed'); assert.equal(again.total_usd, order.subtotal + 3);
  assert.equal((await call('PATCH', `/api/admin/orders/${o.id}`, { status: 'shipped-to-mars' })).status, 400);
  order.id = o.id;
});

await step('admin: staff type in an order with an agreed price', async () => {
  const r = await call('POST', '/api/admin/orders', { name: 'Shop Walk-in', phone: '+961 3 123 456', fulfilment: 'pickup', source: 'shop', status: 'completed', payment_status: 'paid',
    items: [{ id: products[2].id, qty: 3, price: 10 }] });
  assert.equal(r.status, 200, JSON.stringify(r.data)); staffOrder = r.data;
  const o = (await call('GET', '/api/admin/orders')).data.find(x => x.id === r.data.id);
  assert.equal(o.subtotal_usd, 30); assert.equal(o.total_usd, 30); assert.equal(o.source, 'shop');
});

await step('admin: pulse notices new orders', async () => {
  const r = await call('GET', '/api/admin/pulse');
  assert.ok(r.data.orders >= 7); assert.ok(r.data.last_order);
});

await step('admin: messages list and mark as handled', async () => {
  assert.ok((await call('GET', '/api/admin/messages')).data.some(m => m.id === msgId));
  await call('PATCH', `/api/admin/messages/${msgId}`, { handled: true });
  assert.equal((await call('GET', '/api/admin/messages')).data.find(m => m.id === msgId).handled, true);
});

await step('admin: add, edit and hide a product (hidden products leave the shop)', async () => {
  const id = 'total-test-product-zz-test1';
  const add = await call('POST', '/api/admin/products', { id, brand_id: 'total', category_id: 'power', name: 'Test Drill', name_ar: 'دريل تجربة', price_usd: 12.5, stock_status: 'in_stock', active: true, popularity: 0 });
  assert.equal(add.status, 201, JSON.stringify(add.data));
  assert.equal((await call('POST', '/api/admin/products', { id, brand_id: 'total', category_id: 'power', name: 'Test Drill', price_usd: 1 })).data.code, '23505');
  assert.equal((await call('PATCH', `/api/admin/products/${id}`, { price_usd: 14, active: false })).status, 200);
  assert.ok(!(await call('GET', '/api/products')).data.some(p => p.id === id));
  const all = (await call('GET', '/api/admin/products')).data.find(p => p.id === id);
  assert.equal(all.price_usd, 14); assert.equal(all.active, false); assert.equal(all.name_ar, 'دريل تجربة');
  assert.equal((await call('PATCH', `/api/admin/products/${id}`, { price_usd: -3 })).status, 400);
});

await step('admin: categories follow the department rules', async () => {
  const r = await call('POST', '/api/admin/categories', { id: 'test-cables', name_en: 'Cables', name_fr: 'Câbles', name_ar: 'كابلات', parent: 'electrical', sort: 50 });
  assert.equal(r.status, 201, JSON.stringify(r.data)); cat = 'test-cables';
  assert.equal((await call('POST', '/api/admin/categories', { id: 'test-bad', name_en: 'X', name_fr: 'X', name_ar: 'X', parent: 'power' })).data.code, 'PARENT_MUST_BE_A_DEPARTMENT');
  assert.equal((await call('DELETE', '/api/admin/categories/power')).data.code, '23503'); // products still use it
  assert.equal((await call('DELETE', `/api/admin/categories/${cat}`)).status, 200);
});

await step('admin: brands and settings save', async () => {
  assert.equal((await call('POST', '/api/admin/brands', { id: 'test-brand', name: 'Test Brand', color: '#123456', sort: 9, active: false })).status, 201);
  assert.equal((await call('GET', '/api/admin/brands')).data.find(b => b.id === 'test-brand').active, false);
  const s = (await call('GET', '/api/settings')).data;
  assert.equal((await call('PUT', '/api/admin/settings', [{ key: 'tiktok', value: s.tiktok }])).status, 200);
});

await step('admin: photo upload to R2 and the public photo address', async () => {
  // a 1x1 PNG
  const png = Uint8Array.from(atob('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=='), c => c.charCodeAt(0));
  const up = await call('POST', '/api/admin/photos?name=total-test-product', png, { 'Content-Type': 'image/png' });
  assert.equal(up.status, 201, JSON.stringify(up.data));
  const got = await fetch(up.data.url);
  assert.equal(got.status, 200); assert.equal(got.headers.get('content-type'), 'image/png');
  assert.equal((await call('POST', '/api/admin/photos', png, { 'Content-Type': 'application/pdf' })).status, 400);
});

await step('admin: delete orders (their items go too); sign out ends the session', async () => {
  for (const id of [order.id, staffOrder.id]) assert.equal((await call('DELETE', `/api/admin/orders/${id}`)).status, 200);
  assert.ok(!(await call('GET', '/api/admin/orders')).data.some(o => o.id === order.id));
  await call('POST', '/api/auth/logout', {});
  assert.equal((await call('GET', '/api/admin/orders')).status, 401);
});

console.log(`\n${passed} checks passed.`);

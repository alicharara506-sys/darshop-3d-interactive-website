// The shop's connection to its database: the Cloudflare back office (cloudflare/: API Worker,
// D1 database, R2 photos). Cloudflare is the only backend since 2026-12-05 (Supabase removed).
// NEXT_PUBLIC_API_URL is the API's address. Without it the site keeps working on the local
// catalogue (data/*.json) and WhatsApp-only orders, so the prototype never breaks.
const API = (process.env.NEXT_PUBLIC_API_URL || '').replace(/\/$/, '');
export const LIVE = Boolean(API);

const withTimeout = (promise, ms = 8000) => Promise.race([
  promise,
  new Promise((_, reject) => setTimeout(() => reject(new Error('TIMEOUT')), ms)),
]);

// One small fetch per call. Errors carry the server's code (e.g. TOO_MANY_ORDERS).
async function cf(method, path, body) {
  const res = await withTimeout(fetch(API + path, {
    method, headers: body ? { 'Content-Type': 'application/json' } : undefined, body: body ? JSON.stringify(body) : undefined,
  }));
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error(`${data?.code || res.status}: ${data?.error || 'request failed'}`);
  return data;
}

// Products from the database, in the same shape the shop already uses.
// The name follows the page language when the admin entered a French or Arabic name (2026-11-26).
export async function loadProducts(lang = 'en') {
  if (!LIVE) return null;
  const data = await cf('GET', '/api/products');
  return data.filter(p => p.active !== false).map((p, i) => ({
    id: p.id, brand: p.brand_id, cat: p.category_id, code: p.code || '',
    name: (lang === 'fr' ? p.name_fr : lang === 'ar' ? p.name_ar : '')?.trim() || p.name, stock: p.stock_status,
    refPrice: Number(p.price_usd), refPriceMax: p.price_max_usd == null ? null : Number(p.price_max_usd),
    // catalogue photos are now light .webp files (2026-11-26); older rows may still name the .png/.jpg
    img: p.image_url ? p.image_url.replace(/^(\/products\/catalog\/[^/?]+)\.(png|jpe?g)$/i, '$1.webp') : null, rank: p.popularity ?? i,
  }));
}

// Creates the order on the server. Prices are recalculated there from the products table.
// Returns { ref, subtotal, items:[{id,name,code,unit_price,qty}], payment } or null when offline.
export async function placeOrder(form, cart, lang) {
  if (!LIVE) return null;
  const payload = {
    name: form.name, phone: form.phone, fulfilment: form.ship === 'pickup' ? 'pickup' : 'delivery',
    address: form.ship === 'pickup' ? null : form.address, payment: form.pay === 'whish' ? 'whish' : 'whatsapp',
    notes: form.notes || null, lang, items: Object.entries(cart).map(([id, qty]) => ({ id, qty })),
  };
  return cf('POST', '/api/orders', payload);
}

export async function sendContactMessage(fields, lang) {
  if (!LIVE) return null;
  return cf('POST', '/api/contact', { ...fields, lang });
}

// Departments and sub-categories edited in the admin panel (cached for the page).
let catsLoad = null;
export function loadCategories() {
  if (!LIVE) return Promise.resolve(null);
  catsLoad ??= cf('GET', '/api/categories');
  return catsLoad;
}

// Contact details edited in the admin panel (site_settings table), as { key: value }.
export async function loadSettings() {
  if (!LIVE) return null;
  return cf('GET', '/api/settings');
}

export async function orderStatus(ref, phone) {
  if (!LIVE) return null;
  return cf('POST', '/api/order-status', { ref, phone });
}

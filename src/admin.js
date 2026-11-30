// DAR Building Materials admin panel (/admin), rebuilt 2026-11-26 to match the new website.
// Sections: Dashboard, Orders (website orders arrive live; staff add WhatsApp / phone / in-shop
// orders with "New order"), Products (name + description in English, French, Arabic, photo,
// category, price, stock), Categories (departments, each with its own sub-categories) & brands,
// Messages, Settings. Restructured 2026-11-27.
// Needs 20261126000007_admin_v2.sql and 20261127000008_admin_structure.sql.
// Login is Supabase Auth (email + password). Only accounts listed in public.staff see or change
// anything: the database's row level security enforces it, not this file.
// Needs supabase/migrations/20261126000007_admin_v2.sql for the 3-language fields; without it the
// panel still works and shows a banner asking to run it. The old panel is in media-src/admin-v1/.
import { createClient } from '@supabase/supabase-js';
import './admin.css';

const SB_URL = process.env.NEXT_PUBLIC_SUPABASE_URL, SB_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const db = SB_URL && SB_KEY ? createClient(SB_URL, SB_KEY, { auth: { persistSession: true, storageKey: 'dar-staff' } }) : null;
const $ = (s, el = document) => el.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const money = n => '$' + Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const when = d => new Date(d).toLocaleString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
const ago = d => { const m = Math.round((Date.now() - new Date(d)) / 60000); return m < 1 ? 'just now' : m < 60 ? `${m} min ago` : m < 1440 ? `${Math.round(m / 60)} h ago` : when(d); };
// Lebanese numbers -> international digits for wa.me / tel: (70123456 -> 96170123456)
const intl = p => { let d = String(p || '').replace(/\D/g, ''); if (d.startsWith('00')) d = d.slice(2); if (d.startsWith('0')) d = d.slice(1); if (d.length <= 8) d = '961' + d; return d; };
const slug = s => String(s).toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
const pic = u => String(u || '').replace(/^(\/products\/catalog\/[^/?]+)\.(png|jpe?g)$/i, '$1.webp');
const DELIVERY_FEE = 5; // flat, anywhere in Lebanon (2 to 5 days); pickup is free

const STATUS = [['new', 'New'], ['confirmed', 'Confirmed'], ['ready', 'Ready'], ['out_for_delivery', 'On the way'], ['completed', 'Delivered'], ['cancelled', 'Cancelled']];
const PAY = [['unpaid', 'Unpaid'], ['pending', 'Pending'], ['paid', 'Paid'], ['failed', 'Failed'], ['refunded', 'Refunded']];
const STOCK = [['in_stock', 'In stock'], ['low', 'Low stock'], ['out', 'Out of stock'], ['on_order', 'On order']];
const label = (list, v) => (list.find(x => x[0] === v) || [v, v])[1];
// The website's departments. Tools holds TOTAL's 11 sub-categories (categories.parent = 'tools').
const DEPTS = [['tools', 'Tools'], ['electrical', 'Electrical'], ['plumbing', 'Plumbing'], ['building', 'Building Materials'], ['appliances', 'Home Appliances'], ['painting', 'Painting']];
const TOOL_SUBS = ['power', 'accessories', 'hand', 'measure', 'garden', 'construction', 'welding', 'air', 'safety', 'generators', 'pumps'];
// A category's department: its parent, or itself when it is a department.
const parentOf = c => c.parent || (TOOL_SUBS.includes(c.id) ? 'tools' : null);
const deptOf = (cat) => { const c = S.categories.find(x => x.id === cat); return c ? parentOf(c) || c.id : (TOOL_SUBS.includes(cat) ? 'tools' : cat); };
// Departments from the database (in menu order), or the built-in list before the update is run.
const depts = () => {
  const rows = S.categories.filter(c => !parentOf(c)).sort((a, b) => a.sort - b.sort);
  const list = rows.map(c => [c.id, c.name_en, c]);
  if (!list.some(d => d[0] === 'tools') && S.categories.some(c => parentOf(c) === 'tools')) list.unshift(['tools', 'Tools', { id: 'tools', name_en: 'Tools', virtual: true }]);
  return list.length ? list : DEPTS;
};
const subsOf = d => S.categories.filter(c => parentOf(c) === d).sort((a, b) => a.sort - b.sort);
const catLabel = id => { const c = S.categories.find(x => x.id === id); if (!c) return id; const p = parentOf(c); const pn = p && (S.categories.find(x => x.id === p)?.name_en || 'Tools'); return p ? `${pn} › ${c.name_en}` : c.name_en; };
const SOURCES = [['website', 'Website'], ['whatsapp', 'WhatsApp chat'], ['phone', 'Phone call'], ['shop', 'In the shop']];
const LANGS = [['en', 'English'], ['fr', 'Français'], ['ar', 'العربية']];

const S = {
  staff: null, tab: 'home', orders: [], messages: [], products: [], categories: [], brands: [], settings: {},
  v2: true, filter: 'open', q: '', open: null, edit: null, pq: '', pdept: 'all', pbrand: 'all', pmiss: '', elang: 'en', catEdit: null,
  newOrder: null, // { lines: [{ id, qty, price }], q: '' } while staff type in an order
};
const SETTINGS = [
  ['Contact', [['whatsapp', 'WhatsApp number for orders', 'International digits, e.g. 96179004108', 'ltr'], ['phone', 'Phone number shown on the site', '+961 …', 'ltr'], ['email', 'Email', 'info@…', 'ltr']]],
  ['Opening hours', [['hours_en', 'English', 'Monday to Friday 8am to 5pm · Saturday 8am to 2pm', 'ltr'], ['hours_fr', 'Français', 'Du lundi au vendredi de 8h à 17h · samedi de 8h à 14h', 'ltr'], ['hours_ar', 'العربية', 'من الاثنين إلى الجمعة من ٨ صباحاً حتى ٥ مساءً · السبت من ٨ صباحاً حتى ٢ ظهراً', 'rtl']]],
  ['Social and map', [['instagram', 'Instagram link', 'https://www.instagram.com/…', 'ltr'], ['facebook', 'Facebook link', 'https://www.facebook.com/…', 'ltr'], ['tiktok', 'TikTok link', 'https://www.tiktok.com/@…', 'ltr'], ['maps_url', 'Google Maps link', 'https://maps.google.com/…', 'ltr']]],
];

const I = {
  home: '<path d="M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>',
  orders: '<path d="M6 7h12l-1 12H7z"/><path d="M9 7a3 3 0 0 1 6 0"/>',
  products: '<path d="M4 8l8-4 8 4-8 4z"/><path d="M4 8v8l8 4 8-4V8"/><path d="M12 12v8"/>',
  cats: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
  messages: '<path d="M4 6h16v10H8l-4 4z"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/>',
  out: '<path d="M14 5h5v14h-5"/><path d="M10 8l-4 4 4 4M6 12h9"/>',
  site: '<path d="M14 4h6v6"/><path d="M20 4l-9 9"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
  wa: '<path fill="currentColor" stroke="none" d="M12 2.2a9.7 9.7 0 0 0-8.4 14.6L2.3 21.8l5.1-1.3A9.7 9.7 0 1 0 12 2.2zm0 17.7a8 8 0 0 1-4.1-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8 8 0 1 1 12 19.9zm4.4-6c-.2-.1-1.4-.7-1.7-.8-.2-.1-.4-.1-.5.1l-.8.9c-.1.2-.3.2-.5.1a6.6 6.6 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.5-.4h-.5a.9.9 0 0 0-.7.3 2.8 2.8 0 0 0-.9 2.1 4.9 4.9 0 0 0 1 2.6 11.2 11.2 0 0 0 4.3 3.8c1.6.7 2.2.7 3 .6.5-.1 1.4-.6 1.6-1.2.2-.6.2-1 .1-1.2l-.5-.4z"/>',
};
const ico = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${I[k]}</svg>`;
const NAV = [['home', 'Dashboard'], ['orders', 'Orders'], ['products', 'Products'], ['cats', 'Categories'], ['messages', 'Messages'], ['settings', 'Settings']];

function toast(msg, kind = '') {
  const t = $('#toast'); t.textContent = msg; t.className = `a-toast on ${kind}`;
  clearTimeout(toast.h); toast.h = setTimeout(() => { t.className = 'a-toast'; }, 2800);
}
function beep() { try { const a = new AudioContext(), o = a.createOscillator(), g = a.createGain(); o.frequency.value = 880; g.gain.value = 0.08; o.connect(g).connect(a.destination); o.start(); o.stop(a.currentTime + 0.18); } catch { /* no sound */ } }
const logo = () => `<img class="a-logo" src="/brand/dar-shop-logo.webp?v=2" alt="DAR Building Materials Shop" width="720" height="279" />`;
const mr = (pose, cls = '') => `<img class="a-mr ${cls}" src="/mascot/${pose}.webp?v=4" alt="" width="640" height="960" loading="lazy" />`;
const empty = (pose, title, body = '') => `<div class="a-empty">${mr(pose)}<b>${title}</b>${body ? `<p>${body}</p>` : ''}</div>`;

// ---------- login ----------
function loginView(msg = '') {
  $('#app').innerHTML = `
    <div class="a-login">
      <div class="a-login-art" aria-hidden="true"><span class="a-disc"></span>${mr('wave-hd')}<p class="a-bubble">Welcome back! Let’s run the shop.</p></div>
      <form id="login" class="a-login-card">
        <div class="a-brand">${logo()}<span>Admin</span></div>
        <h1>Sign in</h1>
        <p class="a-sub">Orders, products, prices and website settings for DAR Building Materials.</p>
        ${db ? '' : '<p class="a-err">Supabase is not configured (.env.local missing).</p>'}
        <label>Email<input name="email" type="email" autocomplete="username" required /></label>
        <label>Password<input name="password" type="password" autocomplete="current-password" required /></label>
        ${msg ? `<p class="a-err">${esc(msg)}</p>` : ''}
        <button class="a-btn big" type="submit">Sign in</button>
        <p class="a-note">DAR staff only. Accounts are created in Supabase (Authentication → Users).</p>
      </form>
    </div>`;
}

async function start() {
  if (!db) return loginView();
  const { data: { session } } = await db.auth.getSession();
  if (!session) return loginView();
  const { data: staff } = await db.from('staff').select('name, role').eq('user_id', session.user.id).maybeSingle();
  if (!staff) { await db.auth.signOut(); return loginView('This account does not have admin access.'); }
  S.staff = { ...staff, email: session.user.email };
  shell();
  $('#main').innerHTML = '<p class="a-loading">Loading…</p>';
  await Promise.all([loadOrders(), loadMessages(), loadProducts(), loadCats(), loadSettings()]);
  render();
  live();
}

// ---------- data ----------
async function loadOrders() {
  const { data, error } = await db.from('orders').select('*, order_items(*)').order('created_at', { ascending: false }).limit(500);
  if (error) return toast('Could not load orders: ' + error.message, 'bad');
  S.orders = data;
}
async function loadMessages() {
  const { data, error } = await db.from('contact_messages').select('*').order('created_at', { ascending: false }).limit(300);
  if (error) return toast('Could not load messages: ' + error.message, 'bad');
  S.messages = data;
}
async function loadProducts() {
  const { data, error } = await db.from('products').select('*').order('popularity').order('name');
  if (error) return toast('Could not load products: ' + error.message, 'bad');
  S.products = data;
  if (data.length && !('name_fr' in data[0])) S.v2 = false;
}
async function loadCats() {
  const [c, b] = await Promise.all([db.from('categories').select('*').order('sort'), db.from('brands').select('*').order('sort')]);
  if (c.error || b.error) return toast('Could not load categories: ' + (c.error || b.error).message, 'bad');
  S.categories = c.data; S.brands = b.data;
  if (S.categories.length && !('parent' in S.categories[0])) S.v2 = false;
}
async function loadSettings() {
  const { data, error } = await db.from('site_settings').select('key, value');
  if (error) return toast('Could not load settings: ' + error.message, 'bad');
  S.settings = Object.fromEntries(data.map(r => [r.key, r.value]));
}
// New orders and messages arrive live (Supabase Realtime, staff only).
function live() {
  db.channel('staff-live')
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'orders' }, async () => { await loadOrders(); beep(); toast('New order received', 'good'); render(); })
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'contact_messages' }, async () => { await loadMessages(); beep(); toast('New message received', 'good'); render(); })
    .subscribe();
}

// ---------- layout ----------
function shell() {
  $('#app').innerHTML = `
    <div class="a-shell">
      <aside class="a-side">
        <div class="a-brand">${logo()}<span>Admin</span></div>
        <nav class="a-nav" id="nav"></nav>
        <div class="a-side-foot">
          <a class="a-nav-link" href="/" target="_blank" rel="noopener">${ico('site')}<span>Open the website</span></a>
          <div class="a-me"><span class="a-av">${esc((S.staff.name || 'A')[0])}</span><span><b>${esc(S.staff.name)}</b><small>${esc(S.staff.email)}</small></span></div>
          <button class="a-nav-link" data-act="logout">${ico('out')}<span>Sign out</span></button>
        </div>
      </aside>
      <div class="a-body">
        <header class="a-top"><div class="a-brand sm">${logo()}</div><h1 id="title"></h1><div id="topAct"></div><button class="a-top-out" data-act="logout" aria-label="Sign out">${ico('out')}</button></header>
        <div id="banner"></div>
        <main class="a-main" id="main"></main>
      </div>
      <nav class="a-tabbar" id="tabbar"></nav>
    </div>
    <aside class="a-panel" id="panel" aria-live="polite"></aside><div class="a-dim" data-act="close"></div>`;
}
function badges() {
  return { orders: S.orders.filter(o => o.status === 'new').length, messages: S.messages.filter(m => !m.handled).length };
}
function render() {
  const b = badges();
  const nav = NAV.map(([k, l]) => `<button data-tab="${k}" class="${S.tab === k ? 'on' : ''}">${ico(k)}<span>${l}</span>${b[k] ? `<i>${b[k]}</i>` : ''}</button>`).join('');
  $('#nav').innerHTML = nav; $('#tabbar').innerHTML = nav;
  $('#title').textContent = NAV.find(n => n[0] === S.tab)[1];
  $('#topAct').innerHTML = S.tab === 'products' ? '<button class="a-btn" data-act="new-product">+ Add product</button>'
    : S.tab === 'orders' || S.tab === 'home' ? '<button class="a-btn" data-act="new-order">+ New order</button>'
    : S.tab === 'cats' && S.v2 ? '<button class="a-btn" data-act="new-cat" data-parent="">+ Department</button>' : '';
  $('#banner').innerHTML = S.v2 ? '' : `<div class="a-banner"><b>Two database updates are needed.</b> Run <code>supabase/migrations/20261126000007_admin_v2.sql</code>, then <code>20261127000008_admin_structure.sql</code>, in Supabase → SQL Editor, then reload this page. They add French and Arabic names, departments with sub-categories, and staff orders.</div>`;
  const views = { home: homeView, orders: ordersView, products: productsView, cats: catsView, messages: messagesView, settings: settingsView };
  $('#main').innerHTML = views[S.tab]();
  document.body.classList.toggle('panel-open', Boolean(S.open || S.edit || S.catEdit || S.newOrder));
  $('#panel').innerHTML = S.newOrder ? newOrderPanel() : S.open ? orderPanel(S.orders.find(o => o.id === S.open))
    : S.edit ? productPanel(S.edit === 'new' ? null : S.products.find(p => p.id === S.edit))
    : S.catEdit ? catPanel(S.catEdit) : '';
}

// ---------- dashboard ----------
const missing = p => S.v2 && (!p.name_fr || !p.name_ar);
function homeView() {
  const today = new Date().toDateString(), b = badges();
  const done = S.orders.filter(o => o.status === 'completed');
  const month = new Date(); month.setDate(1); month.setHours(0, 0, 0, 0);
  const stats = [
    ['New orders', b.orders, 'orders', b.orders ? 'hot' : ''],
    ['Orders today', S.orders.filter(o => new Date(o.created_at).toDateString() === today).length, 'orders', ''],
    ['Sales this month', money(done.filter(o => new Date(o.created_at) >= month).reduce((s, o) => s + Number(o.total_usd), 0)), 'orders', ''],
    ['Unread messages', b.messages, 'messages', b.messages ? 'hot' : ''],
  ];
  const n = { miss: S.products.filter(missing).length, nophoto: S.products.filter(p => !p.image_url).length, out: S.products.filter(p => p.stock_status === 'out' && p.active).length };
  const todo = [
    !S.v2 && ['products', 'Run the database update', 'Needed for French and Arabic product names.'],
    !S.settings.whatsapp && ['settings', 'Add DAR’s WhatsApp number', 'Every WhatsApp button on the website needs it.'],
    (S.settings.hours_en || '').includes('confirm') && ['settings', 'Set the opening hours', 'The website still says “hours to confirm”.'],
    n.miss && ['products', `Translate ${n.miss} product names`, 'French or Arabic name missing.', 'miss'],
    n.nophoto && ['products', `${n.nophoto} products have no photo`, 'Products with a photo sell better.', 'nophoto'],
    n.out && ['products', `${n.out} products are out of stock`, 'They show on the site as out of stock.'],
  ].filter(Boolean);
  const recent = S.orders.slice(0, 6);
  return `
    <section class="a-hello">
      <div><p class="a-kick">Hello ${esc((S.staff.name || '').split(' ')[0])}</p><h2>Here’s the shop today.</h2><p>Delivery is a flat ${money(DELIVERY_FEE)} anywhere in Lebanon (2 to 5 days). Pickup at Sfeir Raya Center is free.</p></div>
      ${mr('thumbs-up-hd', 'a-hello-mr')}
    </section>
    <section class="a-stats">${stats.map(([l, v, t, c]) => `<button class="a-stat ${c}" data-tab="${t}"><b>${v}</b><span>${l}</span></button>`).join('')}</section>
    <div class="a-cols">
      <section class="a-box"><header><h3>Latest orders</h3><button class="a-link" data-tab="orders">See all →</button></header>
        ${recent.length ? `<ul class="a-mini">${recent.map(o => `<li><button data-order="${o.id}"><span class="a-pill s-${o.status}">${label(STATUS, o.status)}</span><span><b>${esc(o.customer_name)}</b><small>${esc(o.ref)} · ${ago(o.created_at)}</small></span><em>${money(o.total_usd)}</em></button></li>`).join('')}</ul>` : empty('idle', 'No orders yet', 'New orders appear here the moment a customer sends one, with a sound.')}
      </section>
      <section class="a-box"><header><h3>To do</h3></header>
        ${todo.length ? `<ul class="a-todo">${todo.map(([t, h, p, f]) => `<li><button data-tab="${t}" ${f ? `data-pfilter="${f}"` : ''}><span><b>${h}</b><small>${p}</small></span><em aria-hidden="true">→</em></button></li>`).join('')}</ul>` : empty('thumbs-up', 'All done', 'Nothing waiting for you.')}
      </section>
    </div>
    <section class="a-box"><header><h3>Products by department</h3><button class="a-link" data-tab="products" data-pdept="all">Manage →</button></header>
      <ul class="a-depts">${depts().map(([k, l]) => `<li><button data-tab="products" data-pdept="${k}"><b>${S.products.filter(p => deptOf(p.category_id) === k).length}</b><span>${l}</span></button></li>`).join('')}</ul>
    </section>`;
}

// ---------- orders ----------
function ordersView() {
  const filters = [['open', 'Open'], ['all', 'All'], ...STATUS];
  const count = k => k === 'all' ? S.orders.length : k === 'open' ? S.orders.filter(o => !['completed', 'cancelled'].includes(o.status)).length : S.orders.filter(o => o.status === k).length;
  const q = S.q.trim().toLowerCase();
  const list = S.orders.filter(o => (S.filter === 'all' || (S.filter === 'open' ? !['completed', 'cancelled'].includes(o.status) : o.status === S.filter))
    && (!q || `${o.ref} ${o.customer_name} ${o.customer_phone}`.toLowerCase().includes(q)));
  return `
    <div class="a-bar"><div class="a-chips">${filters.map(([k, l]) => `<button data-filter="${k}" class="${S.filter === k ? 'on' : ''}">${l}<em>${count(k)}</em></button>`).join('')}</div></div>
    <div class="a-bar"><input class="a-search" id="oq" type="search" placeholder="Search order no., name or phone" value="${esc(S.q)}" /></div>
    ${list.length ? `<ul class="a-list">${list.map(o => `
      <li><button class="a-row" data-order="${o.id}">
        <span class="a-pill s-${o.status}">${label(STATUS, o.status)}</span>
        <span class="a-ref">${esc(o.ref)}<small>${o.source && o.source !== 'website' ? `${label(SOURCES, o.source)} · ` : ''}${ago(o.created_at)}</small></span>
        <span class="a-who"><b>${esc(o.customer_name)}</b><small>${esc(o.customer_phone)}</small></span>
        <span class="a-meta">${o.fulfilment === 'pickup' ? 'Pickup' : 'Delivery'}<small>${o.payment_method === 'whish' ? 'Whish' : 'Cash'}</small></span>
        <span class="a-total">${money(o.total_usd)}<small class="p-${o.payment_status}">${label(PAY, o.payment_status)}</small></span>
      </button></li>`).join('')}</ul>` : empty('head-scratch', 'No orders here', S.q ? 'Nothing matches that search.' : 'Orders from the website show up here.')}`;
}
function orderPanel(o) {
  if (!o) return '';
  const wa = `https://wa.me/${intl(o.customer_phone)}?text=${encodeURIComponent(`Hello ${o.customer_name}, this is DAR Building Materials about your order ${o.ref}.`)}`;
  const at = STATUS.findIndex(s => s[0] === o.status);
  const fee = o.delivery_fee_usd ?? (o.fulfilment === 'delivery' ? DELIVERY_FEE : 0);
  return `
    <div class="a-pan-head"><div><small>${label(SOURCES, o.source || 'website')} order · ${when(o.created_at)}</small><h3>${esc(o.ref)}</h3></div><button class="a-x" data-act="close" aria-label="Close">✕</button></div>
    <div class="a-pan-body">
      ${o.status === 'cancelled' ? '<p class="a-err">This order was cancelled.</p>' : `<ol class="a-steps">${STATUS.slice(0, 5).map(([, l], i) => `<li class="${i < at ? 'done' : i === at ? 'now' : ''}"><i>${i < at ? '✓' : i + 1}</i><span>${l}</span></li>`).join('')}</ol>`}
      <section><h4>Customer</h4><p class="a-cust"><b>${esc(o.customer_name)}</b><span dir="ltr">${esc(o.customer_phone)}</span></p>
        <p>${o.fulfilment === 'pickup' ? 'Pick up at the shop' : `Delivery to: ${esc(o.address)}`}</p>
        ${o.notes ? `<p class="a-notes">“${esc(o.notes)}”</p>` : ''}
        <div class="a-actions"><a class="a-btn wa" href="${wa}" target="_blank" rel="noopener">${ico('wa')} WhatsApp</a><a class="a-btn ghost" href="tel:+${intl(o.customer_phone)}">Call</a></div></section>
      <section><h4>Items</h4><table class="a-items">${(o.order_items || []).map(it => `<tr><td>${it.qty}×</td><td>${esc(it.name)}<small>${esc(it.code || '')}</small></td><td>${money(it.line_total_usd)}</td></tr>`).join('')}
        <tr class="sub"><td></td><td>Products</td><td>${money(o.subtotal_usd)}</td></tr>
        <tr class="sub"><td></td><td>Delivery</td><td>${money(fee)}</td></tr>
        <tr class="tot"><td></td><td>Total</td><td>${money(Number(o.subtotal_usd) + Number(fee))}</td></tr></table></section>
      <form id="orderForm" data-id="${o.id}">
        <section><h4>Update</h4>
          <label>Status<select name="status">${STATUS.map(([k, l]) => `<option value="${k}" ${o.status === k ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
          <label>Payment (${o.payment_method === 'whish' ? 'Whish' : 'cash on delivery or at the shop'})<select name="payment_status">${PAY.map(([k, l]) => `<option value="${k}" ${o.payment_status === k ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
          <label>Delivery fee (USD)<input name="delivery_fee_usd" type="number" min="0" step="0.5" value="${fee}" /></label>
          <button class="a-btn big" type="submit">Save changes</button>
        </section>
      </form>
      <p class="a-note">Customer language: ${String(o.lang || 'en').toUpperCase()}</p>
      <button class="a-link danger" data-act="delete" data-id="${o.id}">Delete this order</button>
    </div>`;
}
async function saveOrder(form) {
  const f = new FormData(form), fee = f.get('delivery_fee_usd');
  const patch = { status: f.get('status'), payment_status: f.get('payment_status'), delivery_fee_usd: fee === '' ? null : Number(fee) };
  const { error } = await db.from('orders').update(patch).eq('id', form.dataset.id);
  if (error) return toast('Not saved: ' + error.message, 'bad');
  await loadOrders(); render(); toast('Order updated', 'good');
}

// ---------- products ----------
function productsView() {
  const q = S.pq.trim().toLowerCase();
  const list = S.products.filter(p => (S.pdept === 'all' || deptOf(p.category_id) === S.pdept)
    && (S.pbrand === 'all' || p.brand_id === S.pbrand)
    && (S.pmiss !== 'miss' || missing(p)) && (S.pmiss !== 'nophoto' || !p.image_url) && (S.pmiss !== 'hidden' || !p.active)
    && (!q || `${p.name} ${p.name_fr || ''} ${p.name_ar || ''} ${p.code || ''}`.toLowerCase().includes(q)));
  const catName = catLabel;
  const flags = p => S.v2 ? `<span class="a-langs">${LANGS.map(([k]) => { const ok = k === 'en' ? p.name : p['name_' + k]; return `<i class="${ok ? 'ok' : ''}" title="${k.toUpperCase()} name ${ok ? 'set' : 'missing'}">${k.toUpperCase()}</i>`; }).join('')}</span>` : '';
  return `
    <div class="a-bar"><div class="a-chips">${[['all', 'All'], ...depts()].map(([k, l]) => `<button data-pdept="${k}" class="${S.pdept === k ? 'on' : ''}">${l}<em>${k === 'all' ? S.products.length : S.products.filter(p => deptOf(p.category_id) === k).length}</em></button>`).join('')}</div></div>
    <div class="a-bar">
      <input class="a-search" id="pq" type="search" placeholder="Search name or model code" value="${esc(S.pq)}" />
      <select id="pbrand" class="a-select" aria-label="Brand"><option value="all">All brands</option>${S.brands.map(b => `<option value="${b.id}" ${S.pbrand === b.id ? 'selected' : ''}>${esc(b.name)}</option>`).join('')}</select>
      <select id="pmiss" class="a-select" aria-label="Filter"><option value="">Show all</option><option value="miss" ${S.pmiss === 'miss' ? 'selected' : ''}>Missing translation</option><option value="nophoto" ${S.pmiss === 'nophoto' ? 'selected' : ''}>No photo</option><option value="hidden" ${S.pmiss === 'hidden' ? 'selected' : ''}>Hidden from the site</option></select>
    </div>
    <p class="a-note">${list.length} of ${S.products.length} products. Tap a product to edit its names, description, photo and price. Prices are in US dollars.</p>
    ${list.length ? `<ul class="a-grid">${list.map(p => `
      <li class="${p.active ? '' : 'off'}"><button class="a-prod" data-act="edit-product" data-id="${esc(p.id)}">
        <span class="a-prod-pic">${p.image_url ? `<img src="${esc(pic(p.image_url))}" alt="" loading="lazy" />` : '<em>No photo</em>'}${p.active ? '' : '<b class="a-hidden">Hidden</b>'}</span>
        <span class="a-prod-txt"><small>${esc(S.brands.find(b => b.id === p.brand_id)?.name || p.brand_id)} · ${esc(catName(p.category_id))}</small><b>${esc(p.name)}</b>
          <span class="a-prod-row"><em>${money(p.price_usd)}${p.price_max_usd ? ` – ${money(p.price_max_usd)}` : ''}</em><span class="a-stock st-${p.stock_status}">${label(STOCK, p.stock_status)}</span></span>
          ${flags(p)}</span>
      </button></li>`).join('')}</ul>` : empty('head-scratch', 'No products match', 'Try another department, brand or search.')}`;
}
// Category picker: each department, then its sub-categories. A department with sub-categories is
// picked through one of them; a department without any can be picked itself.
function catOptions(sel) {
  return depts().map(([d, name]) => {
    const subs = subsOf(d);
    if (!subs.length) { const c = S.categories.find(x => x.id === d); return c ? `<option value="${d}" ${sel === d ? 'selected' : ''}>${esc(name)}${c.coming_soon ? ' (coming soon)' : ''}</option>` : ''; }
    return `<optgroup label="${esc(name)}">${subs.map(c => `<option value="${c.id}" ${sel === c.id ? 'selected' : ''}>${esc(c.name_en)}</option>`).join('')}</optgroup>`;
  }).join('');
}
function productPanel(p) {
  const v = (k, d = '') => esc(p ? (p[k] ?? d) : d);
  const L = S.elang;
  const has = k => Boolean(p && (k === 'en' ? p.name : p['name_' + k]));
  const langTabs = S.v2 ? `<div class="a-ltabs" role="tablist">${LANGS.map(([k, l]) => `<button type="button" data-elang="${k}" class="${L === k ? 'on' : ''}">${l}<i class="${has(k) ? 'ok' : ''}"></i></button>`).join('')}</div>` : '';
  const langFields = LANGS.map(([k, l]) => {
    const nameKey = k === 'en' ? 'name' : 'name_' + k, dir = k === 'ar' ? 'rtl' : 'ltr';
    if (!S.v2 && k !== 'en') return '';
    return `<div class="a-lpane" data-lpane="${k}" ${L === k || !S.v2 ? '' : 'hidden'}>
      <label>Product name (${l})${k === 'en' ? ' *' : ''}<input name="${nameKey}" dir="${dir}" value="${v(nameKey)}" placeholder="${k === 'en' ? 'e.g. Cordless Drill 20V' : k === 'fr' ? 'ex. Perceuse sans fil 20V' : 'مثلاً: دريل شحن 20 فولت'}" /></label>
      ${S.v2 ? `<label>Description (${l})<textarea name="description_${k}" dir="${dir}" rows="6" placeholder="${k === 'en' ? 'What it is, what it’s for, what’s in the box. Leave a blank line between paragraphs. Leave empty to use the automatic description.' : k === 'fr' ? 'Laissez vide pour la description automatique.' : 'اتركه فارغاً لاستعمال الوصف التلقائي.'}">${v('description_' + k)}</textarea></label>` : ''}
    </div>`;
  }).join('');
  return `
    <div class="a-pan-head"><div><small>${p ? 'Edit product' : 'New product'}</small><h3>${p ? esc(p.name) : 'Add a product'}</h3></div><button class="a-x" data-act="close" aria-label="Close">✕</button></div>
    <div class="a-pan-body"><form id="productForm" data-pid="${p ? esc(p.id) : ''}" novalidate>
      <section><h4>Photo</h4>
        <label class="a-photo" id="photoBox">${p?.image_url ? `<img src="${esc(pic(p.image_url))}" alt="" />` : '<span>Tap to add a photo<small>JPG, PNG or WebP, max 3 MB. A white background looks best.</small></span>'}
          <input name="photo" type="file" accept="image/jpeg,image/png,image/webp" hidden /></label>
        ${p?.image_url ? '<p class="a-note">Tap the photo to replace it.</p>' : ''}</section>
      <section><h4>Name and description</h4>${langTabs}${langFields}
        ${S.v2 ? '<p class="a-note">Fill in all three languages so the product reads well in French and Arabic. An empty translation shows the English name.</p>' : ''}</section>
      <section><h4>Details</h4>
        <div class="a-two"><label>Brand<select name="brand_id">${S.brands.map(b => `<option value="${b.id}" ${p?.brand_id === b.id ? 'selected' : ''}>${esc(b.name)}</option>`).join('')}</select></label>
          <label>Category<select name="category_id">${catOptions(p?.category_id)}</select></label></div>
        <label>Model code<input name="code" value="${v('code')}" placeholder="e.g. TDLI200528" dir="ltr" /></label>
        <div class="a-two"><label>Price (USD) *<input name="price_usd" type="number" min="0" step="0.01" value="${v('price_usd')}" /></label>
          <label>Up to (USD, optional)<input name="price_max_usd" type="number" min="0" step="0.01" value="${v('price_max_usd')}" /></label></div>
        <label>Stock<select name="stock_status">${STOCK.map(([k, l]) => `<option value="${k}" ${p?.stock_status === k ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
        <label class="a-check"><input name="active" type="checkbox" ${!p || p.active ? 'checked' : ''} /><span><b>Show on the website</b><small>Untick to hide it without deleting it.</small></span></label>
        ${S.v2 ? `<label class="a-check"><input name="featured" type="checkbox" ${p?.featured ? 'checked' : ''} /><span><b>Popular product</b><small>Marks it as a best seller for the team.</small></span></label>` : ''}
      </section>
      <div class="a-sticky"><button class="a-btn big" type="submit">${p ? 'Save product' : 'Add product'}</button>
        ${p ? `<a class="a-link" href="/product/${encodeURIComponent(p.id)}" target="_blank" rel="noopener">View on the website ↗</a>` : ''}</div>
    </form></div>`;
}
async function saveProductFull(form) {
  const f = new FormData(form), btn = form.querySelector('button[type=submit]'), label0 = btn.textContent;
  const max = f.get('price_max_usd'), file = f.get('photo');
  const txt = k => { const x = String(f.get(k) ?? '').trim(); return x || null; };
  const row = {
    brand_id: f.get('brand_id'), category_id: f.get('category_id'), name: txt('name'),
    code: (txt('code') || '').toUpperCase() || null, price_usd: f.get('price_usd') === '' ? NaN : Number(f.get('price_usd')),
    price_max_usd: max === '' ? null : Number(max), stock_status: f.get('stock_status'), active: f.get('active') === 'on',
  };
  if (S.v2) Object.assign(row, { name_fr: txt('name_fr'), name_ar: txt('name_ar'), description_en: txt('description_en'), description_fr: txt('description_fr'), description_ar: txt('description_ar'), featured: f.get('featured') === 'on' });
  if (!row.name || row.name.length < 2) { form.querySelector('[data-elang="en"]')?.click(); form.querySelector('[name=name]').focus(); return toast('Enter the English product name.', 'bad'); }
  if (!(row.price_usd >= 0)) { form.querySelector('[name=price_usd]').focus(); return toast('Enter a price.', 'bad'); }
  if (row.price_max_usd != null && row.price_max_usd < row.price_usd) return toast('“Up to” must be higher than the price.', 'bad');
  const isNew = !form.dataset.pid;
  const id = form.dataset.pid || `${row.brand_id}-${slug(row.name)}${row.code ? '-' + slug(row.code) : ''}`;
  const stop = (msg) => { btn.disabled = false; btn.textContent = label0; toast(msg, 'bad'); };
  btn.disabled = true; btn.textContent = 'Saving…';
  if (file && file.size) {
    if (file.size > 3 * 1024 * 1024) return stop('The photo is larger than 3 MB.');
    const ext = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z]/g, '');
    const path = `${id}-${Date.now()}.${ext}`;
    const up = await db.storage.from('products').upload(path, file, { contentType: file.type, upsert: false });
    if (up.error) return stop('Photo not uploaded: ' + up.error.message);
    row.image_url = db.storage.from('products').getPublicUrl(path).data.publicUrl;
  }
  let res;
  if (isNew) { row.id = id; row.popularity = 0; res = await db.from('products').insert(row); }
  else res = await db.from('products').update(row).eq('id', id);
  if (res.error) return stop('Not saved: ' + (res.error.code === '23505' ? 'a product with this name and code already exists.' : res.error.message));
  await loadProducts(); S.edit = null; render(); toast(isNew ? 'Product added. It shows on the website within a minute.' : 'Saved. The website updates within a minute.', 'good');
}

// ---------- categories and brands ----------
function catsView() {
  const count = id => S.products.filter(p => p.category_id === id || deptOf(p.category_id) === id).length;
  const sub = c => `<li><button class="a-cat" data-act="edit-cat" data-id="${c.id}"><span><b>${esc(c.name_en)}</b><small>${esc(c.name_fr)} · <bdi dir="rtl">${esc(c.name_ar)}</bdi></small></span><em>${count(c.id)}</em></button></li>`;
  const dept = ([d, name, c]) => {
    const subs = subsOf(d);
    return `<section class="a-box a-dept">
      <header><button class="a-cat head" data-act="edit-cat" data-id="${d}" ${c?.virtual ? 'disabled' : ''}><span><b>${esc(name)}</b><small>${c?.virtual ? 'Run the database update to edit' : `${esc(c.name_fr)} · <bdi dir="rtl">${esc(c.name_ar)}</bdi>`}</small></span><em>${count(d)}</em>${c?.coming_soon ? '<i class="a-soon">Coming soon</i>' : ''}</button></header>
      ${subs.length ? `<ul class="a-cats">${subs.map(sub).join('')}</ul>` : '<p class="a-note">No sub-categories: products go straight into this department.</p>'}
      ${S.v2 ? `<button class="a-add" data-act="new-cat" data-parent="${d}">+ Add a sub-category to ${esc(name)}</button>` : ''}
    </section>`;
  };
  return `
    <p class="a-note">Each department is a menu entry on the website. Sub-categories split a department (Tools › Power Tools, Electrical › Cables…). Everything you add here shows on the website menu and shop filters, in English, French and Arabic.</p>
    <div class="a-tree">${depts().map(dept).join('')}</div>
    <section class="a-box"><header><h3>Brands</h3><button class="a-link" data-act="new-brand">+ Add brand</button></header>
      <ul class="a-brands">${S.brands.map(b => `<li><span class="a-bdot" style="background:${esc(b.color || '#d94f1e')}"></span><span><b>${esc(b.name)}</b><small>${S.products.filter(p => p.brand_id === b.id).length} products</small></span>
        <label class="a-check sm"><input type="checkbox" data-act="brand-active" data-id="${b.id}" ${b.active ? 'checked' : ''} /><span>On site</span></label></li>`).join('')}</ul>
      <form id="brandForm" class="a-inline" hidden><input name="name" placeholder="Brand name, e.g. Schneider Electric" required /><input name="color" type="color" value="#d94f1e" title="Brand colour" /><button class="a-btn" type="submit">Add brand</button></form>
    </section>`;
}
function catPanel(id) {
  const isNew = id.startsWith('new:');
  const c = isNew ? { id: '', parent: id.slice(4) || null, name_en: '', name_fr: '', name_ar: '', sort: 100, coming_soon: false } : S.categories.find(x => x.id === id);
  if (!c) return '';
  const parent = isNew ? c.parent : parentOf(c);
  const subs = !parent && !isNew ? subsOf(c.id) : [];
  const used = isNew ? 0 : S.products.filter(p => p.category_id === c.id).length;
  const parentName = parent ? (depts().find(d => d[0] === parent)?.[1] || parent) : '';
  return `
    <div class="a-pan-head"><div><small>${isNew ? (parent ? `New sub-category of ${esc(parentName)}` : 'New department') : parent ? `Sub-category of ${esc(parentName)}` : 'Department'}</small><h3>${isNew ? 'Add a category' : esc(c.name_en)}</h3></div><button class="a-x" data-act="close" aria-label="Close">✕</button></div>
    <div class="a-pan-body"><form id="catForm" data-id="${esc(c.id)}">
      <section><h4>Names</h4>
        <label>English *<input name="name_en" required value="${esc(c.name_en)}" placeholder="${parent ? 'e.g. Cables and wires' : 'e.g. Garden and outdoor'}" /></label>
        <label>Français *<input name="name_fr" required value="${esc(c.name_fr)}" placeholder="${parent ? 'ex. Câbles et fils' : 'ex. Jardin et extérieur'}" /></label>
        <label>العربية *<input name="name_ar" dir="rtl" required value="${esc(c.name_ar)}" placeholder="${parent ? 'مثلاً: شريط وكابلات' : 'مثلاً: الحديقة'}" /></label></section>
      <section><h4>Where it goes</h4>
        <label>Department<select name="parent" ${subs.length ? 'disabled' : ''}>
          <option value="">None: this is a department (menu entry)</option>
          ${depts().filter(d => d[0] !== c.id && !d[2]?.virtual).map(([d, n]) => `<option value="${d}" ${parent === d ? 'selected' : ''}>Inside ${esc(n)}</option>`).join('')}</select></label>
        ${subs.length ? `<p class="a-note">This department has ${subs.length} sub-categories, so it stays a department.</p>` : ''}
        <label>Order in the menu (smaller numbers first)<input name="sort" type="number" value="${c.sort ?? 0}" /></label>
        <label class="a-check"><input name="coming_soon" type="checkbox" ${c.coming_soon ? 'checked' : ''} /><span><b>Coming soon</b><small>Hidden from the menu until you untick it.</small></span></label>
        ${isNew ? '' : `<p class="a-note">${used} products in this category.</p>`}</section>
      <div class="a-sticky"><button class="a-btn big" type="submit">${isNew ? 'Add category' : 'Save category'}</button>
        ${!isNew && !used && !subs.length ? `<button type="button" class="a-link danger" data-act="delete-cat" data-id="${esc(c.id)}">Delete this category</button>` : ''}</div>
    </form></div>`;
}
async function saveCat(form) {
  const f = new FormData(form), id = form.dataset.id;
  const row = { name_en: String(f.get('name_en')).trim(), name_fr: String(f.get('name_fr')).trim(), name_ar: String(f.get('name_ar')).trim(), sort: Number(f.get('sort') || 0), coming_soon: f.get('coming_soon') === 'on' };
  if (!row.name_en || !row.name_fr || !row.name_ar) return toast('Fill in the name in all three languages.', 'bad');
  const sel = form.querySelector('[name=parent]');
  if (!sel.disabled) row.parent = sel.value || null;
  let newId = '';
  if (!id) { newId = slug(row.name_en); if (S.categories.some(c => c.id === newId)) newId = `${slug(row.parent || 'cat')}-${newId}`; }
  const res = id ? await db.from('categories').update(row).eq('id', id) : await db.from('categories').insert({ id: newId, ...row });
  if (res.error) return toast('Not saved: ' + (res.error.code === '23505' ? 'this category already exists.' : res.error.message.includes('PARENT_MUST') ? 'a sub-category can only go inside a department.' : res.error.message), 'bad');
  await loadCats(); S.catEdit = null; render(); toast(id ? 'Category saved. The website menu updates on the next page load.' : 'Category added. It shows on the website menu on the next page load.', 'good');
}
async function deleteCat(id) {
  const c = S.categories.find(x => x.id === id);
  if (!c || !confirm(`Delete the category “${c.name_en}”? This cannot be undone.`)) return;
  const { error } = await db.from('categories').delete().eq('id', id);
  if (error) return toast('Not deleted: ' + (error.code === '23503' ? 'products still use it.' : error.message), 'bad');
  await loadCats(); S.catEdit = null; render(); toast('Category deleted');
}

// ---------- new order typed in by staff (WhatsApp chat, phone, in the shop) ----------
function newOrderPanel() {
  const N = S.newOrder, q = N.q.trim().toLowerCase();
  const pick = q.length > 1 ? S.products.filter(p => `${p.name} ${p.name_fr || ''} ${p.name_ar || ''} ${p.code || ''}`.toLowerCase().includes(q)).slice(0, 8) : [];
  const line = (l, i) => { const p = S.products.find(x => x.id === l.id); return `<li><span class="a-nl-name"><b>${esc(p?.name || l.id)}</b><small>${esc(p?.code || '')}</small></span>
    <input type="number" min="1" max="999" value="${l.qty}" data-nl="${i}" data-k="qty" aria-label="Quantity" />
    <input type="number" min="0" step="0.01" value="${l.price}" data-nl="${i}" data-k="price" aria-label="Price each (USD)" />
    <button type="button" class="a-x sm" data-act="nl-remove" data-i="${i}" aria-label="Remove">✕</button></li>`; };
  const sub = N.lines.reduce((s, l) => s + Number(l.price || 0) * Number(l.qty || 0), 0);
  const fee = N.ship === 'pickup' ? 0 : Number(N.fee ?? DELIVERY_FEE);
  return `
    <div class="a-pan-head"><div><small>Order from a WhatsApp chat, a call or the shop</small><h3>New order</h3></div><button class="a-x" data-act="close" aria-label="Close">✕</button></div>
    <div class="a-pan-body"><form id="newOrderForm" novalidate>
      <section><h4>Where it came from</h4>
        <div class="a-seg">${SOURCES.slice(1).map(([k, l]) => `<label><input type="radio" name="source" value="${k}" ${N.source === k ? 'checked' : ''} /><span>${l}</span></label>`).join('')}</div></section>
      <section><h4>Customer</h4>
        <div class="a-two"><label>Name *<input name="name" value="${esc(N.name || '')}" autocomplete="off" /></label>
          <label>Phone *<input name="phone" type="tel" dir="ltr" value="${esc(N.phone || '')}" placeholder="+961 70 123 456" /></label></div>
        <div class="a-seg">${[['delivery', `Delivery (${money(DELIVERY_FEE)})`], ['pickup', 'Pickup at the shop']].map(([k, l]) => `<label><input type="radio" name="ship" value="${k}" ${N.ship === k ? 'checked' : ''} /><span>${l}</span></label>`).join('')}</div>
        ${N.ship === 'pickup' ? '' : `<label>Delivery address *<textarea name="address" rows="2">${esc(N.address || '')}</textarea></label>`}</section>
      <section><h4>Products</h4>
        <label class="a-nl-search">Add a product<input id="nlq" type="search" value="${esc(N.q)}" placeholder="Type a name or model code" autocomplete="off" /></label>
        ${pick.length ? `<ul class="a-nl-pick">${pick.map(p => `<li><button type="button" data-act="nl-add" data-id="${esc(p.id)}">${p.image_url ? `<img src="${esc(pic(p.image_url))}" alt="" />` : '<i></i>'}<span><b>${esc(p.name)}</b><small>${esc(p.code || '')} · ${money(p.price_usd)}</small></span><em>+</em></button></li>`).join('')}</ul>` : q.length > 1 ? '<p class="a-note">No product matches.</p>' : ''}
        ${N.lines.length ? `<div class="a-nl-head"><span>Product</span><span>Qty</span><span>Price each</span><span></span></div><ul class="a-nl">${N.lines.map(line).join('')}</ul>` : '<p class="a-note">No products yet. Search above and tap a product to add it.</p>'}</section>
      <section><h4>Payment and status</h4>
        <div class="a-two"><label>Payment<select name="payment"><option value="whatsapp" ${N.payment !== 'whish' ? 'selected' : ''}>Cash (on delivery or at the shop)</option><option value="whish" ${N.payment === 'whish' ? 'selected' : ''}>Whish</option></select></label>
          <label>Paid?<select name="payment_status">${PAY.slice(0, 3).map(([k, l]) => `<option value="${k}" ${N.payment_status === k ? 'selected' : ''}>${l}</option>`).join('')}</select></label></div>
        <div class="a-two"><label>Status<select name="status">${STATUS.slice(0, 5).map(([k, l]) => `<option value="${k}" ${(N.status || 'confirmed') === k ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
          ${N.ship === 'pickup' ? '' : `<label>Delivery fee (USD)<input name="fee" type="number" min="0" step="0.5" value="${fee}" /></label>`}</div>
        <label>Notes<textarea name="notes" rows="2">${esc(N.notes || '')}</textarea></label>
        <table class="a-items"><tr class="sub"><td></td><td>Products</td><td>${money(sub)}</td></tr><tr class="sub"><td></td><td>Delivery</td><td>${money(fee)}</td></tr><tr class="tot"><td></td><td>Total</td><td>${money(sub + fee)}</td></tr></table></section>
      <div class="a-sticky"><button class="a-btn big" type="submit">Save order</button></div>
    </form></div>`;
}
// Keep what staff typed when the form redraws.
function readNewOrder() {
  const f = $('#newOrderForm'); if (!f) return;
  const d = new FormData(f);
  for (const k of ['source', 'name', 'phone', 'ship', 'address', 'payment', 'payment_status', 'status', 'notes']) if (d.has(k)) S.newOrder[k] = String(d.get(k));
  if (d.has('fee')) S.newOrder.fee = d.get('fee');
}
async function saveNewOrder(form) {
  readNewOrder();
  const N = S.newOrder, btn = form.querySelector('button[type=submit]');
  if (!N.name || N.name.trim().length < 2) return toast('Enter the customer’s name.', 'bad');
  if (!/^\+?[0-9 -]{7,20}$/.test((N.phone || '').trim())) return toast('Enter a valid phone number.', 'bad');
  if (N.ship !== 'pickup' && (N.address || '').trim().length < 5) return toast('Enter the delivery address.', 'bad');
  if (!N.lines.length) return toast('Add at least one product.', 'bad');
  btn.disabled = true; btn.textContent = 'Saving…';
  const { data, error } = await db.rpc('staff_create_order', { p: {
    name: N.name.trim(), phone: N.phone.trim(), fulfilment: N.ship, address: N.ship === 'pickup' ? null : N.address.trim(),
    payment: N.payment, payment_status: N.payment_status, status: N.status, notes: N.notes, source: N.source, lang: 'en',
    delivery_fee: N.ship === 'pickup' ? 0 : Number(N.fee ?? DELIVERY_FEE),
    items: N.lines.map(l => ({ id: l.id, qty: Number(l.qty) || 1, price: Number(l.price) })),
  } });
  if (error) { btn.disabled = false; btn.textContent = 'Save order'; return toast('Not saved: ' + (error.message.includes('staff_create_order') || error.code === 'PGRST202' ? 'run the database update 20261127000008_admin_structure.sql first.' : error.message), 'bad'); }
  S.newOrder = null; await loadOrders(); S.tab = 'orders'; S.open = data.id; render(); toast(`Order ${data.ref} saved`, 'good');
}

// ---------- messages ----------
function messagesView() {
  return S.messages.length ? `<ul class="a-msgs">${S.messages.map(m => `
    <li class="a-box ${m.handled ? 'done' : ''}">
      <div class="a-msg-top"><span class="a-av">${esc((m.name || '?')[0])}</span><span><b>${esc(m.name)}</b><small dir="ltr">${esc(m.phone)} · ${String(m.lang || 'en').toUpperCase()} · ${ago(m.created_at)}</small></span>${m.handled ? '<i class="a-pill s-completed">Handled</i>' : '<i class="a-pill s-new">New</i>'}</div>
      ${m.subject ? `<p class="a-msg-sub">${esc(m.subject)}</p>` : ''}
      <p class="a-msg-body">${esc(m.message)}</p>
      <div class="a-actions"><a class="a-btn wa" target="_blank" rel="noopener" href="https://wa.me/${intl(m.phone)}?text=${encodeURIComponent(`Hello ${m.name}, this is DAR Building Materials replying to your message.`)}">${ico('wa')} Reply on WhatsApp</a>
        <button class="a-btn ghost" data-act="handled" data-id="${m.id}" data-val="${!m.handled}">${m.handled ? 'Mark as new' : 'Mark as handled'}</button></div>
    </li>`).join('')}</ul>` : empty('idle', 'No messages yet', 'Messages from the website appear here.');
}

// ---------- settings ----------
function settingsView() {
  return `<form id="settingsForm" class="a-settings">
    ${SETTINGS.map(([g, fields]) => `<section class="a-box"><header><h3>${g}</h3></header>
      ${fields.map(([k, l, ph, dir]) => `<label>${l}<input name="${k}" value="${esc(S.settings[k] || '')}" placeholder="${esc(ph)}" dir="${dir}" /></label>`).join('')}</section>`).join('')}
    <section class="a-box"><header><h3>Delivery</h3></header><p class="a-note">Delivery is a flat <b>${money(DELIVERY_FEE)}</b> anywhere in Lebanon, 2 to 5 days. Pickup at the shop is free. The website adds it at checkout; to change the amount, ask your developer.</p></section>
    <div class="a-sticky"><button class="a-btn big" type="submit">Save settings</button></div></form>`;
}
async function saveSettings(form) {
  const f = new FormData(form);
  const keys = SETTINGS.flatMap(([, fs]) => fs.map(x => x[0]));
  const rows = keys.map(k => ({ key: k, value: String(f.get(k) || '').trim() }));
  const wa = rows.find(r => r.key === 'whatsapp');
  wa.value = wa.value.replace(/\D/g, '');
  if (wa.value && (wa.value.length < 10 || wa.value.length > 15)) return toast('WhatsApp number: use international digits, e.g. 96179004108.', 'bad');
  for (const r of rows.filter(r => ['instagram', 'facebook', 'tiktok', 'maps_url'].includes(r.key))) {
    if (r.value && !/^https:\/\//.test(r.value)) return toast(`The ${r.key.replace('_url', '')} link must start with https://`, 'bad');
  }
  const { error } = await db.from('site_settings').upsert(rows);
  if (error) return toast('Not saved: ' + error.message, 'bad');
  await loadSettings(); render(); toast('Settings saved. The website uses them on the next page load.', 'good');
}

// ---------- events ----------
const closeAll = () => { S.open = null; S.edit = null; S.catEdit = null; S.newOrder = null; };
document.addEventListener('click', async (e) => {
  const el = e.target.closest('[data-tab],[data-filter],[data-order],[data-act],[data-pdept],[data-elang]');
  if (!el || el.tagName === 'INPUT') return;
  const d = el.dataset;
  if (d.elang) {
    S.elang = d.elang;
    el.closest('form').querySelectorAll('[data-lpane]').forEach(x => { x.hidden = x.dataset.lpane !== d.elang; });
    el.parentElement.querySelectorAll('button').forEach(b => b.classList.toggle('on', b === el));
    return;
  }
  if (d.tab) { S.tab = d.tab; closeAll(); if (d.pdept) S.pdept = d.pdept; if ('pfilter' in d) S.pmiss = d.pfilter; scrollTo(0, 0); return render(); }
  if (d.pdept) { S.pdept = d.pdept; return render(); }
  if (d.filter) { S.filter = d.filter; return render(); }
  if (d.order) { closeAll(); S.open = d.order; if (S.tab === 'home') S.tab = 'orders'; return render(); }
  if (d.act === 'close') { closeAll(); return render(); }
  if (d.act === 'new-product') { closeAll(); S.edit = 'new'; S.elang = 'en'; return render(); }
  if (d.act === 'edit-product') { closeAll(); S.edit = d.id; S.elang = 'en'; return render(); }
  if (d.act === 'edit-cat') { closeAll(); S.catEdit = d.id; return render(); }
  if (d.act === 'new-cat') { closeAll(); S.catEdit = 'new:' + (d.parent || ''); return render(); }
  if (d.act === 'delete-cat') return deleteCat(d.id);
  if (d.act === 'new-order') { closeAll(); S.newOrder = { lines: [], q: '', source: 'whatsapp', ship: 'delivery', payment: 'whatsapp', payment_status: 'unpaid', status: 'confirmed', fee: DELIVERY_FEE }; return render(); }
  if (d.act === 'nl-add') {
    readNewOrder(); const p = S.products.find(x => x.id === d.id), have = S.newOrder.lines.find(l => l.id === d.id);
    if (have) have.qty = Number(have.qty) + 1; else S.newOrder.lines.push({ id: d.id, qty: 1, price: Number(p.price_usd) });
    S.newOrder.q = ''; render(); $('#nlq')?.focus(); return;
  }
  if (d.act === 'nl-remove') { readNewOrder(); S.newOrder.lines.splice(Number(d.i), 1); return render(); }
  if (d.act === 'new-brand') { const f = $('#brandForm'); f.hidden = !f.hidden; if (!f.hidden) f.querySelector('input').focus(); return; }
  if (d.act === 'logout') { await db.auth.signOut(); location.reload(); return; }
  if (d.act === 'handled') {
    const { error } = await db.from('contact_messages').update({ handled: d.val === 'true' }).eq('id', d.id);
    if (error) return toast('Not saved: ' + error.message, 'bad');
    await loadMessages(); render(); return;
  }
  if (d.act === 'delete') {
    const o = S.orders.find(x => x.id === d.id);
    if (!confirm(`Delete order ${o?.ref}? This cannot be undone.`)) return;
    const { error } = await db.from('orders').delete().eq('id', d.id);
    if (error) return toast('Not deleted: ' + error.message, 'bad');
    closeAll(); await loadOrders(); render(); toast('Order deleted');
  }
});
document.addEventListener('change', async (e) => {
  const t = e.target;
  if (t.id === 'pbrand') { S.pbrand = t.value; return render(); }
  if (t.id === 'pmiss') { S.pmiss = t.value; return render(); }
  if (t.dataset.act === 'brand-active') {
    const { error } = await db.from('brands').update({ active: t.checked }).eq('id', t.dataset.id);
    if (error) { t.checked = !t.checked; return toast('Not saved: ' + error.message, 'bad'); }
    await loadCats(); toast(t.checked ? 'Brand shown on the site' : 'Brand hidden', 'good');
  }
  if (t.closest?.('#newOrderForm')) {
    if (t.dataset.nl) { S.newOrder.lines[Number(t.dataset.nl)][t.dataset.k] = t.value; readNewOrder(); return render(); }
    if (['ship', 'fee'].includes(t.name)) { readNewOrder(); return render(); }
  }
  if (t.name === 'photo' && t.files?.[0]) {
    const box = $('#photoBox'), src = URL.createObjectURL(t.files[0]);
    box.querySelector('img, span')?.remove(); box.insertAdjacentHTML('afterbegin', `<img src="${src}" alt="" />`);
  }
});
document.addEventListener('submit', async (e) => {
  e.preventDefault();
  const f = e.target;
  if (f.id === 'login') {
    const d = new FormData(f), btn = f.querySelector('button'); btn.disabled = true; btn.textContent = 'Signing in…';
    const { error } = await db.auth.signInWithPassword({ email: d.get('email'), password: d.get('password') });
    if (error) return loginView(error.message === 'Invalid login credentials' ? 'Wrong email or password.' : error.message);
    return start();
  }
  if (f.id === 'orderForm') return saveOrder(f);
  if (f.id === 'productForm') return saveProductFull(f);
  if (f.id === 'catForm') return saveCat(f);
  if (f.id === 'newOrderForm') return saveNewOrder(f);
  if (f.id === 'settingsForm') return saveSettings(f);
  if (f.id === 'brandForm') {
    const d = new FormData(f), name = String(d.get('name')).trim();
    if (name.length < 2) return toast('Enter the brand name.', 'bad');
    const { error } = await db.from('brands').insert({ id: slug(name), name, color: d.get('color'), sort: S.brands.length + 1, active: true });
    if (error) return toast('Not saved: ' + (error.code === '23505' ? 'this brand already exists.' : error.message), 'bad');
    await loadCats(); render(); toast('Brand added', 'good');
  }
});
document.addEventListener('input', (e) => {
  if (e.target.id === 'nlq') { readNewOrder(); S.newOrder.q = e.target.value; const pos = e.target.selectionStart; render(); const i = $('#nlq'); i.focus(); i.setSelectionRange(pos, pos); return; }
  for (const [id, key] of [['oq', 'q'], ['pq', 'pq']]) {
    if (e.target.id !== id) continue;
    S[key] = e.target.value; const pos = e.target.selectionStart; render(); const i = $('#' + id); i.focus(); i.setSelectionRange(pos, pos);
  }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && (S.open || S.edit || S.catEdit || S.newOrder)) { closeAll(); render(); } });

start();

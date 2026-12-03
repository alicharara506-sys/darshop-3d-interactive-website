// Where the admin panel keeps its data (2026-12-03).
//   * NEXT_PUBLIC_API_URL set  -> the Olon Cloudflare back office (cloudflare/: API Worker, D1, R2)
//   * otherwise                -> Supabase, as before (NEXT_PUBLIC_SUPABASE_URL / _ANON_KEY)
// Both sides answer in the same shape, { data, error } with error = { message, code }, so
// admin.js does not care which one is in use.
import { createClient } from '@supabase/supabase-js';

const API = (process.env.NEXT_PUBLIC_API_URL || '').replace(/\/$/, '');
const SB_URL = process.env.NEXT_PUBLIC_SUPABASE_URL, SB_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const backend = API ? cloudflare() : SB_URL && SB_KEY ? supabase() : null;

// ---------- Cloudflare ----------
function cloudflare() {
  const KEY = 'dar-staff-cf';
  let token = null;
  try { token = localStorage.getItem(KEY); } catch { /* private window */ }
  const save = t => { token = t; try { t ? localStorage.setItem(KEY, t) : localStorage.removeItem(KEY); } catch { /* ignore */ } };

  async function call(method, path, body, raw) {
    try {
      const headers = {};
      if (token) headers.Authorization = `Bearer ${token}`;
      if (body !== undefined && !raw) headers['Content-Type'] = 'application/json';
      if (raw) headers['Content-Type'] = body.type;
      const res = await fetch(API + path, { method, headers, body: body === undefined ? undefined : raw ? body : JSON.stringify(body) });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        if (res.status === 401 && path !== '/api/auth/login') save(null);
        return { data: null, error: { message: data?.error || `Error ${res.status}`, code: data?.code || String(res.status), status: res.status } };
      }
      return { data, error: null };
    } catch {
      return { data: null, error: { message: 'Cannot reach the shop server. Check the internet connection.', code: 'OFFLINE' } };
    }
  }
  const id = v => encodeURIComponent(v);

  return {
    kind: 'cloudflare',
    note: 'DAR staff only. Accounts are added by your developer (npm run add-staff).',
    auth: {
      async session() {
        if (!token) return { data: null, error: null };
        const r = await call('GET', '/api/auth/me');
        return r.error?.code === 'NO_SESSION' ? { data: null, error: null } : r;
      },
      async signIn(email, password) {
        const r = await call('POST', '/api/auth/login', { email, password });
        if (!r.error) save(r.data.token);
        return r;
      },
      async signOut() { await call('POST', '/api/auth/logout', {}); save(null); },
    },
    orders: {
      list: () => call('GET', '/api/admin/orders'),
      update: (oid, patch) => call('PATCH', `/api/admin/orders/${id(oid)}`, patch),
      remove: oid => call('DELETE', `/api/admin/orders/${id(oid)}`),
      create: p => call('POST', '/api/admin/orders', p),
    },
    messages: {
      list: () => call('GET', '/api/admin/messages'),
      setHandled: (mid, handled) => call('PATCH', `/api/admin/messages/${id(mid)}`, { handled }),
    },
    products: {
      list: () => call('GET', '/api/admin/products'),
      insert: row => call('POST', '/api/admin/products', row),
      update: (pid, row) => call('PATCH', `/api/admin/products/${id(pid)}`, row),
    },
    // Photos go to Cloudflare R2; the answer is the photo's public address.
    photos: { upload: (name, file) => call('POST', `/api/admin/photos?name=${id(name)}`, file, true) },
    categories: {
      list: () => call('GET', '/api/categories'),
      insert: row => call('POST', '/api/admin/categories', row),
      update: (cid, row) => call('PATCH', `/api/admin/categories/${id(cid)}`, row),
      remove: cid => call('DELETE', `/api/admin/categories/${id(cid)}`),
    },
    brands: {
      list: () => call('GET', '/api/admin/brands'),
      insert: row => call('POST', '/api/admin/brands', row),
      update: (bid, patch) => call('PATCH', `/api/admin/brands/${id(bid)}`, patch),
    },
    settings: {
      async list() { const r = await call('GET', '/api/settings'); return r.error ? r : { data: Object.entries(r.data).map(([key, value]) => ({ key, value })), error: null }; },
      save: rows => call('PUT', '/api/admin/settings', rows),
    },
    // No live push on Cloudflare's free plan: ask every 15 seconds whether something new arrived.
    live(onOrder, onMessage) {
      let last = null;
      const tick = async () => {
        if (document.hidden) return;
        const { data } = await call('GET', '/api/admin/pulse');
        if (!data) return;
        // something newer than what we saw last time (deleting an order does not count)
        if (last && (data.last_order || '') > (last.last_order || '')) onOrder();
        if (last && (data.last_message || '') > (last.last_message || '')) onMessage();
        last = data;
      };
      tick(); setInterval(tick, 15000);
      document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); });
    },
  };
}

// ---------- Supabase (the original setup) ----------
function supabase() {
  const db = createClient(SB_URL, SB_KEY, { auth: { persistSession: true, storageKey: 'dar-staff' } });
  const one = q => q.then(({ data, error }) => ({ data, error }));
  return {
    kind: 'supabase',
    note: 'DAR staff only. Accounts are created in Supabase (Authentication → Users).',
    auth: {
      async session() {
        const { data: { session } } = await db.auth.getSession();
        if (!session) return { data: null, error: null };
        const { data: staff } = await db.from('staff').select('name, role').eq('user_id', session.user.id).maybeSingle();
        if (!staff) { await db.auth.signOut(); return { data: null, error: { message: 'This account does not have admin access.', code: 'NOT_STAFF' } }; }
        return { data: { ...staff, email: session.user.email }, error: null };
      },
      async signIn(email, password) {
        const { error } = await db.auth.signInWithPassword({ email, password });
        return { data: null, error: error && { message: error.message === 'Invalid login credentials' ? 'Wrong email or password.' : error.message } };
      },
      signOut: () => db.auth.signOut(),
    },
    orders: {
      list: () => one(db.from('orders').select('*, order_items(*)').order('created_at', { ascending: false }).limit(500)),
      update: (id, patch) => one(db.from('orders').update(patch).eq('id', id)),
      remove: id => one(db.from('orders').delete().eq('id', id)),
      create: p => one(db.rpc('staff_create_order', { p })),
    },
    messages: {
      list: () => one(db.from('contact_messages').select('*').order('created_at', { ascending: false }).limit(300)),
      setHandled: (id, handled) => one(db.from('contact_messages').update({ handled }).eq('id', id)),
    },
    products: {
      list: () => one(db.from('products').select('*').order('popularity').order('name')),
      insert: row => one(db.from('products').insert(row)),
      update: (id, row) => one(db.from('products').update(row).eq('id', id)),
    },
    photos: {
      async upload(name, file) {
        const ext = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z]/g, '');
        const path = `${name}-${Date.now()}.${ext}`;
        const up = await db.storage.from('products').upload(path, file, { contentType: file.type, upsert: false });
        if (up.error) return { data: null, error: up.error };
        return { data: { url: db.storage.from('products').getPublicUrl(path).data.publicUrl }, error: null };
      },
    },
    categories: {
      list: () => one(db.from('categories').select('*').order('sort')),
      insert: row => one(db.from('categories').insert(row)),
      update: (id, row) => one(db.from('categories').update(row).eq('id', id)),
      remove: id => one(db.from('categories').delete().eq('id', id)),
    },
    brands: {
      list: () => one(db.from('brands').select('*').order('sort')),
      insert: row => one(db.from('brands').insert(row)),
      update: (id, patch) => one(db.from('brands').update(patch).eq('id', id)),
    },
    settings: {
      list: () => one(db.from('site_settings').select('key, value')),
      save: rows => one(db.from('site_settings').upsert(rows)),
    },
    live(onOrder, onMessage) {
      db.channel('staff-live')
        .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'orders' }, onOrder)
        .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'contact_messages' }, onMessage)
        .subscribe();
    },
  };
}

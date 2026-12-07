// Where the admin panel keeps its data: the Cloudflare back office (cloudflare/: API Worker,
// D1 database, R2 photos). Cloudflare is the only backend since 2026-12-05 (Supabase removed).
// Every call answers { data, error } with error = { message, code }.
// Without NEXT_PUBLIC_API_URL the panel shows its sign-in page and cannot sign in.
const API = (process.env.NEXT_PUBLIC_API_URL || '').replace(/\/$/, '');

export const backend = API ? cloudflare() : null;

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

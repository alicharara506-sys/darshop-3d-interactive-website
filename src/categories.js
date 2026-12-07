// DAR shop categories, shared by the shop, the header menu, the footer and search.
// Departments (MAIN) and their sub-categories (SUBS). Tools starts with TOTAL's 11 categories.
// Products carry a leaf category (p.cat): a sub-category, or a department that has none.
// Since 2026-11-27 the admin panel can add departments and sub-categories under ANY department;
// syncCategories() reads them from the shop database (Cloudflare) and updates these lists in place, then fires
// 'dar-cats' so the menu and the shop redraw. Without the database the built-in lists below are used.
export const MAIN = ['tools', 'electrical', 'plumbing', 'building', 'appliances'];
export const TOOL_SUBS = ['power', 'accessories', 'hand', 'measure', 'garden', 'construction', 'welding', 'air', 'safety', 'generators', 'pumps'];
export const SUBS = { tools: [...TOOL_SUBS] };
export const ALL_CATS = [...MAIN, ...TOOL_SUBS];
const PARENT = Object.fromEntries(TOOL_SUBS.map(s => [s, 'tools']));

// The department a category belongs to.
export const groupOf = cat => PARENT[cat] || cat;
// The sub-categories of a department ([] when it has none).
export const subsOf = dept => SUBS[dept] || [];
// Does product p belong to category cat ('all', a department or a sub-category)?
export const inCat = (p, cat) => cat === 'all' || p.cat === cat || groupOf(p.cat) === cat;
// Departments DAR sells even when none of their products is online yet: never "coming soon".
export const ALWAYS_OPEN = MAIN;

const replace = (arr, items) => { arr.length = 0; arr.push(...items); };

// rows: categories from the database (id, parent, sort, coming_soon, name_en/fr/ar).
// shop: SHOP from shop-i18n.js (its cats get the admin's names); icons: CAT_ICONS (new ones get a generic icon).
export function applyCategories(rows, shop, icons) {
  if (!rows?.length || !rows.some(r => 'parent' in r)) return false; // database not updated yet: keep the built-in lists
  const depts = rows.filter(r => !r.parent && !r.coming_soon).sort((a, b) => a.sort - b.sort).map(r => r.id);
  if (!depts.includes('tools') && rows.some(r => r.parent === 'tools')) depts.unshift('tools');
  replace(MAIN, depts);
  for (const k of Object.keys(SUBS)) delete SUBS[k];
  for (const k of Object.keys(PARENT)) delete PARENT[k];
  for (const r of rows.filter(r => r.parent && (depts.includes(r.parent))).sort((a, b) => a.sort - b.sort)) {
    (SUBS[r.parent] ||= []).push(r.id); PARENT[r.id] = r.parent;
  }
  replace(TOOL_SUBS, SUBS.tools || []);
  replace(ALL_CATS, [...MAIN, ...Object.values(SUBS).flat()]);
  for (const r of rows) {
    for (const l of ['en', 'fr', 'ar']) if (shop?.[l]?.cats && r['name_' + l]) shop[l].cats[r.id] = r['name_' + l];
    if (icons && !icons[r.id]) icons[r.id] = icons.all;
  }
  return true;
}

// Loads the admin's categories once per page and applies them. Resolves true when they changed.
let syncing = null;
export function syncCategories() {
  syncing ??= (async () => {
    try {
      const [{ LIVE, loadCategories }, { SHOP }, { CAT_ICONS }] = await Promise.all([import('./api.js'), import('./shop-i18n.js'), import('./cat-icons.js')]);
      if (!LIVE) return false;
      const ok = applyCategories(await loadCategories(), SHOP, CAT_ICONS);
      if (ok && typeof dispatchEvent === 'function') dispatchEvent(new Event('dar-cats'));
      return ok;
    } catch (err) { console.warn('Using the built-in categories.', err); return false; }
  })();
  return syncing;
}

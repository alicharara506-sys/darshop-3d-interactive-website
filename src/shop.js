// DAR shop catalogue: /shop?brand=total|jadever|all&cat=..&lang=en|fr|ar
// Data: data/catalog-sakr.json (products) + data/photos.json (official brand photos).
import catalog from '../data/catalog-sakr.json';
import photos from '../data/photos.json';
import { SHOP } from './shop-i18n.js';
import { CAT_ICONS } from './cat-icons.js';
import { LIVE, loadProducts, placeOrder, loadSettings } from './api.js';
import { MAIN, ALL_CATS, groupOf, subsOf, inCat, syncCategories } from './categories.js';
import { mountHeader } from './site-nav.js';
import { mountFooter } from './site-footer.js';
import { announceCartAdd, showMascotSearch } from './components/mascot/feedback-events';
import { applySettings, ICONS, detailsHTML, doneHTML, orderMessage, validate, makeRef, waLink, deliveryFee } from './checkout.js';
import { BRANDS, brandName } from './brands.js';
import { productQuestion } from './wa-messages.js';
import './shop.css';

const q = new URLSearchParams(location.search);
// All brands DAR sells, with their logos: src/brands.js (2026-12-05).
// Categories: 5 main ones; Tools opens TOTAL's 11 categories as sub-categories (see categories.js).

const products = catalog.map((p, i) => ({ ...p, rank: i, img: photos[p.id] || null }));
const state = {
  lang: ['en', 'fr', 'ar'].includes(q.get('lang')) ? q.get('lang') : 'en',
  brand: Object.hasOwn(BRANDS, q.get('brand') || '') ? q.get('brand') : 'all',
  cat: ALL_CATS.includes(q.get('cat')) ? q.get('cat') : 'all',
  search: q.get('q') || '', sort: 'popular',
};
// TOTAL and Jadever are Tools brands: the brand switcher and filter exist only inside Tools.
// A link like /shop?brand=total (no category) opens Tools for that brand.
if (state.brand !== 'all' && state.cat === 'all') state.cat = 'tools';
const inTools = () => groupOf(state.cat) === 'tools';
const brandOn = () => (inTools() ? state.brand : 'all');
let cart = JSON.parse(localStorage.getItem('dar-order') || '{}'); // id -> qty

const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
const ACCENT = { all: '#d94f1e', total: '#0b7480', jadever: '#1f7a37' };
const $ = id => document.getElementById(id);
const t = () => SHOP[state.lang];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// Prices always use standard digits (as Lebanese shops do), in every language.
const money = n => n.toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
const priceHTML = p => `${p.refPriceMax ? `<small>${t().from}</small> ` : ''}<b>$${money(p.refPrice)}</b>`;
const pic = (p, cls = '') => p.img
  ? `<img class="${cls}" src="${p.img}" alt="${esc(p.name)}" loading="lazy" />`
  : `<div class="s-noimg ${p.brand} ${cls}"><span>${brandName(p.brand)}</span><small>${esc(p.code || '')}</small><em>${t().photoSoon}</em></div>`;

// Each product has its own page (2026-11-26).
const productUrl = id => `/product/${encodeURIComponent(id)}?lang=${state.lang}`;

function syncUrl() {
  const tt = t();
  document.title = `${brandOn() === 'all' ? (state.cat === 'all' ? tt.title : tt.cats[state.cat]) : brandName(brandOn())} · DAR Building Materials Shop`;
  const u = new URLSearchParams({ brand: brandOn(), lang: state.lang });
  if (state.cat !== 'all') u.set('cat', state.cat);
  if (state.search) u.set('q', state.search);
  history.replaceState(null, '', `?${u}${location.hash}`);
}

function visible() {
  const s = state.search.trim().toLowerCase();
  let list = products.filter(p => (brandOn() === 'all' || p.brand === brandOn())
    && inCat(p, state.cat)
    && (!s || `${p.name} ${p.code} ${brandName(p.brand)} ${t().cats[p.cat]}`.toLowerCase().includes(s)));
  // 'Most popular' keeps SAKR's popularity order but shows products with a photo first.
  const by = { popular: (a, b) => (!a.img - !b.img) || a.rank - b.rank, low: (a, b) => a.refPrice - b.refPrice, high: (a, b) => b.refPrice - a.refPrice, name: (a, b) => a.name.localeCompare(b.name) };
  return list.sort(by[state.sort]);
}

// ---------- hero: the brand's name rising in, the brand switcher and a live search ----------
function brandItems() { return products.filter(p => brandOn() === 'all' || p.brand === brandOn()); }
function renderHero() {
  const tt = t(), b = brandOn(), tools = inTools(), base = brandItems();
  // Inside Tools the hero shows the partner brands; elsewhere it is the DAR shop or the category.
  const word = tools ? (b === 'all' ? 'TOTAL · Jadever' : brandName(b)) : state.cat === 'all' ? 'DAR Shop' : tt.cats[state.cat];
  const nCats = MAIN.length;
  // One tab per brand that has tools in the shop (TOTAL and Jadever today; more appear as their products are added).
  const tabs = ['all', ...Object.keys(BRANDS).filter(k => products.some(p => p.brand === k && groupOf(p.cat) === 'tools'))];
  // plain: DAR Shop or a category name, written in charcoal (TOTAL and Jadever keep their colours in Tools)
  $('hero').className = `sh-hero ${b}${tools ? '' : ' plain'}`;
  $('heroText').innerHTML = `
    <a class="sh-back" href="/?lang=${state.lang}">${tt.back}</a>
    <p class="sh-kicker"><i></i>${tools ? (b === 'all' ? tt.cats.tools : tt.partner) : tt.title}</p>
    <span class="sh-lamp" aria-hidden="true"><i></i></span>
    <h1 aria-label="${word}" ${tools || state.cat === 'all' ? 'dir="ltr"' : ''} class="${tools ? '' : 'sh-h1-plain'}">${word.split(' ').map((w, i) => `<span class="ct-w" aria-hidden="true"><span class="hero-word" style="--i:${i + 2}"><span class="sh-word ${w === '·' ? 'dot' : ''}">${esc(w)}</span></span></span>`).join(' ')}</h1>
    <p class="sh-stats"><b data-count="${base.length}">0</b> ${tt.statProducts} <i></i> <b data-count="${nCats}">0</b> ${tt.statCats}</p>
    ${tools ? `<div class="sh-tabs" role="tablist" style="--n:${tabs.indexOf(b)}">
      <span class="sh-tab-pill" aria-hidden="true"></span>
      ${tabs.map(k => `<button role="tab" aria-selected="${b === k}" data-brand="${k}" class="${b === k ? 'on' : ''} ${k}">${k === 'all' ? tt.allBrands : brandName(k)}</button>`).join('')}
    </div>
    <div class="sh-loop" aria-label="${esc(tt.partner)}"><div class="sh-loop-track">${Array.from({ length: 8 }, (_, i) => { const k = i % 2 ? 'jadever' : 'total'; return `<button type="button" data-brand="${k}" ${i > 1 ? 'tabindex="-1" aria-hidden="true"' : ''}><b class="${k}" dir="ltr">${brandName(k)}</b><small>${esc(tt.partner)}</small></button><i aria-hidden="true"></i>`; }).join('')}</div></div>` : ''}
    <label class="sh-search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
      <input id="shopSearch" type="search" autocomplete="off" placeholder="${esc(tt.search)}" aria-label="${esc(tt.search)}" value="${esc(state.search)}" /></label>`;
  countUp();
}
function countUp() {
  document.querySelectorAll('[data-count]').forEach(el => {
    const end = +el.dataset.count, t0 = performance.now(), dur = REDUCED ? 0 : 1100;
    const tick = (now) => {
      const k = dur ? Math.min(1, (now - t0) / dur) : 1;
      el.textContent = Math.round(end * (1 - Math.pow(1 - k, 3)));
      if (k < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
}

// One sticky bar of categories (with live counts) and the sort, above the grid.
function renderSide() {
  const tt = t();
  // The brand filter only narrows Tools; the other main categories always count everything.
  const base = products, toolBase = brandItems();
  const counts = Object.fromEntries(ALL_CATS.map(c => [c, (groupOf(c) === 'tools' ? toolBase : base).filter(p => inCat(p, c)).length]));
  const chip = (key, icon, label, n, soon, sub) => `<button class="sh-chip ${sub ? 'sub' : ''} ${state.cat === key ? 'on' : ''} ${soon ? 'soon' : ''}" ${soon ? 'disabled' : `data-cat="${key}"`}>
      <i>${icon}</i><span>${label}</span><em>${soon ? tt.soonCat : n}</em></button>`;
  // A department opens its sub-categories right after it, while it or one of them is selected.
  const openDept = groupOf(state.cat);
  const mainChip = c => chip(c, CAT_ICONS[c], tt.cats[c], counts[c], false)
    + (c === openDept ? subsOf(c).map(s => chip(s, CAT_ICONS[s], tt.cats[s], counts[s], !counts[s], true)).join('') : '');
  $('catrow').setAttribute('aria-label', tt.categories);
  $('catrowControls').innerHTML = `<div class="sh-chips-wrap" id="chipsWrap">
    <button class="sh-arrow prev" data-chips="-1" aria-label="previous"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg></button>
    <div class="sh-chips" id="chips" role="toolbar" aria-label="${tt.categories}">
      ${chip('all', CAT_ICONS.all, tt.all, base.length, false)}
      ${MAIN.map(mainChip).join('')}
    </div>
    <button class="sh-arrow next" data-chips="1" aria-label="next"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg></button>
    </div>
    <div class="sh-sort" id="sortBox">
      <button class="sh-sort-btn" data-sort-toggle aria-haspopup="listbox" aria-expanded="false" aria-label="${esc(tt.sort)}">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4v16M3.5 16.5 7 20l3.5-3.5M17 20V4m-3.5 3.5L17 4l3.5 3.5"/></svg><span>${tt.sorts[state.sort]}</span><i aria-hidden="true"></i></button>
      <ul class="sh-sort-menu" role="listbox">${Object.entries(tt.sorts).map(([k, v], i) => `<li><button role="option" aria-selected="${state.sort === k}" data-sort="${k}" class="${state.sort === k ? 'on' : ''}" style="--i:${i}">${v}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg></button></li>`).join('')}</ul>
    </div>`;
  const chips = $('chips'), on = chips.querySelector('.sh-chip.on');
  if (on && state.cat !== 'all') chips.scrollLeft += on.getBoundingClientRect().left - chips.getBoundingClientRect().left - chips.clientWidth / 2 + on.offsetWidth / 2;
  chips.addEventListener('scroll', chipEdges, { passive: true });
  chipEdges();
  // The first time, the row slides a little and back, to show there is more to scroll.
  if (!nudged && chips.scrollWidth > chips.clientWidth + 8 && !REDUCED) {
    nudged = true;
    setTimeout(() => { const d = state.lang === 'ar' ? -1 : 1; chips.scrollBy({ left: 90 * d, behavior: 'smooth' }); setTimeout(() => chips.scrollBy({ left: -90 * d, behavior: 'smooth' }), 650); }, 1400);
  }
}

let nudged = false;
// Shows the arrows (and fades) only on the sides where there are more categories to scroll to.
function chipEdges() {
  const c = $('chips'), w = $('chipsWrap'); if (!c || !w) return;
  const max = c.scrollWidth - c.clientWidth, x = Math.abs(c.scrollLeft), rtl = state.lang === 'ar';
  const start = x > 4, end = x < max - 4;
  w.classList.toggle('can-prev', rtl ? end : start);
  w.classList.toggle('can-next', rtl ? start : end);
}
addEventListener('resize', chipEdges);
function cardActions(p) {
  const tt = t(), n = cart[p.id];
  return n
    ? `<div class="sh-step" role="group" aria-label="${tt.added}"><button data-dec="${p.id}" aria-label="-">−</button><b>${n}</b><button data-inc="${p.id}" aria-label="+">+</button></div>`
    : `<button class="sh-add" data-add="${p.id}" aria-label="${esc(tt.add)}" title="${esc(tt.add)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button>`;
}
function renderGrid() {
  const tt = t(), list = visible();
  const catName = state.cat === 'all' ? tt.all : tt.cats[state.cat];
  $('tools').innerHTML = `
    <div class="s-cat-title"><h3>${catName}</h3><p class="s-count">${tt.count(list.length)}</p>${state.search.trim() ? `<button class="s-q" data-clear aria-label="${tt.clear}">“${esc(state.search.trim())}” ✕</button>` : ''}</div>`;
  $('grid').innerHTML = list.length ? list.map((p, i) => `
    <li class="sh-card ${p.brand}" data-id="${p.id}" style="--k:${i % 4}">
      <a class="sh-pic" href="${productUrl(p.id)}" aria-label="${esc(p.name)}">${pic(p)}<span class="sh-glow"></span></a>
      <div class="sh-info">
        <p class="s-meta"><span class="s-chip ${p.brand}">${brandName(p.brand)}</span>${p.code ? `<span class="s-code">${esc(p.code)}</span>` : ''}</p>
        <h2><a href="${productUrl(p.id)}">${esc(p.name)}</a></h2>
        <div class="sh-buy"><p class="s-price">${priceHTML(p)}</p>${cardActions(p)}</div>
      </div>
    </li>`).join('')
    : state.search.trim() ? ''
      // A main category DAR stocks but has not put online yet (e.g. Home Appliances): send people to ask.
      : MAIN.includes(state.cat) && brandOn() === 'all'
        ? `<li class="s-empty s-instore"><p><b>${tt.cats[state.cat]}</b>${tt.inStore}</p><a class="s-ask" href="/contact?lang=${state.lang}">${tt.askMrDar} →</a></li>`
        : `<li class="s-empty"><p>${tt.none}</p><button data-clear>${tt.clear}</button></li>`;
  showMascotSearch($('shopMascotSearch'), state.lang, 'shop', !list.length && Boolean(state.search.trim()));
  revealCards();
}
// Cards rise in as they scroll into view.
const cardSeen = 'IntersectionObserver' in window ? new IntersectionObserver((es) => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); cardSeen.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' }) : null;
function revealCards() { document.querySelectorAll('.sh-card:not(.in)').forEach(el => (cardSeen ? cardSeen.observe(el) : el.classList.add('in'))); }
// The product photo flies from the card into the cart in the header.
function flyToCart(from) {
  const img = from?.querySelector('img'), target = document.querySelector('.h-cart');
  if (!img || !target || REDUCED) return;
  const a = img.getBoundingClientRect(), b = target.getBoundingClientRect();
  const ghost = img.cloneNode(); ghost.className = 'sh-fly';
  Object.assign(ghost.style, { left: `${a.left}px`, top: `${a.top}px`, width: `${a.width}px`, height: `${a.height}px` });
  document.body.appendChild(ghost);
  const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
  ghost.animate([
    { transform: 'translate(0,0) scale(1)', opacity: 1 },
    { transform: `translate(${dx * 0.5}px, ${dy - 80}px) scale(.55)`, opacity: 1, offset: 0.55 },
    { transform: `translate(${dx}px, ${dy}px) scale(.08)`, opacity: .4 },
  ], { duration: 750, easing: 'cubic-bezier(.5,0,.3,1)' }).finished.then(() => ghost.remove());
  setTimeout(() => target.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.25)' }, { transform: 'scale(1)' }], { duration: 400 }), 650);
}

function renderFoot() { mountFooter($('foot'), state.lang); }

// Order drawer: step 'cart' -> 'details' (checkout form) -> 'done'.
const co = { step: 'cart', form: { ship: 'delivery', pay: 'whatsapp' }, done: null };
function cartItems() { return Object.entries(cart).map(([id, n]) => ({ p: products.find(x => x.id === id), n })).filter(x => x.p); }
// Mr. DAR cheers once each time the order goes from empty to having something in it.
let cartWasEmpty = true;
function renderCart() {
  const tt = t(), items = cartItems();
  const cartPop = cartWasEmpty && items.length > 0;
  cartWasEmpty = !items.length;
  const total = items.reduce((s, x) => s + x.p.refPrice * x.n, 0);
  header.setCart(items.reduce((s, x) => s + x.n, 0));
  const title = co.step === 'details' ? tt.co.title : co.step === 'done' ? tt.co.doneTitle : tt.order;
  let body;
  if (co.step === 'done' && co.done) body = `<div class="s-dr-scroll">${doneHTML(tt, co.done, money)}</div>`;
  else if (!items.length) {
    co.step = 'cart';
    // Empty: Mr. DAR scratching his head beside an empty cart, and the categories to start from.
    const popular = ['tools', 'electrical', 'plumbing', 'building'];
    body = `<div class="sh-empty"><div class="sh-empty-mascot" aria-hidden="true"><img src="/mascot/empty-cart.webp?v=1" alt="" width="720" height="600" decoding="async"></div><p class="sh-empty-title">${tt.cartEmptyTitle}</p><p class="sh-empty-sub">${tt.orderEmpty}</p>
      <div class="sh-empty-cats">${popular.map(c => `<button data-cat="${c}" data-close-after>${CAT_ICONS[c]}<span>${tt.cats[c]}</span></button>`).join('')}</div></div>`;
  }
  else if (co.step === 'details') body = `<div class="s-dr-scroll">${detailsHTML(tt, co.form, total, money)}</div>`;
  else body = `<ul class="s-lines">${items.map(({ p, n }) => `
      <li><div class="s-line-pic">${pic(p, 'sm')}</div>
        <div class="s-line-info"><p>${esc(p.name)}</p><small>${brandName(p.brand)}${p.code ? ` · ${esc(p.code)}` : ''}</small>
          <div class="s-qty"><button data-dec="${p.id}" aria-label="-">−</button><span>${n}</span><button data-inc="${p.id}" aria-label="+">+</button>
          <button class="s-rm" data-rm="${p.id}">${tt.remove}</button></div></div>
        <b>$${money(p.refPrice * n)}</b></li>`).join('')}</ul>
      <div class="s-dr-foot"><div class="s-dr-mascot${cartPop ? ' pop' : ''}" aria-hidden="true"><img src="/mascot/full-cart.webp?v=1" alt="" width="720" height="600" decoding="async"><span>${tt.cartFullLine}</span></div><p class="s-total"><span>${tt.total}</span><b>$${money(total)}</b></p><p class="s-note">${tt.note}</p>
        <button class="co-submit" data-checkout>${tt.co.checkout}</button>
        <div class="co-ways"><span>${tt.co.ways}</span></div></div>`;
  $('drawer').innerHTML = `<div class="s-dr-head"><h3>${title}</h3><button data-close aria-label="${tt.close}">✕</button></div>${body}`;
}
function readForm() {
  const f = $('coForm'); if (!f) return;
  const d = new FormData(f);
  for (const k of ['name', 'phone', 'ship', 'address', 'pay', 'notes']) co.form[k] = (d.get(k) || '').toString();
}
let submitting = false;
async function submitOrder() {
  if (submitting) return;
  readForm();
  const tt = t(), errors = validate(tt, co.form);
  co.form.errors = errors;
  if (Object.keys(errors).length) { renderCart(); $('coForm').querySelector('.co-err')?.closest('label')?.querySelector('input,textarea')?.focus(); return; }
  let items = cartItems(), total = items.reduce((s, x) => s + x.p.refPrice * x.n, 0), ref = makeRef();
  if (LIVE) {
    // Save the order in the database (Cloudflare). The server sets the reference and the prices.
    const btn = $('coForm').querySelector('.co-submit');
    submitting = true; btn.disabled = true; btn.textContent = tt.co.sending;
    try {
      const saved = await placeOrder(co.form, cart, state.lang);
      ref = saved.ref; total = Number(saved.subtotal);
      items = saved.items.map(it => ({ p: { name: it.name, code: it.code, refPrice: Number(it.unit_price) }, n: it.qty }));
    } catch (err) {
      console.error('place_order failed', err);
      submitting = false; btn.disabled = false;
      co.form.errors = { server: String(err.message || '').includes('TOO_MANY') ? tt.co.errTooMany : tt.co.errServer };
      renderCart(); return;
    }
    submitting = false;
  }
  const link = waLink(orderMessage(tt, items, total, co.form, ref, money));
  co.done = { ref, total: total + deliveryFee(co.form), pay: co.form.pay, link };
  if (co.form.pay === 'whatsapp') window.open(link, '_blank', 'noopener');
  // PROTOTYPE: with a Whish merchant account, this is where the shop's server
  // would create the Whish payment and send the customer to Whish's page.
  cart = {}; localStorage.setItem('dar-order', '{}');
  co.step = 'done'; renderCart(); renderGrid();
}

function openProduct(id) {
  // Products open on their own page now; the old pop-up below is kept for reference but unused.
  if (products.some(x => x.id === id)) { location.assign(productUrl(id)); return; }
  const tt = t(), p = products.find(x => x.id === id);
  if (!p) return;
  $('modal').innerHTML = `
    <div class="s-mod-card ${p.brand}">
      <button class="s-x" data-close aria-label="${tt.close}">✕</button>
      <div class="s-mod-pic">${pic(p)}</div>
      <div class="s-mod-info">
        <p class="s-meta"><span class="s-chip ${p.brand}">${brandName(p.brand)}</span></p>
        <h2>${esc(p.name)}</h2>
        <dl><dt>${tt.model}</dt><dd>${esc(p.code || '—')}</dd><dt>${tt.category}</dt><dd>${tt.cats[p.cat]}</dd></dl>
        <p class="s-price big">${priceHTML(p)} <small>${tt.usd}</small></p>
        <button class="s-add big" data-add="${p.id}"><span class="sh-sheen"></span>${tt.add}</button>
        <a class="s-wa" target="_blank" rel="noopener" href="${waLink(productQuestion(state.lang, `${brandName(p.brand)} ${p.name}`, p.code))}">${ICONS.whatsapp}${tt.askWa}</a>
        <p class="s-note">${tt.note}</p>
      </div>
    </div>`;
  document.body.classList.add('mod-open');
}

// Category / brand change: cards slip out, the new ones rise in one after another.
let switching = null;
function changeGrid(update) {
  const old = [...$('grid').children];
  if (REDUCED || !old.length) { update(); return; }
  const outs = old.slice(0, 16).map((el, i) => el.animate(
    [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(10px) scale(.97)' }],
    { duration: 170, delay: i * 12, easing: 'ease-in', fill: 'forwards' }).finished);
  const token = switching = {};
  Promise.all(outs).catch(() => {}).then(() => {
    if (switching !== token) return;
    update();
    [...$('grid').children].slice(0, 16).forEach((el, i) => el.animate(
      [{ opacity: 0, transform: 'translateY(22px)' }, { opacity: 1, transform: 'none' }],
      { duration: 420, delay: i * 38, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' }));
    const h = document.querySelector('.s-cat-title h3');
    if (h) h.animate([{ opacity: 0, transform: 'translateX(-14px)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2,.7,.2,1)' });
  });
}
function selectCat(key) {
  if (key === state.cat) return;
  const wasTools = inTools();
  state.cat = key;
  if (wasTools !== inTools() || !inTools()) renderHero();
  renderSide(); syncUrl();
  changeGrid(renderGrid);
  const top = $('catrow').getBoundingClientRect().top;
  if (top < 0) scrollTo({ top: scrollY + top - 70, behavior: REDUCED ? 'auto' : 'smooth' });
}

// Removing a line: it slides out and fades, the lines below close the gap, then the order updates.
function removeLine(el, id) {
  const li = el.closest('.s-lines li');
  const done = () => { delete cart[id]; save(); renderGrid(); };
  if (!li || REDUCED) return done();
  li.style.pointerEvents = 'none';
  li.animate([{ transform: 'none', opacity: 1 }, { transform: `translateX(${state.lang === 'ar' ? -40 : 40}px) scale(.96)`, opacity: 0 }], { duration: 260, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' }).finished
    .then(() => li.animate([{ height: `${li.offsetHeight}px`, marginBottom: getComputedStyle(li).marginBottom, paddingTop: getComputedStyle(li).paddingTop, paddingBottom: getComputedStyle(li).paddingBottom }, { height: '0px', marginBottom: '0px', paddingTop: '0px', paddingBottom: '0px' }], { duration: 240, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' }).finished)
    .then(done, done);
}
function save() { localStorage.setItem('dar-order', JSON.stringify(cart)); renderCart(); }
function add(id) { cart[id] = (cart[id] || 0) + 1; save(); announceCartAdd(state.lang); renderGrid(); }
function closeAll() {
  document.body.classList.remove('mod-open', 'dr-open');
  if (co.step === 'done') { co.step = 'cart'; co.done = null; setTimeout(renderCart, 300); }
}

function renderAll() {
  const tt = t();
  document.documentElement.lang = state.lang;
  document.documentElement.dir = state.lang === 'ar' ? 'rtl' : 'ltr';
  header.setLang(state.lang);
  renderHero(); renderSide(); renderGrid(); renderFoot(); renderCart(); renderWaFab(); syncUrl();
}

// WhatsApp button: Mr. DAR peeks up from the bottom corner holding a green circle, and the
// WhatsApp icon sits in it (drawn in code so it stays sharp). It opens a chat with DAR.
function renderWaFab() {
  const tt = t();
  let a = document.getElementById('waFab');
  if (!a) {
    a = document.createElement('a');
    a.id = 'waFab'; a.className = 'wa-fab'; a.target = '_blank'; a.rel = 'noopener';
    a.innerHTML = `<img src="/mascot/whatsapp-fab.webp?v=3" alt="" width="440" height="420" decoding="async"><span class="wa-fab-icon">${ICONS.whatsapp}</span>`;
    document.body.appendChild(a);
  }
  a.href = waLink(tt.waHello);
  a.setAttribute('aria-label', tt.foot.chat);
  a.title = tt.foot.chat;
}

// ---------- events (one listener, delegated) ----------
document.addEventListener('click', (e) => {
  if (!e.target.closest('#sortBox')) $('sortBox')?.classList.remove('open');
  const el = e.target.closest('button, .s-dim');
  if (!el) return;
  const d = el.dataset;
  if (el.id === 'dim' || d.close !== undefined) return closeAll();
  if (d.sortToggle !== undefined) { const box = $('sortBox'), open = !box.classList.contains('open'); box.classList.toggle('open', open); el.setAttribute('aria-expanded', open); return; }
  if (d.sort) { state.sort = d.sort; renderSide(); renderGrid(); return; }
  if (d.chips) { $('chips').scrollBy({ left: +d.chips * 320 * (state.lang === 'ar' ? -1 : 1), behavior: 'smooth' }); return; }
  if (d.checkout !== undefined) { co.step = 'details'; co.form.errors = null; renderCart(); return; }
  if (d.back !== undefined) { readForm(); co.step = 'cart'; renderCart(); return; }
  if (d.brand) { if (d.brand === brandOn()) return; state.brand = d.brand; if (!inTools()) state.cat = 'tools'; changeGrid(() => {}); renderAll(); return; }
  if (d.cat) { if (d.closeAfter !== undefined) closeAll(); selectCat(d.cat); return; }
  if (d.clear !== undefined) { state.search = ''; state.cat = 'all'; const box = $('shopSearch'); if (box) box.value = ''; renderSide(); renderGrid(); syncUrl(); return; }
  if (d.open) return openProduct(d.open);
  if (d.add) { flyToCart(el.closest('.sh-card, .s-mod-card')); add(d.add); if (el.classList.contains('big')) { el.textContent = `✓ ${t().added}`; } return; }
  if (d.inc) { cart[d.inc]++; save(); renderGrid(); return; }
  if (d.dec) { if (cart[d.dec] > 1) { cart[d.dec]--; save(); renderGrid(); } else removeLine(el, d.dec); return; }
  if (d.rm) removeLine(el, d.rm);
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') { $('sortBox')?.classList.remove('open'); closeAll(); } });
document.addEventListener('change', e => {
  // checkout: switching delivery/pickup or payment updates the form (address field, button text)
  if (e.target.form && e.target.form.id === 'coForm' && (e.target.name === 'ship' || e.target.name === 'pay')) { readForm(); renderCart(); }
});
document.addEventListener('submit', e => { if (e.target.id === 'coForm') { e.preventDefault(); submitOrder(); } });
// The dots in the hero light up around the pointer.
document.addEventListener('pointermove', (e) => {
  const h = $('hero'); if (!h) return;
  const r = h.getBoundingClientRect();
  if (e.clientY > r.bottom) return;
  h.style.setProperty('--mx', `${e.clientX - r.left}px`); h.style.setProperty('--my', `${e.clientY - r.top}px`);
}, { passive: true });
// The search in the hero filters the grid as you type.
document.addEventListener('input', e => { if (e.target.id === 'shopSearch') { state.search = e.target.value; renderGrid(); syncUrl(); } });

const header = mountHeader($('head'), {
  lang: state.lang, current: 'shop',
  onLang(l) { state.lang = l; renderAll(); },
  onCart() { document.body.classList.add('dr-open'); },
  onProduct: openProduct,
  // Search from the header: show every match in the grid.
  onQuery(text) { state.search = text; state.cat = 'all'; const box = $('shopSearch'); if (box) box.value = text; renderSide(); renderGrid(); syncUrl(); $('tools').scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth' }); },
});
renderAll();
// Links from the header on other pages: open the cart or a product straight away.
if (q.has('cart')) document.body.classList.add('dr-open');
if (q.has('open')) openProduct(q.get('open'));
if (location.hash === '#items') requestAnimationFrame(() => $('catrow')?.scrollIntoView({ block: 'start' }));

// When the Cloudflare API is connected, the catalogue comes from the database (same shape as the local file).
if (LIVE) {
  // Categories added in the admin panel: a link to one of them (?cat=) works once they are loaded.
  syncCategories().then((ok) => { if (!ok) return; const c = q.get('cat'); if (c && ALL_CATS.includes(c)) state.cat = c; renderAll(); });
  loadSettings().then((s) => { applySettings(s); renderFoot(); renderCart(); }).catch(err => console.warn('Using default contact details.', err));
  loadProducts(state.lang).then((rows) => {
    if (!rows || !rows.length) return;
    // a product without a photo in the database keeps the official photo from the local file
    products.length = 0; products.push(...rows.map(r => ({ ...r, img: r.img || photos[r.id] || null })));
    renderAll();
  }).catch(err => console.warn('Using the local catalogue; database products could not be loaded.', err));
}

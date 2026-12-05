// The end of every page, as on Sater's site: a closing band open to the page, centred, on a
// soft orange glow, then the footer on a dark blueprint grid, laid out
// like Sater's: the brand and every way to reach DAR on one side, categories, brands
// and pages on the other, then the copyright line.
import { SHOP } from './shop-i18n.js';
import { NAV, PAGES } from './site-nav.js';
import { CONTACT, ICONS, waLink } from './checkout.js';
import './site-footer.css';

const COPY = {
  en: { kicker: 'Ready when you are', title: ['Build something', 'stronger.'], body: 'Order online with $5 delivery across Lebanon, message us on WhatsApp, or come and explore more at the shop in Beirut.', shop: 'Shop now', chat: 'Chat on WhatsApp', hoursLabel: 'Opening hours', brands: 'Brands', soon: 'Coming soon', categories: 'Categories', svc: ['From DAR to your door · $5 across Lebanon', 'Pick up at Sfeir Raya Center', 'Order on WhatsApp', 'Pay when it’s at your DAR'] },
  fr: { kicker: 'Quand vous voulez', title: ['Construisez', 'plus solide.'], body: 'Commandez en ligne avec livraison à 5 $ partout au Liban, écrivez-nous sur WhatsApp, ou venez découvrir plus en boutique à Beyrouth.', shop: 'Acheter maintenant', chat: 'Discuter sur WhatsApp', hoursLabel: 'Horaires', brands: 'Marques', soon: 'Bientôt', categories: 'Catégories', svc: ['De DAR à votre porte · 5 $ partout au Liban', 'Retrait au Sfeir Raya Center', 'Commande sur WhatsApp', 'Payez à la réception'] },
  ar: { kicker: 'نحن جاهزون', title: ['ابنِ شيئاً', 'أقوى.'], body: 'اطلب أونلاين مع توصيل بـ5$ لكل لبنان، راسلنا على واتساب، أو تعال اكتشف أكثر في متجرنا في بيروت.', shop: 'تسوّق الآن', chat: 'تحدّث على واتساب', hoursLabel: 'ساعات العمل', brands: 'العلامات', soon: 'قريباً', categories: 'الفئات', svc: ['من دار لدارك · توصيل بـ٥$ لكل لبنان', 'استلام من سنتر صفير رايا', 'اطلب على واتساب', 'ادفع لمّا توصل عدارك'] },
};
// Logo loop of what DAR offers and a badge that turns. (The giant interactive DAR was removed on 2026-11-24.)
const TRUCK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h11v10H3zM14 9h4l3 3.5V16h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/></svg>';
const svcStrip = c => {
  const icons = [TRUCK, ICONS.pin, ICONS.whatsapp, ICONS.card];
  const set = hide => c.svc.map((t, i) => `<span class="sf-svc-item" ${hide ? 'aria-hidden="true"' : ''}><i>${icons[i]}</i>${t}</span><b class="sf-svc-dot" aria-hidden="true"></b>`).join('');
  return `<div class="sf-svc"><div class="sf-svc-track">${set(false)}${set(true)}${set(true)}${set(true)}</div></div>`;
};
const BADGE = 'DAR SHOP • SFEIR RAYA • BEIRUT • ';
const badge = () => `<span class="sf-badge" aria-hidden="true" dir="ltr">
  <svg class="sf-badge-ring" viewBox="0 0 100 100"><defs><path id="sfBadgePath" d="M50 50m-38 0a38 38 0 1 1 76 0a38 38 0 1 1-76 0"/></defs>
    <text><textPath href="#sfBadgePath" textLength="236" lengthAdjust="spacing">${BADGE}</textPath></text></svg>
  <svg class="sf-badge-mark" viewBox="0 0 34 56"><circle cx="8" cy="10" r="6" fill="none" stroke="#d94f1e" stroke-width="3"/><rect x="22" y="0" width="4.5" height="56" fill="#d94f1e"/></svg>
</span>`;
import { MAIN as CATS } from './categories.js';
const MAP = 'https://maps.app.goo.gl/HFoTF3n461y4u8Kc9'; // DAR's pin on Google Maps (confirmed 2026-11-29)
const page = (k, lang) => `/${k}?lang=${lang}`;
const shop = (lang, q = '') => `/shop?brand=all&lang=${lang}${q}`;
const arrow = '<span class="sf-arw" aria-hidden="true">→</span>';
const row = (href, label, extra = '', attrs = '') => `<a class="sf-row" href="${href}" ${attrs}><span>${label}</span>${extra}${arrow}</a>`;
// A way to reach DAR: its icon on a small tile, a label above the detail.
const contact = (icon, label, value, href) => {
  const inner = `<i class="sf-ic">${icon}</i><span><small>${label}</small><b>${value}</b></span>`;
  return href ? `<a class="sf-contact" href="${href}" target="_blank" rel="noopener">${inner}</a>` : `<div class="sf-contact">${inner}</div>`;
};

export function siteFooterHTML(lang, { cta = true } = {}) {
  const c = COPY[lang], sh = SHOP[lang], f = sh.foot, n = NAV[lang];
  return `${cta ? `
  <section class="sf-cta">
    <span class="sf-beam" aria-hidden="true"></span>
    <div class="sf-cta-in">
      <p class="sf-kicker sf-rise" style="--i:0"><i></i>${c.kicker}</p>
      <h2 class="sf-rise" style="--i:1">${c.title[0]} <span class="sf-hl">${c.title[1]}</span></h2>
      <p class="sf-body sf-rise" style="--i:2">${c.body}</p>
      <div class="sf-ctas sf-rise" style="--i:3">
        <a class="sf-btn" href="${shop(lang)}"><span class="sf-sheen"></span>${c.shop} ${arrow}</a>
        <a class="sf-btn ghost" href="${waLink(sh.waHello)}" target="_blank" rel="noopener"><span class="sf-sheen"></span>${ICONS.whatsapp}${c.chat}</a>
      </div>
    </div>
  </section>` : ''}
  <div class="sf-main">${svcStrip(c)}<div class="sf-in">
    <div class="sf-grid">
      <div class="sf-brand">
        <div class="sf-brand-top"><a class="sf-logo" href="/?lang=${lang}" aria-label="DAR Building Materials Shop">
          <img class="sf-logo-img" src="/brand/dar-shop-logo-on-dark.webp?v=2" alt="" width="720" height="279" loading="lazy" decoding="async">
        </a>${badge()}</div>
        <p>${f.tagline}</p>
        <div class="sf-contacts">
          ${contact(ICONS.pin, f.visit, f.address, MAP)}
          ${contact(ICONS.clock, c.hoursLabel, CONTACT.hours?.[lang] || f.hours)}
          ${contact(ICONS.whatsapp, 'WhatsApp', CONTACT.whatsapp ? `<span dir="ltr">+${CONTACT.whatsapp.replace(/^961(\d{2})(\d{3})(\d{3})$/, '961 $1 $2 $3')}</span>` : f.chat, waLink(sh.waHello))}
          ${CONTACT.instagram ? contact(ICONS.instagram, 'Instagram', '@dar.shop.tools', CONTACT.instagram) : ''}
          ${CONTACT.facebook ? contact(ICONS.facebook, 'Facebook', 'DAR Building Materials', CONTACT.facebook) : ''}
          ${CONTACT.tiktok ? contact(ICONS.tiktok, 'TikTok', '@dar.shop3', CONTACT.tiktok) : ''}
        </div>
      </div>
      <div class="sf-cols">
        <nav class="sf-col"><h4>${c.categories}</h4>${CATS.map(k => row(shop(lang, `&cat=${k}`), sh.cats[k])).join('')}${row(shop(lang), sh.all)}</nav>
        <nav class="sf-col"><h4>${n.company}</h4>${PAGES.map(k => row(page(k, lang), n[k])).join('')}</nav>
      </div>
    </div>
    <div class="sf-bar">
      <p>© ${new Date().getFullYear()} DAR Building Materials Shop · ${f.rights}</p>
      <p class="sf-pay"><span>${ICONS.whatsapp}${f.payWa}</span><span>${ICONS.card}${f.payWhish}</span><span>${ICONS.pin}${f.payStore}</span></p>
    </div>
    <p class="sf-credit" dir="ltr">Powered by <b>Olon Agency</b></p>
  </div>
  </div>`;
}

// The band's words rise in once it scrolls into view. The footer below it stays still.
export function mountFooter(el, lang, opts) {
  el.classList.add('sf');
  el.innerHTML = siteFooterHTML(lang, opts);
  if (el.dataset.sfWired) return;
  el.dataset.sfWired = '1';
  new IntersectionObserver(([e]) => { if (e.isIntersecting) el.classList.add('in'); }, { threshold: 0.2 }).observe(el);
}

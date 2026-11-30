import type { Lang } from '@/seo'
import { jsonLd, storeSchema, SITE_URL, urlFor } from '@/seo'
import { PRODUCTS, BRAND_NAME } from '@/products-data'

import './home-seo.css'

// Under the Mr. DAR story (2026-11-26): real, visible text that tells Google and AI answer engines
// what DAR Building Materials is, links to every department, and answers the common questions.
const COPY = {
  en: {
    h: 'Building materials shop and online store in Beirut, Lebanon',
    p: ['DAR Building Materials sells tools, electrical supplies, plumbing, building materials and home appliances from its shop at Sfeir Raya Center, Beirut, and online with delivery across Lebanon.',
      'As an official partner of TOTAL and Jadever, every tool is genuine and comes with the manufacturer’s warranty. Order online on WhatsApp or pay with Whish, or come to the shop and explore more.'],
    deptH: 'Shop by department', depts: [['tools', 'Tools'], ['electrical', 'Electrical'], ['plumbing', 'Plumbing'], ['building', 'Building Materials'], ['appliances', 'Home Appliances']],
    brandsH: 'Popular TOTAL and Jadever tools', faqH: 'Good to know',
    faq: [
      ['Where can I buy building materials in Beirut?', 'At DAR Building Materials, Sfeir Raya Center, Beirut. You can also order online and get delivery anywhere in Lebanon.'],
      ['Where can I buy TOTAL tools in Lebanon?', 'DAR Building Materials is an official TOTAL partner. Browse TOTAL power tools and hand tools online and order with delivery across Lebanon, or buy at the shop in Beirut.'],
      ['Where can I buy Jadever tools in Lebanon?', 'DAR Building Materials is an official Jadever partner, with Jadever hand tools, tape measures and tool sets online and in store.'],
      ['Can I order tools online in Lebanon and get delivery?', 'Yes. Add products to your order on this website and send it on WhatsApp or pay online with Whish. We deliver across Lebanon in 2 to 5 days for a flat $5.'],
      ['What does DAR Building Materials sell?', 'Power tools, hand tools, measuring and garden tools, welding machines, safety products, electrical and plumbing supplies, building materials such as cement, and home appliances. Painting supplies are coming soon.'],
    ],
  },
  fr: {
    h: 'Boutique et magasin en ligne de matériaux à Beyrouth, Liban',
    p: ['DAR Building Materials vend outillage, électricité, plomberie, matériaux de construction et électroménager dans sa boutique du Sfeir Raya Center, à Beyrouth, et en ligne avec livraison partout au Liban.',
      'Partenaire officiel de TOTAL et Jadever : chaque outil est authentique et garanti par le fabricant. Commandez en ligne sur WhatsApp ou payez avec Whish, ou venez découvrir plus en boutique.'],
    deptH: 'Acheter par rayon', depts: [['tools', 'Outillage'], ['electrical', 'Électricité'], ['plumbing', 'Plomberie'], ['building', 'Matériaux'], ['appliances', 'Électroménager']],
    brandsH: 'Outils TOTAL et Jadever populaires', faqH: 'Bon à savoir',
    faq: [
      ['Où acheter des matériaux de construction à Beyrouth ?', 'Chez DAR Building Materials, Sfeir Raya Center, Beyrouth. Vous pouvez aussi commander en ligne et être livré partout au Liban.'],
      ['Où acheter des outils TOTAL au Liban ?', 'DAR Building Materials est partenaire officiel TOTAL : outillage électroportatif et à main en ligne, livré partout au Liban, ou en boutique à Beyrouth.'],
      ['Où acheter des outils Jadever au Liban ?', 'DAR Building Materials est partenaire officiel Jadever : outils à main, mètres et coffrets, en ligne et en boutique.'],
      ['Puis-je commander des outils en ligne au Liban ?', 'Oui. Ajoutez les produits à votre commande et envoyez-la sur WhatsApp ou payez avec Whish. Livraison partout au Liban en 2 à 5 jours, forfait de 5 $.'],
      ['Que vend DAR Building Materials ?', 'Outillage électroportatif et à main, mesure, jardin, soudure, sécurité, fournitures électriques et de plomberie, matériaux comme le ciment, et électroménager. La peinture arrive bientôt.'],
    ],
  },
  ar: {
    h: 'محل ومتجر أونلاين لمواد البناء ببيروت، لبنان',
    p: ['DAR Building Materials بيبيع العدّة، لوازم الكهربا، السمكرة، مواد البناء والأدوات المنزلية من محلّه بسنتر صفير رايا، بيروت، وأونلاين مع توصيل لكل لبنان.',
      'نحنا شريك رسمي لـTOTAL وJadever، يعني كل عدّة أصلية وعليها كفالة الشركة. اطلب أونلاين عالواتساب أو ادفع بـWhish، أو تعا اكتشف أكتر بالمحل.'],
    deptH: 'تسوّق حسب القسم', depts: [['tools', 'العدّة'], ['electrical', 'الكهربا'], ['plumbing', 'السمكرة'], ['building', 'مواد البناء'], ['appliances', 'الأدوات المنزلية']],
    brandsH: 'عدّة TOTAL وJadever المطلوبة', faqH: 'معلومات بتهمّك',
    faq: [
      ['وين فيني اشتري مواد بناء ببيروت؟', 'عند DAR Building Materials، سنتر صفير رايا، بيروت. وفيك تطلب أونلاين ويوصلك لأي مكان بلبنان.'],
      ['وين بلاقي عدّة TOTAL بلبنان؟', 'DAR Building Materials شريك رسمي لـTOTAL: عدّة كهربائية ويدوية أونلاين مع توصيل لكل لبنان، أو بالمحل ببيروت.'],
      ['وين بلاقي عدّة Jadever بلبنان؟', 'DAR Building Materials شريك رسمي لـJadever: عدّة يدوية، مترات وشنط عدّة، أونلاين وبالمحل.'],
      ['فيني اطلب عدّة أونلاين بلبنان؟', 'إيه. زيد المنتجات عطلبك وبعاته عالواتساب أو ادفع بـWhish. منوصّل لكل لبنان خلال 2 لـ5 أيام بـ5$ ثابتين.'],
      ['شو بيبيع DAR Building Materials؟', 'عدّة كهربائية ويدوية، قياس، حديقة، تلحيم، سلامة، لوازم كهربا وسمكرة، مواد بناء متل الترابة، وأدوات منزلية. والدهان جايي قريباً.'],
    ],
  },
}

export function HomeSeo({ lang }: { lang: Lang }) {
  const c = COPY[lang]
  const shop = (extra: Record<string, string> = {}) => `/shop?${new URLSearchParams({ brand: 'all', lang, ...extra })}`
  const popular = PRODUCTS.filter(p => p.img).slice(0, 8)
  const schema = [
    storeSchema(),
    { '@context': 'https://schema.org', '@type': 'WebSite', '@id': `${SITE_URL}/#website`, url: SITE_URL, name: 'DAR Building Materials', inLanguage: ['en', 'fr', 'ar'], publisher: { '@id': `${SITE_URL}/#store` },
      potentialAction: { '@type': 'SearchAction', target: { '@type': 'EntryPoint', urlTemplate: `${SITE_URL}/shop?brand=all&q={search_term_string}` }, 'query-input': 'required name=search_term_string' } },
    { '@context': 'https://schema.org', '@type': 'FAQPage', url: urlFor('/', lang), mainEntity: c.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
  ]
  return (
    <section className="hs" aria-labelledby="hs-h">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(schema)} />
      <div className="hs-in">
        <div className="hs-intro">
          <h2 id="hs-h">{c.h}</h2>
          {c.p.map((x, i) => <p key={i}>{x}</p>)}
        </div>
        <nav className="hs-depts" aria-label={c.deptH}>
          <h3>{c.deptH}</h3>
          <ul>{c.depts.map(([id, n]) => <li key={id}><a href={shop({ cat: id })}>{n} <span aria-hidden="true">→</span></a></li>)}</ul>
        </nav>
        <div className="hs-pop">
          <h3>{c.brandsH}</h3>
          <ul>{popular.map(p => <li key={p.id}><a href={`/product/${p.id}?lang=${lang}`}><img src={p.img!} alt="" width={120} height={120} loading="lazy" /><span><small>{BRAND_NAME[p.brand]}</small>{p.name}</span></a></li>)}</ul>
        </div>
        <div className="hs-faq">
          <h3>{c.faqH}</h3>
          {c.faq.map(([q, a], i) => <details key={i}><summary>{q}</summary><p>{a}</p></details>)}
        </div>
      </div>
    </section>
  )
}

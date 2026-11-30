// Shared SEO facts for DAR Building Materials (2026-11-26).
// SITE_URL comes from NEXT_PUBLIC_SITE_URL once the domain is known. Until it is set, every page
// says "noindex" so preview links are never indexed by Google.
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3232').replace(/\/$/, '')
export const INDEXABLE = Boolean(process.env.NEXT_PUBLIC_SITE_URL)
export const SITE_NAME = 'DAR Building Materials'
export const LANGS = ['en', 'fr', 'ar'] as const
export type Lang = (typeof LANGS)[number]
export const pickLang = (v: unknown): Lang => (v === 'fr' || v === 'ar' ? v : 'en')

// Product prices on the site are still placeholders (taken from another shop). While this is
// false, prices are left out of the structured data so Google never shows a wrong price.
export const PRICES_CONFIRMED = false

export const SHOP_FACTS = {
  name: 'DAR Building Materials',
  alternateName: ['DAR Building Materials Shop', 'DAR Shop', 'DAR Shop Lebanon'],
  street: 'Sfeir Raya Center',
  city: 'Beirut',
  country: 'LB',
  instagram: 'https://www.instagram.com/dar.shop.tools/',
  facebook: 'https://www.facebook.com/share/19w5hV3WDE/',
  phone: '+96179390105',
  email: 'info@edartrading.com',
  tiktok: 'https://www.tiktok.com/@dar.shop3',
  map: 'https://maps.app.goo.gl/HFoTF3n461y4u8Kc9',
  logo: '/brand/dar-shop-logo.png',
}

// The canonical address of a page, with the language as ?lang= (English has none).
export const urlFor = (path: string, lang: Lang = 'en') => `${SITE_URL}${path}${lang === 'en' ? '' : `${path.includes('?') ? '&' : '?'}lang=${lang}`}`
export const alternatesFor = (path: string) => ({
  canonical: urlFor(path),
  languages: { en: urlFor(path, 'en'), fr: urlFor(path, 'fr'), ar: urlFor(path, 'ar'), 'x-default': urlFor(path, 'en') },
})

// The store as a schema.org HardwareStore: used on the home, About and Contact pages.
export function storeSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'HardwareStore',
    '@id': `${SITE_URL}/#store`,
    name: SHOP_FACTS.name,
    alternateName: SHOP_FACTS.alternateName,
    url: SITE_URL,
    logo: `${SITE_URL}${SHOP_FACTS.logo}`,
    image: `${SITE_URL}/mascot/wave-hd.webp`,
    description: 'Building materials shop and online store in Beirut, Lebanon: power tools, hand tools, electrical, plumbing, building materials and home appliances. Official partner of TOTAL and Jadever tools. Order online with delivery across Lebanon or visit the shop at Sfeir Raya Center.',
    address: { '@type': 'PostalAddress', streetAddress: SHOP_FACTS.street, addressLocality: SHOP_FACTS.city, addressCountry: SHOP_FACTS.country },
    areaServed: { '@type': 'Country', name: 'Lebanon' },
    currenciesAccepted: 'USD',
    paymentAccepted: 'Cash, Whish',
    telephone: SHOP_FACTS.phone,
    sameAs: [SHOP_FACTS.instagram, SHOP_FACTS.facebook, SHOP_FACTS.tiktok],
    hasMap: SHOP_FACTS.map,
    openingHoursSpecification: [
      { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '08:00', closes: '17:00' },
      { '@type': 'OpeningHoursSpecification', dayOfWeek: 'Saturday', opens: '08:00', closes: '14:00' },
    ],
    email: SHOP_FACTS.email,
    contactPoint: [
      { '@type': 'ContactPoint', contactType: 'customer support', telephone: SHOP_FACTS.phone, url: `${SITE_URL}/support`, areaServed: 'LB', availableLanguage: ['English', 'French', 'Arabic'] },
      { '@type': 'ContactPoint', contactType: 'sales', telephone: SHOP_FACTS.phone, url: `${SITE_URL}/contact`, areaServed: 'LB', availableLanguage: ['English', 'French', 'Arabic'] },
    ],
    brand: [{ '@type': 'Brand', name: 'TOTAL' }, { '@type': 'Brand', name: 'Jadever' }],
    knowsAbout: ['power tools', 'hand tools', 'electrical supplies', 'plumbing supplies', 'building materials', 'cement', 'paint and painting tools', 'home appliances'],
  }
}

export const jsonLd = (data: unknown) => ({ __html: JSON.stringify(data).replace(/</g, '\\u003c') })

// Breadcrumbs as schema.org data: [[name, path], ...].
export const breadcrumbSchema = (items: [string, string][], lang: Lang) => ({
  '@context': 'https://schema.org', '@type': 'BreadcrumbList',
  itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: urlFor(path, lang) })),
})
export const faqSchema = (faq: [string, string][], url: string) => ({
  '@context': 'https://schema.org', '@type': 'FAQPage', url,
  mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
})

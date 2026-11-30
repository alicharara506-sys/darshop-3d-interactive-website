import type { MetadataRoute } from 'next'
import { PRODUCTS } from '@/products-data'
import { SITE_URL, urlFor, LANGS } from '@/seo'

// /sitemap.xml: every page and every product, with its French and Arabic versions.
export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date()
  const entry = (path: string, priority: number, changeFrequency: 'daily' | 'weekly' | 'monthly') => ({
    url: urlFor(path), lastModified: now, changeFrequency, priority,
    alternates: { languages: Object.fromEntries(LANGS.map(l => [l, urlFor(path, l)])) },
  })
  return [
    entry('/', 1, 'weekly'),
    { ...entry('/shop', 0.9, 'daily'), url: `${SITE_URL}/shop` },
    entry('/about', 0.7, 'monthly'),
    entry('/contact', 0.7, 'monthly'),
    entry('/faq', 0.6, 'monthly'),
    entry('/support', 0.5, 'monthly'),
    ...PRODUCTS.map(p => entry(`/product/${p.id}`, p.img ? 0.8 : 0.6, 'weekly')),
  ]
}

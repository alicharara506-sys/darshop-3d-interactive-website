// Product data for the server-rendered product pages (/product/[id]).
// Same source as the shop: data/catalog-sakr.json + data/photos.json. A product added later in
// the admin panel (Cloudflare database) and not in the local file is fetched from the shop API.
import catalog from '../data/catalog-sakr.json'
import photos from '../data/photos.json'

export type Product = {
  id: string; brand: 'total' | 'jadever' | string; name: string; code: string; cat: string
  refPrice: number; refPriceMax: number | null; img: string | null
  // Set from the admin panel (2026-11-26): French/Arabic names and a written description per language.
  names?: { fr?: string | null; ar?: string | null }
  desc?: { en?: string | null; fr?: string | null; ar?: string | null }
  stock?: string
}

const PHOTOS = photos as Record<string, string | null>
export const PRODUCTS: Product[] = (catalog as Array<Record<string, unknown>>).map(p => ({
  id: String(p.id), brand: String(p.brand), name: String(p.name), code: String(p.code || ''), cat: String(p.cat),
  refPrice: Number(p.refPrice), refPriceMax: p.refPriceMax == null ? null : Number(p.refPriceMax), img: PHOTOS[String(p.id)] || null,
}))

export const BRAND_NAME: Record<string, string> = { total: 'TOTAL', jadever: 'Jadever' }

// The admin panel edits products in the Cloudflare database, so a product page asks the shop API
// first (refreshed every minute) and falls back to the local file when the API is not reachable.
const API = (process.env.NEXT_PUBLIC_API_URL || '').replace(/\/$/, '')
type Row = Record<string, string | number | boolean | null>

async function fromApi(id: string): Promise<Product | null | undefined> {
  if (!API) return undefined
  try {
    const r = await fetch(`${API}/api/products`, { next: { revalidate: 60 } })
    if (!r.ok) return undefined
    const p = ((await r.json()) as Row[]).find(x => x.id === id)
    if (!p || p.active === false) return null // only active products are listed
    const local = PRODUCTS.find(x => x.id === id)
    const str = (v: Row[string]) => (v == null ? null : String(v))
    return {
      id: String(p.id), brand: String(p.brand_id), cat: String(p.category_id), code: str(p.code) || '', name: String(p.name),
      refPrice: Number(p.price_usd), refPriceMax: p.price_max_usd == null ? null : Number(p.price_max_usd),
      img: p.image_url ? String(p.image_url).replace(/^(\/products\/catalog\/[^/?]+)\.(png|jpe?g)$/i, '$1.webp') : local?.img ?? null,
      names: { fr: str(p.name_fr), ar: str(p.name_ar) }, desc: { en: str(p.description_en), fr: str(p.description_fr), ar: str(p.description_ar) },
      stock: str(p.stock_status) ?? undefined,
    }
  } catch { return undefined }
}

export async function getProduct(id: string) {
  const live = await fromApi(id)
  return live === undefined ? PRODUCTS.find(p => p.id === id) ?? null : live
}

// Categories from the admin panel (refreshed every minute); null when the API is not reachable.
export type Category = { id: string; parent: string | null; name_en: string; name_fr: string; name_ar: string }
export async function getCategories(): Promise<Category[] | null> {
  if (!API) return null
  try {
    const r = await fetch(`${API}/api/categories`, { next: { revalidate: 60 } })
    return r.ok ? await r.json() : null
  } catch { return null }
}

// The product's name in the page language (English when no translation was entered).
export const nameIn = (p: Product, lang: string) => (lang === 'fr' ? p.names?.fr : lang === 'ar' ? p.names?.ar : null)?.trim() || p.name
// The description DAR wrote in the admin panel, split into paragraphs; null means "use the template".
export const ownDescription = (p: Product, lang: string) => {
  const t = (p.desc?.[lang as 'en' | 'fr' | 'ar'] || '').trim()
  return t ? t.split(/\n\s*\n/).map(x => x.replace(/\s*\n\s*/g, ' ').trim()).filter(Boolean) : null
}

// Up to n products from the same category (then the same brand), photos first.
export function related(p: Product, n = 8) {
  const score = (x: Product) => (x.cat === p.cat ? 0 : x.brand === p.brand ? 1 : 2) * 2 + (x.img ? 0 : 1)
  return PRODUCTS.filter(x => x.id !== p.id && (x.cat === p.cat || x.brand === p.brand))
    .sort((a, b) => score(a) - score(b)).slice(0, n)
}

export const money = (n: number) => n.toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 })

import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { SiteChrome } from '@/components/pages/SiteChrome'
import { productQuestion } from '@/wa-messages.js'
import { ProductBuy } from '@/components/pages/ProductBuy'
import { PRODUCTS, BRAND_NAME, getProduct, getCategories, related, money, nameIn, ownDescription } from '@/products-data'
import { UI, describe, productFaq, catName, POSE_FOR } from '@/product-copy'
import { alternatesFor, urlFor, pickLang, jsonLd, SITE_URL, SITE_NAME, PRICES_CONFIRMED, INDEXABLE } from '@/seo'
import { groupOf } from '@/categories.js'

import '@/product.css'

// One page per product (2026-11-26, user: "when I click an item it should open on a second page
// with the description"). Server-rendered, so Google and AI answer engines read the full text.
type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ lang?: string }> }

export function generateStaticParams() {
  return PRODUCTS.map(p => ({ id: p.id }))
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const [{ id }, sp] = await Promise.all([params, searchParams])
  const lang = pickLang(sp.lang)
  const p0 = await getProduct(id)
  const p = p0 && { ...p0, name: nameIn(p0, lang) }
  if (!p) return {}
  const b = BRAND_NAME[p.brand] ?? p.brand
  const title = `${b} ${p.name}${p.code ? ` ${p.code}` : ''} | Buy in Lebanon | ${SITE_NAME}`
  const description = (ownDescription(p, lang) ?? describe(p, lang))[0].slice(0, 155)
  const path = `/product/${p.id}`
  return {
    title, description,
    alternates: { ...alternatesFor(path), canonical: urlFor(path, lang) },
    robots: { index: INDEXABLE, follow: true },
    openGraph: { type: 'website', title, description, url: urlFor(path, lang), siteName: SITE_NAME, images: p.img ? [{ url: p.img.startsWith('http') ? p.img : `${SITE_URL}${p.img}` }] : [] },
  }
}

export default async function ProductPage({ params, searchParams }: Props) {
  const [{ id }, sp] = await Promise.all([params, searchParams])
  const lang = pickLang(sp.lang)
  const p0 = await getProduct(decodeURIComponent(id))
  const p = p0 && { ...p0, name: nameIn(p0, lang) }
  if (!p) notFound()
  const t = UI[lang], b = BRAND_NAME[p.brand] ?? p.brand
  // Category names and the department come from the admin panel when available.
  const cats = await getCategories()
  const row = cats?.find(c => c.id === p.cat)
  const group = (row && 'parent' in row ? row.parent || p.cat : groupOf(p.cat)) as string
  const nameOf = (id: string) => (cats?.find(c => c.id === id) as Record<string, string> | undefined)?.[`name_${lang}`] || catName(id, lang)
  const cat = nameOf(p.cat), groupName = nameOf(group)
  const shop = (extra: Record<string, string> = {}) => `/shop?${new URLSearchParams({ brand: 'all', lang, ...extra })}`
  const desc = ownDescription(p, lang) ?? describe(p, lang), faq = productFaq(p, lang), more = related(p)
  const pose = POSE_FOR[group] ?? 'tools'
  const price = <><span className="pd-cur">$</span>{money(p.refPrice)}{p.refPriceMax ? <small> – ${money(p.refPriceMax)}</small> : null}</>
  const buyCopy = { add: t.add, added: t.added, viewOrder: t.viewOrder, askWa: t.askWa, qty: t.qty, mrBtn: t.mrBtn,
    // Every WhatsApp button on this page sends the same message: the product and its model number.
    waAsk: productQuestion(lang, `${b} ${p.name}`, p.code) }

  const url = urlFor(`/product/${p.id}`, lang)
  const schema = [
    {
      '@context': 'https://schema.org', '@type': 'Product', '@id': `${url}#product`,
      name: `${b} ${p.name}`, sku: p.code || p.id, mpn: p.code || undefined, brand: { '@type': 'Brand', name: b },
      category: `${groupName} > ${cat}`, description: desc.join(' '), image: p.img ? [p.img.startsWith('http') ? p.img : `${SITE_URL}${p.img}`] : undefined, url,
      // Prices are placeholders for now (see PRICES_CONFIRMED in seo.ts), so no offer is published yet.
      offers: PRICES_CONFIRMED ? {
        '@type': 'Offer', priceCurrency: 'USD', price: p.refPrice, availability: 'https://schema.org/InStock', url,
        seller: { '@id': `${SITE_URL}/#store` }, itemCondition: 'https://schema.org/NewCondition',
      } : undefined,
    },
    {
      '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: t.home, item: urlFor('/', lang) },
        { '@type': 'ListItem', position: 2, name: t.shop, item: `${SITE_URL}${shop()}` },
        { '@type': 'ListItem', position: 3, name: groupName, item: `${SITE_URL}${shop({ cat: group })}` },
        { '@type': 'ListItem', position: 4, name: p.name, item: url },
      ],
    },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
  ]

  return (
    <>
      <SiteChrome lang={lang} current="shop" waText={buyCopy.waAsk} />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(schema)} />
      <main className={`pd ${p.brand}`}>
        <nav className="pd-crumbs" aria-label="Breadcrumb">
          <a href={`/?lang=${lang}`}>{t.home}</a><i>/</i><a href={shop()}>{t.shop}</a><i>/</i>
          <a href={shop({ cat: group })}>{groupName}</a>{group !== p.cat && <><i>/</i><a href={shop({ cat: p.cat })}>{cat}</a></>}
        </nav>

        <section className="pd-top">
          <figure className="pd-pic">
            <span className="pd-glow" aria-hidden="true" />
            {p.img
              ? <img src={p.img} alt={`${b} ${p.name}${p.code ? ` ${p.code}` : ''}`} width={640} height={640} fetchPriority="high" />
              : <span className="pd-noimg"><b>{b}</b><small>{p.code}</small><em>{t.photoSoon}</em></span>}
            <span className={`pd-brand ${p.brand}`}>{b}</span>
          </figure>

          <div className="pd-info">
            <p className="pd-meta"><a className={`s-chip ${p.brand}`} href={shop({ cat: p.cat })}>{cat}</a>{p.code && <span className="pd-code">{t.model} <b>{p.code}</b></span>}</p>
            <h1>{p.name}</h1>
            <p className="pd-sub">{b} · {groupName} · DAR Building Materials, Beirut</p>
            <p className="pd-price">{p.refPriceMax ? <small className="pd-from">{t.from} </small> : null}{price} <small className="pd-usd">{t.usd}</small></p>
            <p className="pd-note">{t.priceNote}</p>
            <ProductBuy id={p.id} name={p.name} code={p.code} lang={lang} copy={buyCopy} />
            <ul className="pd-trust">
              {t.trust.map((x, i) => <li key={i}><i aria-hidden="true">{['✓', '🚚', '📍'][i]}</i>{x}</li>)}
            </ul>
          </div>
        </section>

        <section className="pd-body">
          <article className="pd-desc">
            <h2>{t.descH}</h2>
            {desc.map((d, i) => <p key={i}>{d}</p>)}
            <p className="pd-ask">{t.specsAsk}</p>
          </article>
          <aside className="pd-specs">
            <h2>{t.detailsH}</h2>
            <dl>
              <dt>{t.brand}</dt><dd>{b}</dd>
              <dt>{t.model}</dt><dd>{p.code || '—'}</dd>
              <dt>{t.category}</dt><dd>{cat}</dd>
              <dt>{t.availability}</dt><dd>{t.availabilityV}</dd>
              <dt>{t.warranty}</dt><dd>{t.warrantyV}</dd>
            </dl>
          </aside>
        </section>

        <section className="pd-mr">
          <img src={`/mascot/${pose}.webp?v=4`} alt="" width={640} height={960} loading="lazy" />
          <div>
            <h2>{t.mrH}</h2>
            <p>{t.mrBody}</p>
            <ProductBuy id={p.id} name={p.name} code={p.code} lang={lang} copy={buyCopy} variant="mr" />
          </div>
        </section>

        <section className="pd-faq">
          <h2>{t.faqH}</h2>
          {faq.map(([q, a], i) => <details key={i} open={i === 0}><summary>{q}</summary><p>{a}</p></details>)}
        </section>

        {more.length > 0 && (
          <section className="pd-more">
            <h2>{t.relatedH}</h2>
            <ul>
              {more.map(x => (
                <li key={x.id} className={x.brand}>
                  <a href={`/product/${x.id}?lang=${lang}`}>
                    <span className="pd-more-pic">{x.img ? <img src={x.img} alt="" loading="lazy" width={240} height={240} /> : <em>{BRAND_NAME[x.brand]}</em>}</span>
                    <small>{BRAND_NAME[x.brand]}</small>
                    <b>{x.name}</b>
                    <span className="pd-more-price">${money(x.refPrice)}</span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}

        <div className="pd-sticky">
          <p className="pd-price">{price}</p>
          <ProductBuy id={p.id} name={p.name} code={p.code} lang={lang} copy={buyCopy} variant="bar" />
        </div>
      </main>
      <footer className="s-foot" id="foot" />
    </>
  )
}

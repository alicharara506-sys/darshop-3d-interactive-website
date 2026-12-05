import type { Metadata } from 'next'
import { SiteChrome } from '@/components/pages/SiteChrome'
import { Reveal } from '@/components/pages/Reveal'
import { ABOUT } from '@/about-copy'
import { BRAND_LIST } from '@/brands.js'
import { alternatesFor, urlFor, pickLang, jsonLd, storeSchema, SITE_URL, INDEXABLE } from '@/seo'

import '@/about.css'

// About DAR Building Materials (2026-11-26 redesign). Server-rendered for Google and AI answers.
type Props = { searchParams: Promise<{ lang?: string }> }
const MAP = 'https://maps.app.goo.gl/HFoTF3n461y4u8Kc9' // DAR's pin on Google Maps (confirmed 2026-11-29)

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const lang = pickLang((await searchParams).lang), a = ABOUT[lang]
  return {
    title: a.metaTitle, description: a.metaDesc,
    alternates: { ...alternatesFor('/about'), canonical: urlFor('/about', lang) },
    robots: { index: INDEXABLE, follow: true },
    openGraph: { title: a.metaTitle, description: a.metaDesc, url: urlFor('/about', lang), images: [{ url: `${SITE_URL}/mascot/wave-hd.webp` }] },
  }
}

export default async function AboutPage({ searchParams }: Props) {
  const lang = pickLang((await searchParams).lang), a = ABOUT[lang]
  const shop = (extra: Record<string, string> = {}) => `/shop?${new URLSearchParams({ brand: 'all', lang, ...extra })}`
  const schema = [
    storeSchema(),
    { '@context': 'https://schema.org', '@type': 'AboutPage', url: urlFor('/about', lang), name: a.metaTitle, about: { '@id': `${SITE_URL}/#store` }, inLanguage: lang },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: a.faq.map(([q, ans]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: ans } })) },
  ]

  return (
    <>
      <SiteChrome lang={lang} current="about" />
      <Reveal />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(schema)} />
      <main className="ab2">
        {/* hero */}
        <section className="ab2-hero">
          <div className="ab2-hero-copy">
            <p className="ab2-kicker"><i />{a.kicker}</p>
            <h1>{a.title} <span className="ab2-hl">{a.titleHl}</span></h1>
            <p className="ab2-lead">{a.lead}</p>
            <div className="ab2-acts">
              <a className="ab2-btn" href={`${shop()}#items`}>{a.ctaShop} <span aria-hidden="true">→</span></a>
              <a className="ab2-ghost" href="#visit">{a.ctaVisit}</a>
            </div>
          </div>
          <div className="ab2-hero-art" aria-hidden="true">
            <span className="ab2-disc" />
            <span className="ab2-ring" />
            <img src="/mascot/wave-hd.webp?v=4" alt="" width={1024} height={1536} fetchPriority="high" />
            <p className="ab2-bubble">{a.bubble}</p>
          </div>
        </section>

        {/* numbers */}
        <ul className="ab2-stats" data-reveal>
          {a.stats.map(([n, l], i) => <li key={i} style={{ '--i': i } as React.CSSProperties}><b>{n}</b><span>{l}</span></li>)}
        </ul>

        {/* departments */}
        <section className="ab2-sec" aria-labelledby="sell">
          <header className="ab2-head" data-reveal><h2 id="sell">{a.sellH}</h2><p>{a.sellLead}</p></header>
          <ul className="ab2-depts">
            {a.depts.map((d, i) => (
              <li key={d.id} className={`ab2-dept ${d.id}${d.soon ? ' soon' : ''}`} data-reveal style={{ '--i': i } as React.CSSProperties}>
                <a href={d.soon ? `/contact?lang=${lang}` : shop({ cat: d.id })}>
                  <span className="ab2-dept-txt"><b>{d.name}</b><span>{d.body}</span><em>{d.soon ? a.soon : `${a.browse} →`}</em></span>
                  <img src={`/mascot/${d.pose}.webp?v=4`} alt="" width={640} height={960} loading="lazy" />
                </a>
              </li>
            ))}
          </ul>
        </section>

        {/* how to buy */}
        <section className="ab2-sec" aria-labelledby="how">
          <header className="ab2-head" data-reveal><h2 id="how">{a.howH}</h2></header>
          <ol className="ab2-how">
            {a.how.map(([h, b], i) => <li key={i} data-reveal style={{ '--i': i } as React.CSSProperties}><span className="ab2-n">{i + 1}</span><b>{h}</b><p>{b}</p></li>)}
          </ol>
        </section>

        {/* partners */}
        <section className="ab2-partners" data-reveal aria-labelledby="partners">
          <div>
            <h2 id="partners">{a.partnersH}</h2>
            <p>{a.partnersBody}</p>
          </div>
          <div className="ab2-logos" dir="ltr">
            <a className="ab2-logo total" href={shop({ cat: 'tools', brand: 'total' })}><b>TOTAL</b><small>{a.partnerTag}</small></a>
            <a className="ab2-logo jadever" href={shop({ cat: 'tools', brand: 'jadever' })}><b>Jadever</b><small>{a.partnerTag}</small></a>
          </div>
          {/* every brand DAR sells (src/brands.js); a brand without an official logo yet shows its name */}
          <div className="ab2-wall">
            <h3>{a.moreBrands}</h3>
            <ul dir="ltr">
              {BRAND_LIST.filter(b => !b.partner).map(b => (
                <li key={b.id} className={b.logo ? '' : 'name'}>
                  {b.logo ? <img src={b.logo} alt={b.name} loading="lazy" /> : <b>{b.name}</b>}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Mr. DAR */}
        <section className="ab2-mr" data-reveal aria-labelledby="mr">
          <img src="/mascot/thumbs-up-hd.webp?v=4" alt="Mr. DAR" width={1024} height={1536} loading="lazy" />
          <div>
            <h2 id="mr">{a.mrH}</h2>
            <p>{a.mrBody}</p>
            <ul>{a.mrPoints.map((x, i) => <li key={i}>{x}</li>)}</ul>
          </div>
        </section>

        {/* why */}
        <section className="ab2-sec" aria-labelledby="why">
          <header className="ab2-head" data-reveal><h2 id="why">{a.whyH}</h2></header>
          <ul className="ab2-why">
            {a.why.map(([h, b], i) => <li key={i} data-reveal style={{ '--i': i } as React.CSSProperties}><i aria-hidden="true">{['✓', '💬', '$', '🏪'][i]}</i><b>{h}</b><p>{b}</p></li>)}
          </ul>
        </section>

        {/* FAQ */}
        <section className="ab2-sec ab2-faq" aria-labelledby="faq">
          <header className="ab2-head" data-reveal><h2 id="faq">{a.faqH}</h2></header>
          <div data-reveal>{a.faq.map(([q, ans], i) => <details key={i} open={i === 0}><summary>{q}</summary><p>{ans}</p></details>)}</div>
        </section>

        {/* visit */}
        <section className="ab2-visit" id="visit" data-reveal aria-labelledby="visitH">
          <div>
            <h2 id="visitH">{a.visitH}</h2>
            <p>{a.visitBody}</p>
            <p className="ab2-addr"><b>{a.address}</b><span>{a.hours}</span></p>
            <div className="ab2-acts">
              <a className="ab2-btn" href={MAP} target="_blank" rel="noopener">{a.map} <span aria-hidden="true">↗</span></a>
              <a className="ab2-ghost light" href={`/contact?lang=${lang}`}>{a.ctaContact}</a>
            </div>
          </div>
          <img src="/mascot/point-hd.webp?v=4" alt="" width={1024} height={1536} loading="lazy" />
        </section>
      </main>
      <footer className="s-foot" id="foot" />
    </>
  )
}

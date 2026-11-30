import type { Metadata } from 'next'
import { SiteChrome } from '@/components/pages/SiteChrome'
import { Reveal } from '@/components/pages/Reveal'
import { WaLink } from '@/components/pages/WaLink'
import { SupportSearch } from '@/components/pages/SupportTools'
import { SUPPORT_COPY } from '@/support-copy'
import { alternatesFor, urlFor, pickLang, jsonLd, storeSchema, breadcrumbSchema, faqSchema, SITE_URL, INDEXABLE } from '@/seo'

import '@/about.css'
import '@/contact.css'
import '@/support.css'

// Support (2026-11-26 redesign). Server-rendered so every answer is readable by Google and AI
// answer engines; the search box is a small client piece on top. (Order tracking was removed on request.)
type Props = { searchParams: Promise<{ lang?: string }> }
const HELLO = { en: 'Hello DAR Building Materials, I need help with:', fr: 'Bonjour DAR Building Materials, j’ai besoin d’aide pour :', ar: 'مرحبا DAR Building Materials، بدّي مساعدة بـ:' }
const WA_ICON = <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2.2a9.7 9.7 0 0 0-8.4 14.6L2.3 21.8l5.1-1.3A9.7 9.7 0 1 0 12 2.2zm0 17.7a8 8 0 0 1-4.1-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8 8 0 1 1 12 19.9zm4.4-6c-.2-.1-1.4-.7-1.7-.8-.2-.1-.4-.1-.5.1l-.8.9c-.1.2-.3.2-.5.1a6.6 6.6 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.5-.4h-.5a.9.9 0 0 0-.7.3 2.8 2.8 0 0 0-.9 2.1 4.9 4.9 0 0 0 1 2.6 11.2 11.2 0 0 0 4.3 3.8c1.6.7 2.2.7 3 .6.5-.1 1.4-.6 1.6-1.2.2-.6.2-1 .1-1.2l-.5-.4z" /></svg>

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const lang = pickLang((await searchParams).lang), c = SUPPORT_COPY[lang]
  return {
    title: c.metaTitle, description: c.metaDesc,
    alternates: { ...alternatesFor('/support'), canonical: urlFor('/support', lang) },
    robots: { index: INDEXABLE, follow: true },
    openGraph: { title: c.metaTitle, description: c.metaDesc, url: urlFor('/support', lang), images: [{ url: `${SITE_URL}/mascot/head-scratch-hd.webp` }] },
  }
}

export default async function SupportPage({ searchParams }: Props) {
  const lang = pickLang((await searchParams).lang), c = SUPPORT_COPY[lang]
  const hello = HELLO[lang]
  const url = urlFor('/support', lang)
  const schema = [
    storeSchema(),
    { '@context': 'https://schema.org', '@type': 'WebPage', '@id': `${url}#page`, url, name: c.metaTitle, description: c.metaDesc, inLanguage: lang, about: { '@id': `${SITE_URL}/#store` }, primaryImageOfPage: `${SITE_URL}/mascot/head-scratch-hd.webp` },
    breadcrumbSchema([[c.home, '/'], [c.crumb, '/support']], lang),
    faqSchema(c.faq, url),
  ]
  const low = (...x: string[]) => x.join(' ').toLowerCase()

  return (
    <>
      <SiteChrome lang={lang} current="support" />
      <Reveal />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(schema)} />
      <main className="ab2 sp2">
        <nav className="sp2-crumbs" aria-label="Breadcrumb"><a href={`/?lang=${lang}`}>{c.home}</a><span aria-hidden="true">/</span><span aria-current="page">{c.crumb}</span></nav>

        {/* hero */}
        <section className="sp2-hero">
          <div className="sp2-copy">
            <p className="ab2-kicker"><i />{c.kicker}</p>
            <h1>{c.title} <span className="ab2-hl">{c.titleHl}</span></h1>
            <p className="ab2-lead">{c.lead}</p>
            <SupportSearch placeholder={c.searchPh} popular={c.popular} chips={c.chips} none={c.none} />
          </div>
          <div className="sp2-art" aria-hidden="true">
            <span className="ab2-disc" />
            <span className="ab2-ring" />
            <img src="/mascot/head-scratch-hd.webp?v=4" alt="" width={1024} height={1536} fetchPriority="high" />
            <p className="ab2-bubble">{c.bubble}</p>
          </div>
        </section>

        {/* quick actions */}
        <ul className="sp2-quick">
          <li data-reveal style={{ '--i': 0 } as React.CSSProperties}><WaLink text={hello} className="sp2-q wa"><i>{WA_ICON}</i><span><b>{c.quick.wa[0]}</b><small>{c.quick.wa[1]}</small></span><em aria-hidden="true">→</em></WaLink></li>
          <li data-reveal style={{ '--i': 1 } as React.CSSProperties}><a className="sp2-q" href="#delivery"><i>🚚</i><span><b>{c.quick.delivery[0]}</b><small>{c.quick.delivery[1]}</small></span><em aria-hidden="true">↓</em></a></li>
          <li data-reveal style={{ '--i': 2 } as React.CSSProperties}><a className="sp2-q" href={`/faq?lang=${lang}`}><i>❓</i><span><b>{c.quick.faq[0]}</b><small>{c.quick.faq[1]}</small></span><em aria-hidden="true">→</em></a></li>
        </ul>

        {/* help topics */}
        <section className="ab2-sec" id="topics" aria-labelledby="topicsH">
          <header className="ab2-head" data-reveal><h2 id="topicsH">{c.topicsH}</h2><p>{c.topicsLead}</p></header>
          <ul className="sp2-topics">
            {c.topics.map((x, i) => (
              <li key={x.id} id={x.id} className="sp2-topic" data-reveal data-sp-text={low(x.h, x.b, ...x.send)} style={{ '--i': i % 3 } as React.CSSProperties}>
                <span className="sp2-ic" aria-hidden="true">{x.icon}</span>
                <h3>{x.h}</h3>
                <p>{x.b}</p>
                <div className="sp2-send"><small>{c.sendH}</small><ul>{x.send.map(s => <li key={s}>{s}</li>)}</ul></div>
                <WaLink text={`${hello} ${x.h}`} className="sp2-ask">{WA_ICON}{c.askWa}</WaLink>
              </li>
            ))}
          </ul>
        </section>

        {/* how support works */}
        <section className="ab2-sec" aria-labelledby="howH">
          <header className="ab2-head" data-reveal><h2 id="howH">{c.howH}</h2></header>
          <ol className="ab2-how">
            {c.how.map(([h, b], i) => <li key={i} data-reveal style={{ '--i': i } as React.CSSProperties}><span className="ab2-n">{i + 1}</span><b>{h}</b><p>{b}</p></li>)}
          </ol>
        </section>

        {/* support questions: visible answers, also sent to Google as FAQPage data */}
        <section className="ab2-sec ab2-faq" id="questions" aria-labelledby="faqH">
          <header className="ab2-head" data-reveal><h2 id="faqH">{c.faqH}</h2><p>{c.faqLead}</p></header>
          <div data-reveal>
            {c.faq.map(([q, a], i) => <details key={i} open={i === 0} data-sp-text={low(q, a)}><summary>{q}</summary><p>{a}</p></details>)}
          </div>
          <p className="sp2-all"><a href={`/faq?lang=${lang}`}>{c.allFaq} →</a></p>
        </section>

        {/* still need help: Mr. DAR is the WhatsApp button */}
        <section className="sp2-help" data-reveal aria-labelledby="helpH">
          <div>
            <h2 id="helpH">{c.helpH}</h2>
            <p>{c.helpBody}</p>
            <div className="ab2-acts">
              <WaLink text={hello} className="cx-wa-btn">{WA_ICON}{c.helpWa}</WaLink>
            </div>
          </div>
          <WaLink text={hello} className="sp2-help-mr" label={c.helpWa}>
            <img src="/mascot/whatsapp-fab.webp?v=3" alt="Mr. DAR" width={440} height={420} loading="lazy" />
            <span className="cx-mr-icon" aria-hidden="true">{WA_ICON}</span>
          </WaLink>
        </section>
      </main>
      <footer className="s-foot" id="foot" />
    </>
  )
}

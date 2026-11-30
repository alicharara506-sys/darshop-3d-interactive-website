import type { Metadata } from 'next'
import { SiteChrome } from '@/components/pages/SiteChrome'
import { Reveal } from '@/components/pages/Reveal'
import { WaLink } from '@/components/pages/WaLink'
import { ContactForm } from '@/components/pages/ContactForm'
import { CONTACT_COPY, CONTACT_MORE } from '@/contact-copy'
import { PAGE } from '@/pages-i18n.js'
import { alternatesFor, urlFor, pickLang, jsonLd, storeSchema, breadcrumbSchema, faqSchema, SITE_URL, INDEXABLE } from '@/seo'

import '@/about.css'
import '@/contact.css'
import '@/support.css'

// Contact (2026-11-26 redesign): Mr. DAR is the WhatsApp icon. Server-rendered.
type Props = { searchParams: Promise<{ lang?: string }> }
const MAP = 'https://maps.app.goo.gl/HFoTF3n461y4u8Kc9' // DAR's pin on Google Maps (confirmed 2026-11-29)
const WA_ICON = <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2.2a9.7 9.7 0 0 0-8.4 14.6L2.3 21.8l5.1-1.3A9.7 9.7 0 1 0 12 2.2zm0 17.7a8 8 0 0 1-4.1-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8 8 0 1 1 12 19.9zm4.4-6c-.2-.1-1.4-.7-1.7-.8-.2-.1-.4-.1-.5.1l-.8.9c-.1.2-.3.2-.5.1a6.6 6.6 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.5-.4h-.5a.9.9 0 0 0-.7.3 2.8 2.8 0 0 0-.9 2.1 4.9 4.9 0 0 0 1 2.6 11.2 11.2 0 0 0 4.3 3.8c1.6.7 2.2.7 3 .6.5-.1 1.4-.6 1.6-1.2.2-.6.2-1 .1-1.2l-.5-.4z" /></svg>

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const lang = pickLang((await searchParams).lang), c = CONTACT_COPY[lang]
  return {
    title: c.metaTitle, description: c.metaDesc,
    alternates: { ...alternatesFor('/contact'), canonical: urlFor('/contact', lang) },
    robots: { index: INDEXABLE, follow: true },
    openGraph: { title: c.metaTitle, description: c.metaDesc, url: urlFor('/contact', lang), images: [{ url: `${SITE_URL}/mascot/whatsapp-fab.webp` }] },
  }
}

export default async function ContactPage({ searchParams }: Props) {
  const lang = pickLang((await searchParams).lang), c = CONTACT_COPY[lang]
  const p = (PAGE as unknown as Record<string, { contact: Record<string, string> & { subjects: string[] } }>)[lang].contact
  const hello = p.waHello
  const m = CONTACT_MORE[lang], url = urlFor('/contact', lang)
  const schema = [
    storeSchema(),
    { '@context': 'https://schema.org', '@type': 'ContactPage', '@id': `${url}#page`, url, name: c.metaTitle, description: c.metaDesc, about: { '@id': `${SITE_URL}/#store` }, mainEntity: { '@id': `${SITE_URL}/#store` }, inLanguage: lang, primaryImageOfPage: `${SITE_URL}/mascot/whatsapp-fab.webp` },
    breadcrumbSchema([[m.home, '/'], [m.crumb, '/contact']], lang),
    faqSchema(m.faq, url),
  ]

  return (
    <>
      <SiteChrome lang={lang} current="contact" />
      <Reveal />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(schema)} />
      <main className="ab2 cx">
        <nav className="sp2-crumbs" aria-label="Breadcrumb"><a href={`/?lang=${lang}`}>{m.home}</a><span aria-hidden="true">/</span><span aria-current="page">{m.crumb}</span></nav>
        <section className="cx-hero">
          <div className="cx-copy">
            <p className="ab2-kicker"><i />{c.kicker}</p>
            <h1>{c.title} <span className="ab2-hl">{c.titleHl}</span></h1>
            <p className="ab2-lead">{c.lead}</p>
            <div className="ab2-acts">
              <WaLink text={hello} className="cx-wa-btn">{WA_ICON}{c.waBtn}</WaLink>
            </div>
            <p className="cx-online"><i />{c.replies}</p>
          </div>
          {/* Mr. DAR is the WhatsApp button: tap him to chat */}
          <WaLink text={hello} className="cx-mr" label={c.waBtn}>
            <span className="cx-halo" aria-hidden="true" />
            <img src="/mascot/whatsapp-fab.webp?v=3" alt="Mr. DAR" width={440} height={420} fetchPriority="high" />
            <span className="cx-mr-icon" aria-hidden="true">{WA_ICON}</span>
            <span className="cx-tap" aria-hidden="true">{c.tapHint}</span>
          </WaLink>
        </section>

        <ul className="cx-cards">
          <li data-reveal style={{ '--i': 0 } as React.CSSProperties}><WaLink text={hello} className="cx-card wa"><i>{WA_ICON}</i><span><small>{c.cards.wa[0]}</small><b dir="ltr">+961 79 390 105</b></span></WaLink></li>
          <li data-reveal style={{ '--i': 1 } as React.CSSProperties}><a className="cx-card" href={MAP} target="_blank" rel="noopener"><i>📍</i><span><small>{c.cards.visit[0]}</small><b>{c.cards.visit[1]}</b></span></a></li>
          <li data-reveal style={{ '--i': 2 } as React.CSSProperties}><div className="cx-card"><i>🕘</i><span><small>{c.cards.hours[0]}</small><b>{p.hours}</b></span></div></li>
          <li data-reveal style={{ '--i': 3 } as React.CSSProperties}><a className="cx-card" href="https://www.instagram.com/dar.shop.tools/" target="_blank" rel="noopener"><i>📷</i><span><small>{c.cards.ig[0]}</small><b dir="ltr">{c.cards.ig[1]}</b></span></a></li>
          <li data-reveal style={{ '--i': 4 } as React.CSSProperties}><a className="cx-card" href="https://www.facebook.com/share/19w5hV3WDE/" target="_blank" rel="noopener"><i><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M13.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.6-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4V10.5H8v3h2.5V21h3z"/></svg></i><span><small>Facebook</small><b>DAR Building Materials</b></span></a></li>
          <li data-reveal style={{ '--i': 5 } as React.CSSProperties}><a className="cx-card" href="https://www.tiktok.com/@dar.shop3" target="_blank" rel="noopener"><i><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M16.6 3c.3 2.2 1.6 3.6 3.9 3.8v2.9c-1.4.1-2.6-.3-3.9-1.1v5.6c0 4.1-3.7 6.6-7.3 5.3-2.4-.9-3.8-3.2-3.5-5.8.4-3.1 3.3-5.1 6.4-4.6v3.1c-.4-.1-.8-.2-1.2-.1-1.5.1-2.6 1.4-2.4 2.9.1 1.3 1.3 2.3 2.6 2.2 1.4-.1 2.4-1.2 2.4-2.7V3h3z"/></svg></i><span><small>TikTok</small><b dir="ltr">@dar.shop3</b></span></a></li>
        </ul>

        <section className="cx-main">
          <div className="cx-form-wrap" data-reveal>
            <h2>{c.formH}</h2>
            <p className="cx-lead">{c.formLead}</p>
            <ContactForm lang={lang} c={{ name: p.name, phone: p.phone, subject: p.subject, message: p.message, subjects: p.subjects, send: p.send, sentNote: p.sentNote, errName: p.errName, errPhone: p.errPhone, errMsg: p.errMsg, waHello: p.waHello, namePh: p.namePh, msgPh: p.msgPh, sent: c.sent }} />
          </div>
          <aside className="cx-help" data-reveal>
            <h2>{c.helpH}</h2>
            <ul>{c.help.map(([k, h, b]) => <li key={k}><b>{h}</b><p>{b}</p></li>)}</ul>
            <img src="/mascot/head-scratch.webp?v=4" alt="" width={640} height={960} loading="lazy" />
          </aside>
        </section>

        {/* where to find the shop: the address as plain text (NAP) plus the map */}
        <section className="cx-find" data-reveal aria-labelledby="findH">
          <div className="cx-find-txt">
            <h2 id="findH">{m.findH}</h2>
            <p>{m.findBody}</p>
            <address>
              <span><small>{m.addrLabel}</small><b>DAR Building Materials</b><b>{c.cards.visit[1]}</b></span>
              <span><small>{m.hoursLabel}</small><b>{p.hours}</b></span>
              <span><small>WhatsApp</small><b dir="ltr"><a href="https://wa.me/96179390105">+961 79 390 105</a></b></span>
              <span><small>Email</small><b dir="ltr"><a href="mailto:info@edartrading.com">info@edartrading.com</a></b></span>
            </address>
            <a className="ab2-btn" href={MAP} target="_blank" rel="noopener">{m.dir} <span aria-hidden="true">↗</span></a>
          </div>
          <iframe className="cx-map" title={m.findH} src={`https://www.google.com/maps?q=${encodeURIComponent('Sfeir Raya Center, Beirut, Lebanon')}&z=15&hl=${lang}&output=embed`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
        </section>

        <section className="ab2-sec ab2-faq" aria-labelledby="cfaqH">
          <header className="ab2-head" data-reveal><h2 id="cfaqH">{m.faqH}</h2><p>{m.faqLead}</p></header>
          <div data-reveal>{m.faq.map(([q, a], i) => <details key={i} open={i === 0}><summary>{q}</summary><p>{a}</p></details>)}</div>
        </section>
      </main>
      <footer className="s-foot" id="foot" />
    </>
  )
}

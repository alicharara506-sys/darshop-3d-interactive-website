import type { Metadata } from 'next'
import { InfoClient } from '@/components/pages/InfoClient'
import { PAGE } from '@/pages-i18n.js'
import { alternatesFor, jsonLd, INDEXABLE } from '@/seo'

export const metadata: Metadata = {
  title: 'FAQ: Ordering, Delivery, Payment & Warranty | DAR Building Materials Lebanon',
  description: 'Answers about ordering online, delivery across Lebanon, payment with Whish or cash, pickup in Beirut, and the warranty on TOTAL and Jadever tools.',
  alternates: alternatesFor('/faq'),
  robots: { index: INDEXABLE, follow: true },
}

// The questions are drawn in the browser by page.js; the same answers go to Google as FAQPage data.
const items = (PAGE as unknown as { en: { faq: { items: [string, string][] } } }).en.faq.items
const schema = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: items.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }

export default function FaqPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(schema)} />
      <InfoClient page="faq" />
    </>
  )
}

import type { Metadata } from 'next'
import { ShopClient } from '@/components/pages/ShopClient'
import { alternatesFor, INDEXABLE } from '@/seo'

export const metadata: Metadata = {
  title: 'Shop Tools, Electrical, Plumbing & Building Materials Online in Lebanon | DAR Building Materials',
  description: 'Buy TOTAL and Jadever power tools, hand tools, electrical and plumbing supplies and building materials online in Lebanon. Delivery across Lebanon or pickup in Beirut.',
  alternates: alternatesFor('/shop'),
  robots: { index: INDEXABLE, follow: true },
}

export default function ShopPage() {
  return <ShopClient />
}

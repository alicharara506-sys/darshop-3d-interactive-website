import type { Metadata } from 'next'
import { HomeClient } from '@/components/home/HomeClient'
import { HomeSeo } from '@/components/home/HomeSeo'
import { alternatesFor, urlFor, pickLang, SITE_URL, INDEXABLE } from '@/seo'

type Props = { searchParams: Promise<{ lang?: string }> }

const META = {
  en: ['DAR Building Materials | Tools, Electrical, Plumbing & Building Materials in Beirut, Lebanon', 'Building materials shop and online store in Beirut, Lebanon. Power tools, hand tools, electrical, plumbing, cement and home appliances. Official TOTAL and Jadever partner. Delivery across Lebanon.'],
  fr: ['DAR Building Materials | Outillage, électricité, plomberie et matériaux à Beyrouth, Liban', 'Boutique et magasin en ligne de matériaux à Beyrouth : outillage, électricité, plomberie, ciment et électroménager. Partenaire officiel TOTAL et Jadever. Livraison partout au Liban.'],
  ar: ['DAR Building Materials | عدّة، كهربا، سمكرة ومواد بناء ببيروت، لبنان', 'محل ومتجر أونلاين لمواد البناء ببيروت: عدّة كهربائية ويدوية، كهربا، سمكرة، ترابة وأدوات منزلية. شريك رسمي لـTOTAL وJadever. توصيل لكل لبنان.'],
} as const

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const lang = pickLang((await searchParams).lang), [title, description] = META[lang]
  return {
    title: { absolute: title }, description,
    alternates: { ...alternatesFor('/'), canonical: urlFor('/', lang) },
    robots: { index: INDEXABLE, follow: true },
    openGraph: { type: 'website', title, description, url: urlFor('/', lang), siteName: 'DAR Building Materials', images: [{ url: `${SITE_URL}/mascot/wave-hd.webp` }] },
  }
}

export default async function HomePage({ searchParams }: Props) {
  const lang = pickLang((await searchParams).lang)
  return <HomeClient initialLang={lang}><HomeSeo lang={lang} /></HomeClient>
}

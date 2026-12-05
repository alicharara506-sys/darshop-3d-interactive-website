'use client'

// Home: every brand DAR sells, sliding past in an endless loop (2026-12-05).
// Same idea as the footer's service strip: the row is drawn 4 times and slides left by half its
// width, so the loop never shows a jump. Brands without an official logo yet show their name.
import { BRAND_LIST } from '@/brands.js'
import type { MascotLocale } from '@/components/mascot/mascot.config'
import './brand-marquee.css'

const TITLE: Record<MascotLocale, string> = {
  en: 'Brands we sell',
  fr: 'Nos marques',
  ar: 'الماركات يلّي منبيعها',
}

export function BrandMarquee({ lang }: { lang: MascotLocale }) {
  const row = (copy: number) => BRAND_LIST.map(b => {
    const hidden = copy > 0
    const inner = b.logo
      ? <img src={b.logo} alt={hidden ? '' : b.name} loading="lazy" draggable={false} />
      : <b>{b.name}</b>
    // Brands with products open the shop on that brand; the rest go to the whole shop.
    const href = b.partner ? `/shop?${new URLSearchParams({ cat: 'tools', brand: b.id, lang })}` : `/shop?${new URLSearchParams({ brand: 'all', lang })}`
    return (
      <li key={`${copy}-${b.id}`} className={b.logo ? '' : 'name'} aria-hidden={hidden || undefined}>
        <a href={href} tabIndex={hidden ? -1 : undefined}>{inner}</a>
      </li>
    )
  })
  return (
    <section className="bm" aria-labelledby="bm-h">
      <h2 id="bm-h">{TITLE[lang]}</h2>
      <div className="bm-mask">
        <ul className="bm-track">{[0, 1, 2, 3].flatMap(row)}</ul>
      </div>
    </section>
  )
}

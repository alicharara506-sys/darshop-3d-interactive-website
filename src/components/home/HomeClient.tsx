'use client'

import { useEffect, useRef, useState } from 'react'
import { mountHeader } from '@/site-nav.js'
import { mountFooter } from '@/site-footer.js'
import type { MascotLocale } from '@/components/mascot/mascot.config'
import { MascotStory } from './MascotStory'
import { BrandMarquee } from './BrandMarquee'

// The home page shares the shop and info pages' look (tokens, buttons, kickers, backdrop).
import '@/site-nav.css'
import '@/shop.css'
import '@/page.css'

// children: the server-rendered text section under the story (HomeSeo). It is in the page's first
// language, so it hides if the visitor switches language without reloading.
export function HomeClient({ initialLang, children }: { initialLang: MascotLocale; children?: React.ReactNode }) {
  const headerElement = useRef<HTMLElement>(null)
  const footerElement = useRef<HTMLElement>(null)
  const header = useRef<ReturnType<typeof mountHeader> | null>(null)
  const [lang, setLang] = useState(initialLang)

  useEffect(() => {
    if (!headerElement.current || header.current) return
    header.current = mountHeader(headerElement.current, {
      lang: initialLang,
      current: 'home',
      onLang: (next: MascotLocale) => {
        const url = new URL(window.location.href)
        url.searchParams.set('lang', next)
        window.history.replaceState(null, '', url)
        setLang(next)
      },
    })
  }, [initialLang])

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
    header.current?.setLang(lang)
    if (footerElement.current) mountFooter(footerElement.current, lang, { cta: false })
  }, [lang])

  return (
    <>
      <header ref={headerElement} className="h" />
      <main id="main">
        <MascotStory lang={lang} />
        <BrandMarquee lang={lang} />
        {lang === initialLang && children}
      </main>
      <footer ref={footerElement} className="s-foot" />
    </>
  )
}

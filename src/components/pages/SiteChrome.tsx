'use client'

import { useEffect, useRef } from 'react'

import '@/site-nav.css'
import '@/shop.css'

// Header and footer for the server-rendered pages (product, About, Contact). The page's own
// content is real HTML from the server (good for Google and AI answers); only the shared menu
// and footer are filled in here, the same way as on the shop. The page places
// <footer className="s-foot" id="foot" /> at its end.
// A product added to the order on these pages fires 'dar-cart', and the header count follows.
// Contact details from the admin panel arrive later; 'dar-settings' tells the page.
// waText: the WhatsApp message for this page (e.g. a product page names the product); else a general question.
export function SiteChrome({ lang, current, waText }: { lang: 'en' | 'fr' | 'ar'; current: string; waText?: string }) {
  const head = useRef<HTMLElement>(null)
  useEffect(() => {
    let gone = false
    let onCart: (() => void) | undefined
    Promise.all([import('@/site-nav.js'), import('@/site-footer.js'), import('@/checkout.js'), import('@/api.js')]).then(([nav, footer, co, api]) => {
      const foot = document.getElementById('foot')
      if (gone || !head.current) return
      const goLang = (l: string) => { const u = new URL(location.href); u.searchParams.set('lang', l); location.assign(u.toString()) }
      const header = nav.mountHeader(head.current, {
        lang, current, onLang: goLang,
        onProduct: (id: string) => location.assign(`/product/${encodeURIComponent(id)}?lang=${lang}`),
      })
      const count = () => { try { return Object.values(JSON.parse(localStorage.getItem('dar-order') || '{}') as Record<string, number>).reduce((a, b) => a + b, 0) } catch { return 0 } }
      onCart = () => header.setCart(count())
      addEventListener('dar-cart', onCart)
      // Mr. DAR's floating WhatsApp button, as on the shop (the Contact page has him large instead).
      const SHOP_I18N = { en: 'Chat with us on WhatsApp', fr: 'Discutez avec nous sur WhatsApp', ar: 'راسلنا عالواتساب' }
      const ASK = { en: 'Hello DAR Building Materials, I have a question.', fr: 'Bonjour DAR Building Materials, j’ai une question.', ar: 'مرحبا DAR Building Materials، عندي سؤال.' }
      let fab: HTMLAnchorElement | null = null
      if (current !== 'contact') {
        fab = document.getElementById('waFab') as HTMLAnchorElement | null
        if (!fab) {
          fab = document.createElement('a')
          fab.id = 'waFab'; fab.className = 'wa-fab'; fab.target = '_blank'; fab.rel = 'noopener'
          fab.innerHTML = `<img src="/mascot/whatsapp-fab.webp?v=3" alt="" width="440" height="420" decoding="async"><span class="wa-fab-icon">${co.ICONS.whatsapp}</span>`
          document.body.appendChild(fab)
        }
        fab.setAttribute('aria-label', SHOP_I18N[lang]); fab.title = SHOP_I18N[lang]
      }
      const paint = () => { if (foot) footer.mountFooter(foot, lang); if (fab) fab.href = co.waLink(waText || ASK[lang]) }
      paint()
      if (api.LIVE) api.loadSettings().then((s: unknown) => { co.applySettings(s); paint(); dispatchEvent(new Event('dar-settings')) }).catch(() => {})
    })
    return () => { gone = true; if (onCart) removeEventListener('dar-cart', onCart) }
  }, [lang, current, waText])

  return <header className="h" id="head" ref={head} />
}

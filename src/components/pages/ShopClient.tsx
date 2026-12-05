'use client'

import { useEffect } from 'react'
import { Mascot } from '@/components/mascot/Mascot'

import '@/site-nav.css'
import '@/shop.css'

// The shop's markup. shop.js fills it in once the page is in the browser.
export function ShopClient() {
  useEffect(() => {
    import('@/shop.js')
  }, [])

  return (
    <>
      <header className="h" id="head" />

      <section className="sh-hero" id="hero">
        <div className="sh-hero-in" id="heroText" />
      </section>

      <section className="sh-bar" id="catrow" aria-label="Categories">
        <div className="sh-bar-in">
          {/* Mr. DAR on both ends of the bar, each pointing in at the categories (2026-12-05).
              "point" points left and "point-right" points right; in Arabic the ends swap, so the
              pictures swap too (shop.css .sh-mr). */}
          <span className="sh-mr start" aria-hidden="true">
            <Mascot pose="point-right" size="sm" flip={false} decorative className="mr-ltr" />
            <Mascot pose="point" size="sm" flip={false} decorative className="mr-rtl" />
          </span>
          <div id="catrowControls" />
          <span className="sh-mr end" aria-hidden="true">
            <Mascot pose="point" size="sm" flip={false} decorative className="mr-ltr" />
            <Mascot pose="point-right" size="sm" flip={false} decorative className="mr-rtl" />
          </span>
        </div>
      </section>

      <main className="sh-main">
        <div className="s-tools" id="tools" />
        <div className="s-empty" id="shopMascotSearch" hidden />
        <ul className="sh-grid" id="grid" />
      </main>

      <footer className="s-foot" id="foot" />

      <div className="s-dim" id="dim" />
      <aside className="s-drawer" id="drawer" aria-modal="true" role="dialog" />
      <div className="s-modal" id="modal" aria-modal="true" role="dialog" />
    </>
  )
}

'use client'

import { useEffect } from 'react'

// Adds "in" to every [data-reveal] element as it scrolls into view (CSS does the motion).
// Without JavaScript the content is simply visible (the hidden state only applies under .js-reveal).
export function Reveal() {
  useEffect(() => {
    document.documentElement.classList.add('js-reveal')
    const els = [...document.querySelectorAll<HTMLElement>('[data-reveal]')]
    if (!('IntersectionObserver' in window)) { els.forEach(e => e.classList.add('in')); return }
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) } }), { rootMargin: '0px 0px -10% 0px' })
    els.forEach(e => io.observe(e))
    return () => io.disconnect()
  }, [])
  return null
}

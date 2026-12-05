'use client'

import { useEffect, useRef, useState } from 'react'

type Copy = { add: string; added: string; viewOrder: string; askWa: string; qty: string; waAsk: string; mrBtn: string }

// The buy box on a product page: quantity, "Add to order" (the same order list as the shop,
// kept in this browser), and WhatsApp. The number comes from the admin settings when loaded.
export function ProductBuy({ id, name, code, lang, copy, variant = 'box' }: { id: string; name: string; code: string; lang: string; copy: Copy; variant?: 'box' | 'bar' | 'mr' }) {
  const [qty, setQty] = useState(1)
  const [done, setDone] = useState(false)
  const [wa, setWa] = useState('')
  const box = useRef<HTMLDivElement>(null)
  // Phones: the sticky buy bar appears only once this main buy box has scrolled out of view.
  useEffect(() => {
    if (variant !== 'box' || !box.current || !('IntersectionObserver' in window)) return
    const io = new IntersectionObserver(([e]) => document.body.classList.toggle('pd-past', !e.isIntersecting && e.boundingClientRect.top < 0))
    io.observe(box.current)
    return () => { io.disconnect(); document.body.classList.remove('pd-past') }
  }, [variant])
  useEffect(() => {
    const text = copy.waAsk // the full message, already naming the product and model (src/wa-messages.js)
    const set = () => import('@/checkout.js').then(m => setWa(m.waLink(text)))
    set()
    addEventListener('dar-settings', set)
    return () => removeEventListener('dar-settings', set)
  }, [name, code, copy.waAsk])

  const add = () => {
    try {
      const cart = JSON.parse(localStorage.getItem('dar-order') || '{}') as Record<string, number>
      cart[id] = (cart[id] || 0) + qty
      localStorage.setItem('dar-order', JSON.stringify(cart))
    } catch {}
    dispatchEvent(new Event('dar-cart'))
    setDone(true)
  }
  const orderUrl = `/shop?brand=all&lang=${lang}&cart=1`

  if (variant === 'mr') return <a className="pd-wa" href={wa || '#'} target="_blank" rel="noopener">{copy.mrBtn}</a>

  return (
    <div ref={box} className={variant === 'bar' ? 'pd-buy pd-buy-bar' : 'pd-buy'}>
      {variant === 'box' && (
        <div className="pd-qty" role="group" aria-label={copy.qty}>
          <button type="button" onClick={() => setQty(q => Math.max(1, q - 1))} aria-label="−">−</button>
          <b aria-live="polite">{qty}</b>
          <button type="button" onClick={() => setQty(q => Math.min(99, q + 1))} aria-label="+">+</button>
        </div>
      )}
      {done
        ? <a className="pd-add on" href={orderUrl}><span className="pd-tick" aria-hidden="true">✓</span>{copy.viewOrder} →</a>
        : <button type="button" className="pd-add" onClick={add}><span className="ct-sheen" />{copy.add}</button>}
      {variant === 'box' && <a className="pd-wa" href={wa || '#'} target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3a.5.5 0 0 0 0-.4l-.8-1.9c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.4.8 3.2.7a2.8 2.8 0 0 0 1.8-1.3 2.3 2.3 0 0 0 .2-1.3c-.1-.1-.3-.2-.5-.3z"/></svg>{copy.askWa}</a>}
      {done && variant === 'box' && <p className="pd-done" role="status">{copy.added}</p>}
    </div>
  )
}

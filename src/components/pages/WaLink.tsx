'use client'

import { useEffect, useState } from 'react'

// A WhatsApp link to the shop. The number is set in the admin panel, so the link is filled in
// once the settings have loaded ('dar-settings'), with the message ready to send.
export function WaLink({ text, className, label, children }: { text: string; className?: string; label?: string; children: React.ReactNode }) {
  const [href, setHref] = useState('')
  useEffect(() => {
    const set = () => import('@/checkout.js').then(m => setHref(m.waLink(text)))
    set()
    addEventListener('dar-settings', set)
    return () => removeEventListener('dar-settings', set)
  }, [text])
  return <a className={className} href={href || '#'} target="_blank" rel="noopener" aria-label={label}>{children}</a>
}

'use client'

import { useEffect, useRef, useState } from 'react'

// Support page helpers (2026-11-26). The page itself is server HTML; these only add behaviour.

// Search box: hides help topics and questions that don't match ([data-sp-text] on the page).
export function SupportSearch({ placeholder, popular, chips, none }: { placeholder: string; popular: string; chips: string[]; none: string }) {
  const [q, setQ] = useState('')
  const [empty, setEmpty] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  useEffect(() => {
    const words = q.toLowerCase().trim().split(/\s+/).filter(Boolean)
    const els = [...document.querySelectorAll<HTMLElement>('[data-sp-text]')]
    let shown = 0
    els.forEach(el => {
      const ok = !words.length || words.every(w => (el.dataset.spText || '').includes(w))
      el.hidden = !ok
      if (ok) shown++
      if (ok && words.length && el instanceof HTMLDetailsElement) el.open = true
    })
    setEmpty(words.length > 0 && shown === 0)
    if (words.length) document.getElementById('topics')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [q])
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === '/' && !/^(INPUT|TEXTAREA|SELECT)$/.test((e.target as HTMLElement).tagName)) { e.preventDefault(); input.current?.focus() } }
    addEventListener('keydown', k)
    return () => removeEventListener('keydown', k)
  }, [])
  return (
    <div className="sp2-search-wrap">
      <label className="sp2-search">
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
        <input ref={input} type="search" value={q} onChange={e => setQ(e.target.value)} placeholder={placeholder} aria-label={placeholder} autoComplete="off" />
        <kbd aria-hidden="true">/</kbd>
      </label>
      <p className="sp2-chips">{popular} {chips.map(c => <button key={c} type="button" onClick={() => setQ(c.split(' ').pop() || c)}>{c}</button>)}</p>
      {empty && <p className="sp2-none" role="status">{none}</p>}
    </div>
  )
}

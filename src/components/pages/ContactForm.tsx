'use client'

import { useState } from 'react'

type C = { name: string; phone: string; subject: string; message: string; subjects: string[]; send: string; sentNote: string; errName: string; errPhone: string; errMsg: string; waHello: string; namePh: string; msgPh: string; sent: string }

// Contact form: checks the fields, saves a copy for the shop (the Cloudflare database, when connected), then opens
// WhatsApp with the message written out, so Mr. DAR's team answers there.
export function ContactForm({ lang, c }: { lang: string; c: C }) {
  const [err, setErr] = useState<Record<string, string>>({})
  const [sent, setSent] = useState(false)
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = new FormData(e.currentTarget), v = (k: string) => String(f.get(k) || '').trim()
    const errs: Record<string, string> = { name: v('name').length < 2 ? c.errName : '', phone: /^\+?[0-9\s-]{7,16}$/.test(v('phone')) ? '' : c.errPhone, message: v('message').length < 3 ? c.errMsg : '' }
    setErr(errs)
    const bad = Object.keys(errs).find(k => errs[k])
    if (bad) { (e.currentTarget.elements.namedItem(bad) as HTMLElement | null)?.focus(); return }
    const text = `${c.waHello}\n${c.subject}: ${v('subject')}\n${c.name}: ${v('name')}\n${c.phone}: ${v('phone')}\n\n${v('message')}`
    const [api, co] = await Promise.all([import('@/api.js'), import('@/checkout.js')])
    if (api.LIVE) { try { await api.sendContactMessage({ name: v('name'), phone: v('phone'), subject: v('subject'), message: v('message') }, lang) } catch {} }
    setSent(true)
    window.open(co.waLink(text), '_blank', 'noopener')
  }
  const clear = (k: string) => err[k] && setErr(x => ({ ...x, [k]: '' }))
  return (
    <form className="cx-form" onSubmit={submit} noValidate>
      <div className="cx-row">
        <label>{c.name}<input name="name" autoComplete="name" placeholder={c.namePh} onInput={() => clear('name')} /><span className="cx-err">{err.name}</span></label>
        <label>{c.phone}<input name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="+961 70 123 456" dir="ltr" onInput={() => clear('phone')} /><span className="cx-err">{err.phone}</span></label>
      </div>
      <label>{c.subject}<select name="subject">{c.subjects.map(s => <option key={s}>{s}</option>)}</select></label>
      <label>{c.message}<textarea name="message" rows={5} placeholder={c.msgPh} onInput={() => clear('message')} /><span className="cx-err">{err.message}</span></label>
      <button className="cx-send" type="submit">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M3.4 20.4 21 12 3.4 3.6 3.4 10l12.6 2-12.6 2z" /></svg>{c.send}
      </button>
      <p className="cx-note" role="status">{sent ? c.sent : c.sentNote}</p>
    </form>
  )
}

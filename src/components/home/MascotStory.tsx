'use client'

import { Fragment, useCallback, useEffect, useRef, useState } from 'react'
import { STR } from '@/i18n.js'
import { CAT_ICONS } from '@/cat-icons.js'
import { MASCOT_POSES, type MascotLocale, type MascotPose } from '@/components/mascot/mascot.config'
import { STORY, type StoryStep } from './story-data'
import './story.css'

type Copy = { kicker: string; title: string; lead: string; bubble: string; cta?: string; flipLead?: string; flip?: string[] }
type StoryCopy = {
  label: string; dots: string[]; steps: Record<StoryStep['id'], Copy>
  skip: string; scroll: string; partner: string; more: string; ask: string; browse: string
  painting: string; soon: string; place: string; tap: string
}

// How wide Mr. DAR is drawn: phones get the full-size picture, laptops the lighter one.
const STORY_SIZES = '(max-width: 899px) 80vw, 440px'
const OUT_MS = 160
const THEN_MS = 1100
const BRAND = { total: 'TOTAL', jadever: 'Jadever' } as const

// Higgsfield clips (2026-11-25): CLIPS[i] plays when Mr. DAR arrives at step i scrolling down
// (CLIPS[0] is the hello on page load, from idle to the wave). Each clip starts and ends on the same
// picture as the still poses, cropped to the same box, with a transparent background (VP9 WebM alpha).
// Scrolling up, skipping steps, or a browser that cannot show WebM alpha (Safari, iPhone) gets the
// still pictures as before.
const CLIP_V = '4' // 4: clips 02-05 and 08 regenerated (tools dropped, calm plumbing), whole frame
const CLIPS = ['idle-wave', 'wave-tools', 'tools-electrical', 'electrical-plumbing', 'plumbing-building', 'building-paint', 'paint-appliances', 'appliances-thumbs']
const clipUrl = (i: number) => `/mascot/clips/${CLIPS[i]}.webm?v=${CLIP_V}`
// 2026-11-26 (user): the page opens ON the hello video, not on a picture. The still waits hidden
// (data-wait) until the video plays; browsers without clips get the picture at once.
function canPlayAlphaWebm() {
  if (typeof document === 'undefined') return false
  const ua = navigator.userAgent
  // WebKit plays WebM but draws the transparent parts black, so iPhones and Safari keep the stills.
  if (/iPhone|iPad|iPod/.test(ua) || (/Safari\//.test(ua) && !/Chrome|Chromium|Edg|OPR|Firefox|Android/.test(ua))) return false
  return document.createElement('video').canPlayType('video/webm; codecs="vp9"') !== ''
}

// Splits a title into words that rise in one after another; the last word flows orange.
function Title({ text, as: Tag }: { text: string; as: 'h1' | 'h2' }) {
  const words = text.split(' ')
  return (
    <Tag className="ms-title" aria-label={text}>
      {words.map((w, i) => (
        <Fragment key={i}>
          <span className="ms-w" aria-hidden="true">
            <span className="ms-word" style={{ '--i': i } as React.CSSProperties}>
              {i === words.length - 1 ? <span className="hero-flow">{w}</span> : w}
            </span>
          </span>{i < words.length - 1 ? ' ' : ''}
        </Fragment>
      ))}
    </Tag>
  )
}

// Flip Words: the welcome headline keeps its first words and flips the last one through
// what DAR sells. Latin words flip letter by letter; Arabic flips as whole words so the letters stay joined.
const FLIP_MS = 2600
function FlipTitle({ lead, words, active, rtl }: { lead: string; words: string[]; active: boolean; rtl: boolean }) {
  const [k, setK] = useState(0)
  useEffect(() => {
    if (!active) return
    // With reduced motion the words still change, with a quick fade instead of the flip (see story.css).
    const id = window.setInterval(() => setK(n => (n + 1) % words.length), FLIP_MS)
    return () => window.clearInterval(id)
  }, [active, words.length])
  const leadWords = lead.split(' ')
  const word = words[k]
  return (
    <h1 className="ms-title ms-flip-title" aria-label={`${lead} ${words.join(', ')}`}>
      {leadWords.map((w, i) => (
        <Fragment key={i}>
          <span className="ms-w" aria-hidden="true"><span className="ms-word" style={{ '--i': i } as React.CSSProperties}>{w}</span></span>{' '}
        </Fragment>
      ))}
      <span className="ms-w ms-flip" aria-hidden="true">
        <span className="ms-word" style={{ '--i': leadWords.length } as React.CSSProperties}>
          <span key={k} className="ms-flip-word">
            {rtl ? <span className="ms-flip-l" style={{ '--j': 0 } as React.CSSProperties}>{word}</span>
              : [...word].map((ch, j) => <span key={j} className="ms-flip-l" style={{ '--j': j } as React.CSSProperties}>{ch}</span>)}
          </span>
        </span>
      </span>
    </h1>
  )
}

// Mr. DAR's speech bubble: the words type out one letter at a time, as if he is typing them.
// The full sentence sits invisibly underneath, so the bubble is its final size from the start and
// nothing shifts while it types. Screen readers get the whole sentence at once.
const TYPE_MS = 28
function TypedBubble({ text }: { text: string }) {
  const chars = Array.from(text)
  const [n, setN] = useState(0)
  useEffect(() => {
    let i = 0
    // a short wait for the bubble to pop in, then one letter every TYPE_MS
    const start = window.setTimeout(function next() {
      i += 1
      setN(i)
      if (i < chars.length) timer = window.setTimeout(next, TYPE_MS)
    }, 260)
    let timer = start
    return () => window.clearTimeout(timer)
  }, [chars.length])
  const done = n >= chars.length
  return (
    <p className="ms-bubble" aria-label={text}>
      <span className="ms-type" aria-hidden="true">
        <span className="ms-type-ghost">{text}</span>
        <span className="ms-type-live">{chars.slice(0, n).join('')}{!done && <i className="ms-caret" />}</span>
      </span>
    </p>
  )
}

export function MascotStory({ lang }: { lang: MascotLocale }) {
  const copy = (STR[lang] as unknown as { story: StoryCopy }).story
  const track = useRef<HTMLElement>(null)
  const [step, setStep] = useState(0)
  // The panel on show follows the step a beat later, so text and Mr. DAR change together.
  const [shown, setShown] = useState(0)
  // He arrives standing (idle), then says hello with the first clip (or the wave picture).
  const [pose, setPose] = useState<MascotPose>('idle')
  const [phase, setPhase] = useState<'in' | 'out' | 'hop' | 'still'>('in')
  const [swap, setSwap] = useState(0) // bumps on every pose change and tap
  const [hop, setHop] = useState(0)
  const [prev, setPrev] = useState(-1) // the panel that is leaving
  const timers = useRef<number[]>([])
  // toggles between 'a' and 'b' on every step change, to replay the card's 3D flip
  const [flip, setFlip] = useState<'' | 'a' | 'b'>('')
  const dotsBg = useRef<HTMLDivElement>(null)

  // Phones: measure the tallest step card, so Mr. DAR is sized to stay fully visible above it
  // on every step (he keeps one size; the card only ever covers empty floor).
  const copyRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const copy = copyRef.current, sec = track.current
    if (!copy || !sec) return
    const measure = () => {
      const panels = [...copy.querySelectorAll<HTMLElement>('.ms-panel')]
      const on = copy.querySelector<HTMLElement>('.ms-panel.on')
      if (!panels.length || !on) return
      const pad = copy.offsetHeight - on.offsetHeight
      const tallest = Math.max(...panels.map(p => p.offsetHeight))
      sec.style.setProperty('--ms-card', `${Math.round(tallest + pad)}px`)
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(copy)
    document.fonts?.ready.then(measure)
    return () => ro.disconnect()
  }, [lang])

  // Dot Grid behind the story: the dots light up orange around the finger or pointer.
  useEffect(() => {
    let grid: { destroy(): void } | undefined, gone = false
    import('@/dot-grid.js').then(({ mountDotGrid }) => { if (!gone && dotsBg.current) grid = mountDotGrid(dotsBg.current) })
    return () => { gone = true; grid?.destroy() }
  }, [])

  // ---- clips ----
  const video = useRef<HTMLVideoElement>(null)
  const clipsOk = useRef(false)
  const blobs = useRef<Record<number, string>>({})
  const [clipOn, setClipOn] = useState(false)
  const [waiting, setWaiting] = useState(true) // page load: hold the still back until the hello video plays
  const clipRun = useRef(0) // bumps on every clip start/stop, so a late event from an old clip is ignored
  // Fetch a clip into memory, so it starts at once when its step comes.
  const prefetch = useCallback((i: number) => {
    if (!clipsOk.current || i < 0 || i >= CLIPS.length || blobs.current[i] !== undefined) return
    blobs.current[i] = ''
    fetch(clipUrl(i)).then(r => (r.ok ? r.blob() : Promise.reject())).then(b => { blobs.current[i] = URL.createObjectURL(b) })
      .catch(() => { delete blobs.current[i] })
  }, [])
  const stopClip = useCallback(() => {
    clipRun.current += 1
    video.current?.pause()
    setClipOn(false)
  }, [])

  const clearTimers = () => { timers.current.forEach(t => window.clearTimeout(t)); timers.current = [] }

  // Pose swap: dip out, change the picture, pop back in.
  // With reduced motion the same two phases run as a plain cross-fade (see story.css).
  const changePose = useCallback((next: MascotPose) => {
    setPhase('out')
    timers.current.push(window.setTimeout(() => {
      setPose(next)
      setPhase('in')
      setSwap(s => s + 1)
    }, OUT_MS))
  }, [])

  // Play clip i, which ends on pose `end`. The still picture stays up until the video is really
  // playing, then hides under it; when the clip ends the still (= its last frame) shows again.
  // Returns false when the clip cannot be played, so the caller swaps the still instead.
  const playClip = useCallback((i: number, end: MascotPose) => {
    const v = video.current
    if (!clipsOk.current || !v || !CLIPS[i]) return false
    const run = ++clipRun.current
    v.pause()
    v.src = blobs.current[i] || clipUrl(i)
    const fail = () => { if (run !== clipRun.current) return; stopClip(); setWaiting(false); changePose(end) }
    const show = () => {
      if (run !== clipRun.current) return
      setClipOn(true)
      setWaiting(false)
      setPose(end)
      setPhase('still')
    }
    // swap once the video has a frame to show (readyState 2+), so there is never an empty flash.
    // (requestVideoFrameCallback cannot be used: it never fires while the video is still hidden.)
    v.onplaying = () => {
      if (v.readyState >= 2) show()
      else v.addEventListener('timeupdate', show, { once: true })
    }
    v.onended = () => { if (run === clipRun.current) setClipOn(false) }
    v.onerror = fail
    v.play().catch(fail)
    prefetch(i + 1)
    return true
  }, [changePose, prefetch, stopClip])

  // Page load: the hello video (idle -> wave) starts straight away. Without clips, the wave picture shows.
  useEffect(() => {
    clipsOk.current = canPlayAlphaWebm()
    if (last.current !== 0) { setWaiting(false); return } // already scrolled on
    if (!playClip(0, STORY[0].pose)) { setWaiting(false); setPose(STORY[0].pose) }
  }, [playClip])

  // The step follows the scroll position inside the tall track.
  useEffect(() => {
    let frame = 0
    const read = () => {
      frame = 0
      const el = track.current
      if (!el) return
      const box = el.getBoundingClientRect()
      const range = el.offsetHeight - window.innerHeight
      const progress = range > 0 ? Math.min(1, Math.max(0, -box.top / range)) : 0
      setStep(Math.min(STORY.length - 1, Math.floor(progress * STORY.length)))
    }
    const queue = () => { if (!frame) frame = requestAnimationFrame(read) }
    read()
    window.addEventListener('scroll', queue, { passive: true })
    window.addEventListener('resize', queue)
    return () => {
      window.removeEventListener('scroll', queue)
      window.removeEventListener('resize', queue)
      cancelAnimationFrame(frame)
    }
  }, [])

  // A new step brings its pose (and, on the last step, a second pose a moment later).
  const first = useRef(true)
  const last = useRef(0)
  useEffect(() => {
    if (first.current) { first.current = false; return }
    if (step === last.current) return // not a real step change (e.g. React's dev double-run)
    clearTimers()
    setWaiting(false)
    setFlip(f => (f === 'a' ? 'b' : 'a'))
    const from = last.current
    setPrev(from)
    last.current = step
    const { pose: next, then } = STORY[step]
    timers.current.push(window.setTimeout(() => setShown(step), OUT_MS))
    // One step down plays the clip between the two poses; anything else swaps the still picture.
    if (step !== from + 1 || !playClip(step, next)) { stopClip(); changePose(next) }
    if (then) timers.current.push(window.setTimeout(() => changePose(then), THEN_MS))
    return clearTimers
  }, [step, changePose, playClip, stopClip])

  // Load every pose once the page has settled, so swaps never wait for the network.
  useEffect(() => {
    const id = window.setTimeout(() => {
      // same srcset and sizes as the shown picture, so the browser preloads the file it will use
      Object.values(MASCOT_POSES).forEach(({ src, srcSet }) => { const img = new Image(); img.sizes = STORY_SIZES; img.srcset = srcSet; img.src = src })
    }, 900)
    return () => window.clearTimeout(id)
  }, [])

  const shop = (extra: Record<string, string> = {}) => `/shop?${new URLSearchParams({ brand: 'all', lang, ...extra })}`
  const ask = `/contact?lang=${lang}`
  const current = STORY[step]
  const asset = MASCOT_POSES[pose]

  return (
    <section ref={track} className="ms" aria-label={copy.label} style={{ '--n': STORY.length } as React.CSSProperties}>
      <div className="ms-stage" data-step={current.id}>
        <div className="ms-dots-bg" aria-hidden="true" ref={dotsBg} />
        <div className="ms-in">
          <div className="ms-copy" ref={copyRef} data-flip={flip || undefined}>
            <div className="ms-strip">
            {STORY.map((s, i) => {
              const c = copy.steps[s.id]
              const on = i === shown
              return (
                <article key={s.id} className={on ? 'ms-panel on' : i === prev ? 'ms-panel was' : 'ms-panel'} aria-hidden={!on} inert={!on}>
                  <p className="ct-kicker ms-kicker"><i /><span className="ms-shiny">{c.kicker}</span></p>
                  {c.flip && c.flipLead ? <FlipTitle lead={c.flipLead} words={c.flip} active={on} rtl={lang === 'ar'} /> : <Title text={c.title} as={i === 0 ? 'h1' : 'h2'} />}
                  <p className="ms-lead">{c.lead}</p>


                  {s.products && (
                    <ul className="ms-prods">
                      {s.products.map((p, k) => (
                        <li key={p.id} style={{ '--k': k } as React.CSSProperties}>
                          <a className="ms-prod" href={`/product/${p.id}?lang=${lang}`}>
                            <span className="ms-pic">{p.img === null
                              ? <i className="ms-pic-icon" dangerouslySetInnerHTML={{ __html: (CAT_ICONS as Record<string, string>)[s.id] ?? '' }} />
                              : <img src={p.img ?? `/products/catalog/${p.code}.webp`} alt="" width={120} height={120} fetchPriority="low" decoding="async" />}</span>
                            <small className={p.brand}>{BRAND[p.brand]}</small>
                            <b>{p.name}</b>
                          </a>
                        </li>
                      ))}
                    </ul>
                  )}

                  <div className="ms-acts">
                    {s.cta.kind === 'shop'
                      ? <a className="ct-send" href={shop(s.cta.cat ? { cat: s.cta.cat } : {})}><span className="ct-sheen" />{c.cta ?? copy.browse} <span className="arw">→</span></a>
                      : <a className="ct-send" href={ask}><span className="ct-sheen" />{copy.ask} <span className="arw">→</span></a>}
                    {s.id === 'visit' && <a className="sp-ghost" href={ask}>{copy.ask} <span className="arw">→</span></a>}
                    {/* TOTAL and Jadever are Tools brands: their partner pills sit beside the Tools button only */}
                    {s.id === 'tools' && (['total', 'jadever'] as const).map(b => (
                      <a key={b} className={`ms-brand ${b}`} href={shop({ cat: 'tools', brand: b })} title={copy.partner} aria-label={`${BRAND[b]} · ${copy.partner}`}><strong>{BRAND[b]}</strong></a>
                    ))}
                    {s.cta.kind === 'ask' && <a className="ms-link" href={shop()}>{copy.browse} <span className="arw">→</span></a>}
                    {s.cta.kind === 'shop' && s.cta.ask && <a className="ms-link" href={ask}>{copy.ask} <span className="arw">→</span></a>}
                  </div>
                  {s.id === 'visit' && <p className="ms-place"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z" /><circle cx="12" cy="10" r="2.4" /></svg>{copy.place}</p>}
                </article>
              )
            })}
            </div>
          </div>

          <div className="ms-figure">
            <span className="ms-floor" aria-hidden="true" />
            <div className="ms-body">
            <button type="button" className="ms-mascot" aria-label={copy.tap} data-clip={clipOn || undefined} data-wait={waiting || undefined}
              onClick={() => { if (phase === 'out' || clipOn) return; setPhase('hop'); setHop(h => h + 1); setSwap(s => s + 1) }}>
              <span key={`${pose}-${hop}`} className="ms-pose" data-phase={phase} data-pose={pose} data-first={step === 0 && swap === 0}>
                <img src={asset.src} srcSet={asset.srcSet} sizes={STORY_SIZES} alt={asset.alt[lang]} width={asset.width} height={asset.height}
                  fetchPriority={step === 0 ? 'high' : undefined} decoding="async" />
              </span>
              <video ref={video} className="ms-clip" muted playsInline preload="none" aria-hidden="true" tabIndex={-1} disablePictureInPicture />
            </button>
            {/* Anchored to Mr. DAR: just past the right of his head, which is free in every pose. */}
            <TypedBubble key={`b-${shown}`} text={copy.steps[STORY[shown].id].bubble} />
            </div>
          </div>
        </div>

        {step === 0 && <span className="ms-hint" aria-hidden="true">{copy.scroll}<i /></span>}
      </div>
    </section>
  )
}

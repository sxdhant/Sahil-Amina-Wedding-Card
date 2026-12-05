"use client"

import { useEffect, useRef, useState, type PointerEvent } from "react"
import type { Wedding, WeddingEvent } from "../../content/wedding"
import { NikahDetails, ParchmentScroll, TasselArt } from "../../design/ParchmentScroll"
import { cx } from "../../design/shared"
import { googleCalendarUrl } from "../../lib/calendar"
import { instant, timeLeft } from "../../lib/dates"
import { Reveal, SectionHead } from "../motion"

export function SaveTheDate({ wedding }: { wedding: Wedding }) {
  const event = wedding.events.find((e) => e.id === wedding.mainEventId) ?? wedding.events[0]
  const [open, setOpen] = useState(false)
  const [drag, setDrag] = useState<number | null>(null)
  const gesture = useRef<{ y: number; from: number; full: number; value: number; moved: boolean } | null>(null)
  const swallowClick = useRef(false)
  const wrap = useRef<HTMLDivElement>(null)

  // Scrolling down to the scroll unrolls it; scrolling back up rolls it again.
  // Only crossing the line counts, so a tap or pull holds until then.
  useEffect(() => {
    let reached = false
    const check = () => {
      const element = wrap.current
      if (!element) return
      // The top edge stays put while the paper grows, so this cannot flicker.
      const now = element.getBoundingClientRect().top < window.innerHeight * 0.55
      if (now === reached || gesture.current) return
      reached = now
      setOpen(now)
    }
    window.addEventListener("scroll", check, { passive: true })
    return () => window.removeEventListener("scroll", check)
  }, [])

  // Pulling the tassel unrolls the parchment under the finger, one to one.
  const down = (e: PointerEvent<HTMLButtonElement>) => {
    const paper = wrap.current?.querySelector<HTMLElement>(".scroll-paper")
    gesture.current = { y: e.clientY, from: open ? 1 : 0, full: (paper?.offsetHeight ?? 300) + 24, value: open ? 1 : 0, moved: false }
    swallowClick.current = false
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  const move = (e: PointerEvent<HTMLButtonElement>) => {
    const g = gesture.current
    if (!g) return
    const dy = e.clientY - g.y
    if (!g.moved && Math.abs(dy) < 6) return
    g.moved = true
    g.value = Math.min(1, Math.max(0, g.from + dy / g.full))
    setDrag(g.value)
  }
  const up = () => {
    const g = gesture.current
    gesture.current = null
    if (!g?.moved) return
    swallowClick.current = true
    setOpen(g.from ? g.value > 0.72 : g.value > 0.22)
    setDrag(null)
  }
  const cancel = () => {
    gesture.current = null
    setDrag(null)
  }
  const click = () => {
    if (swallowClick.current) {
      swallowClick.current = false
      return
    }
    setOpen((value) => !value)
  }

  return (
    <section className="section save" aria-label="Save The Date">
      <SectionHead title="Save The Date" />
      <div ref={wrap} className={cx("save-scroll", open ? "is-open" : "is-closed", drag !== null && "is-dragging")}>
        <ParchmentScroll
          id="nikah-details"
          open={drag ?? (open ? 1 : 0)}
          hidden={!open}
          tassel={
            <button
              type="button"
              className="tassel"
              aria-expanded={open}
              aria-controls="nikah-details"
              aria-label={open ? "Roll up the scroll" : `Unroll the scroll to see the ${event.title} date`}
              onPointerDown={down}
              onPointerMove={move}
              onPointerUp={up}
              onPointerCancel={cancel}
              onClick={click}
            >
              <TasselArt />
            </button>
          }
        >
          <NikahDetails event={event} reception={wedding.events.find((e) => e.id === "reception")} />
        </ParchmentScroll>
      </div>
      <p className="save-hint" aria-hidden="true">
        {open ? "Tap the tassel to roll it up" : "Scroll down, or tap the tassel"}
      </p>

      <Reveal className="save-after">
        <Countdown wedding={wedding} event={event} />
        <div className="actions">
          <a className="button is-solid" href={googleCalendarUrl(wedding, event)} target="_blank" rel="noopener noreferrer">
            <CalendarIcon />
            Add to Google Calendar
          </a>
          <a className="button" href={`/calendar/${event.id}.ics`}>
            <CalendarIcon />
            Add to Apple or Outlook
          </a>
        </div>
      </Reveal>
    </section>
  )
}

function Countdown({ wedding, event }: { wedding: Wedding; event: WeddingEvent }) {
  // The server cannot know the visitor's clock, so numbers appear after mounting.
  const [now, setNow] = useState<number | null>(null)
  useEffect(() => {
    setNow(Date.now())
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [])

  const start = instant(event.start, wedding.utcOffset)
  if (now !== null && now >= start) {
    const over = now >= start + event.durationMinutes * 60_000
    return <p className="countdown-done">{over ? `Alhamdulillah, the ${event.title} has taken place.` : `The ${event.title} is happening now, alhamdulillah.`}</p>
  }
  const left = now === null ? null : timeLeft(start, now)
  const cells = [
    ["days", left?.days],
    ["hours", left?.hours],
    ["minutes", left?.minutes],
    ["seconds", left?.seconds],
  ] as const
  return (
    <div className="countdown" role="timer" aria-label={`Time until the ${event.title}`}>
      {cells.map(([label, value]) => (
        <div key={label}>
          <strong>{value === undefined ? "–" : String(value).padStart(2, "0")}</strong>
          <span>{label}</span>
        </div>
      ))}
    </div>
  )
}

function CalendarIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
      <rect x="2.5" y="4" width="15" height="13.5" rx="2" />
      <path d="M2.5 8.5 H17.5 M6.5 2.5 V5.5 M13.5 2.5 V5.5 M10 11 V15 M8 13 H12" />
    </svg>
  )
}

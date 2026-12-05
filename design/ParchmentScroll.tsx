"use client"

import type { ReactNode } from "react"
import type { WeddingEvent } from "../content/wedding"
import { clockTime, longDate, weekday } from "../lib/dates"
import { starPath } from "./geometry"
import { Star } from "./ornaments"
import { cx } from "./shared"

/** A muted sage tassel on a gold cord. */
export function TasselArt() {
  const strands = Array.from({ length: 19 }, (_, i) => i)
  return (
    <svg className="tassel-art" viewBox="0 0 48 132" width="48" height="132" aria-hidden="true">
      <path d="M24 0 C21 14 27 24 24 40" fill="none" stroke="#B89A65" strokeWidth="1.8" />
      <circle cx="24" cy="46" r="7" fill="#CDB27C" stroke="#8F7245" strokeWidth="0.8" />
      <path d={starPath(24, 46, 4)} fill="#F6EBCF" />
      <path d="M16 62 C16 55 20 52 24 52 C28 52 32 55 32 62 Z" fill="#8F9985" />
      {strands.map((i) => {
        const x = 16 + (i / 18) * 16
        const spread = (i - 9) * 0.85
        return (
          <path
            key={i}
            d={`M${x} 62 C${x} 84 ${x + spread * 0.6} 96 ${x + spread} ${118 + ((i * 7) % 5)}`}
            fill="none"
            stroke={i % 3 === 0 ? "#8C9682" : i % 3 === 1 ? "#A4AD9A" : "#B6BDAD"}
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        )
      })}
      <rect x="15.5" y="61" width="17" height="5" rx="1.5" fill="#CDB27C" />
    </svg>
  )
}

/** What is written on the parchment. */
export function NikahDetails({ event, reception }: { event: WeddingEvent; reception?: WeddingEvent }) {
  return (
    <>
      <Star size={34} />
      <p className="scroll-title">
        <span className="gloss is-gold">{event.title}</span>
      </p>
      <p className="scroll-day">{weekday(event.start)}</p>
      <p className="scroll-date">
        <time dateTime={event.start}>{longDate(event.start)}</time>
      </p>
      {reception && (
        <>
          <p className="scroll-title is-next">
            <span className="gloss is-rose">{reception.title}</span>
          </p>
          <p className="scroll-day">{weekday(reception.start)}</p>
          <p className="scroll-date">
            <time dateTime={reception.start}>{longDate(reception.start)}</time>
          </p>
          <p className="scroll-time">at {clockTime(reception.start)}</p>
          <p className="scroll-venue">{reception.venue}</p>
          {reception.area && <p className="scroll-area">{reception.area}</p>}
        </>
      )}
      <p className="scroll-inshallah">In shaa Allah</p>
    </>
  )
}

export interface ParchmentScrollProps {
  /** 0 rolled … 1 unrolled. */
  open: number
  tassel: ReactNode
  children: ReactNode
  className?: string
  id?: string
  hidden?: boolean
}

export function ParchmentScroll({ open, tassel, children, className, id, hidden }: ParchmentScrollProps) {
  return (
    <div className={cx("scroll", className)}>
      <div className="scroll-rod">
        <i />
        <i />
      </div>
      <div className="scroll-sheet" style={{ gridTemplateRows: `${open}fr` }} id={id} aria-hidden={hidden || undefined}>
        <div className="scroll-clip">
          <div className="scroll-paper">{children}</div>
        </div>
      </div>
      <div className="scroll-roll" />
      <div className="scroll-tassel">{tassel}</div>
    </div>
  )
}

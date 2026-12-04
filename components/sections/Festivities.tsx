"use client"

import { useRef, useState } from "react"
import type { Wedding } from "../../content/wedding"
import { EventCard } from "../../design/EventCard"
import { cx, useAsset } from "../../design/shared"
import { Parallax, prefersReducedMotion, Reveal, SectionHead } from "../motion"

export function Festivities({ wedding }: { wedding: Wedding }) {
  const asset = useAsset()
  const list = useRef<HTMLOListElement>(null)
  const [current, setCurrent] = useState(0)

  /** How far the row must scroll to centre card `i`. */
  const offset = (row: HTMLOListElement, i: number) => {
    const card = row.children[i] as HTMLElement
    return card.offsetLeft + card.offsetWidth / 2 - row.clientWidth / 2
  }
  const track = () => {
    const row = list.current
    if (!row) return
    const distance = wedding.events.map((_, i) => Math.abs(offset(row, i) - row.scrollLeft))
    setCurrent(distance.indexOf(Math.min(...distance)))
  }
  const show = (i: number) => {
    const row = list.current
    row?.scrollTo({ left: offset(row, i), behavior: prefersReducedMotion() ? "auto" : "smooth" })
  }

  return (
    <section className="section festivities" aria-label="The festivities">
      <div className="flora-anchor is-first">
        <Parallax speed={0.11} className="float is-right">
          <img src={asset("art/jasmine.webp")} alt="" loading="lazy" />
        </Parallax>
      </div>
      <SectionHead title="The festivities" />
      <Reveal>
        <ol ref={list} className="event-list" onScroll={track} tabIndex={0} aria-label="Celebrations, scroll sideways">
          {wedding.events.map((event) => (
            <li key={event.id}>
              <EventCard event={event} />
            </li>
          ))}
        </ol>
        <div className="event-dots">
          {wedding.events.map((event, i) => (
            <button
              key={event.id}
              type="button"
              className={cx(i === current && "is-current")}
              aria-label={`Show ${event.title}`}
              aria-current={i === current || undefined}
              onClick={() => show(i)}
            />
          ))}
        </div>
      </Reveal>
      <div className="flora-anchor is-middle">
        <Parallax speed={0.14} className="float is-left">
          <img src={asset("art/jasmine.webp")} alt="" loading="lazy" />
        </Parallax>
      </div>
    </section>
  )
}

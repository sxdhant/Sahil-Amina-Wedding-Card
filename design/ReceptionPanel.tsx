"use client"

import type { Wedding } from "../content/wedding"
import { clockTime, longDate, weekday } from "../lib/dates"
import { Divider } from "./ornaments"
import { cssReveal, cx, useAsset, type Reveal, useImage } from "./shared"

export function ReceptionPanel({ wedding, reveal = cssReveal, className }: { wedding: Wedding; reveal?: Reveal; className?: string }) {
  const asset = useAsset()
  const Img = useImage()
  const event = wedding.events.find((e) => e.id === "reception")
  if (!event) return null
  const { groom, bride } = wedding.couple
  const line = (order: number, name: string) => {
    const r = reveal(order)
    return { className: cx(name, r.className), style: r.style }
  }
  return (
    <div className={cx("reception", className)}>
      <Img className="reception-posy" src={asset("art/posy-blush.webp")} alt="" loading="lazy" />
      <div className="reception-card">
        <h2 {...line(0, "reception-title gold-text")}>Daawat-e-Walima</h2>
        <div {...line(1, "reception-divider")}>
          <Divider />
        </div>
        <p {...line(2, "reception-invite")}>{wedding.reception.invitationLine}</p>
        <p {...line(3, "reception-names")}>
          <span className="together">
            {groom.name} <span>&amp;</span>
          </span>{" "}
          <span className="together">{bride.name}</span>
        </p>
        <p {...line(4, "reception-when")}>
          <time dateTime={event.start}>
            {weekday(event.start)}, {longDate(event.start)}
          </time>
          <br />
          {clockTime(event.start)}
        </p>
        <p {...line(5, "reception-where")}>
          {event.venue}
          {event.area && <br />}
          {event.area && <span className="reception-area">{event.area}</span>}
        </p>
        {wedding.reception.note && <p {...line(6, "reception-note")}>{wedding.reception.note}</p>}
      </div>
      <Img className="reception-rose" src={asset("art/rose.webp")} alt="" loading="lazy" />
      <Img className="reception-jasmine" src={asset("art/jasmine.webp")} alt="" loading="lazy" />
    </div>
  )
}

"use client"

import type { CSSProperties } from "react"
import type { EventId, WeddingEvent } from "../content/wedding"
import { clockTime, dayAndDate } from "../lib/dates"
import { archPath } from "./geometry"
import { EventArt } from "./illustrations"
import { cx, useAsset, useImage } from "./shared"

/** Each celebration has its own colour: card paper, wash behind the drawing, and accent. */
export const EVENT_COLOURS: Record<EventId, { paper: string; wash: string; accent: string }> = {
  haldi: { paper: "#FCF8EC", wash: "#F3E3A9", accent: "#D9BC5C" },
  mehendi: { paper: "#F7F7F1", wash: "#CBD1C1", accent: "#8F9A83" },
  sangeet: { paper: "#FAF4F1", wash: "#E5CBC5", accent: "#AC8994" },
  nikah: { paper: "#FCFAF5", wash: "#EADFC2", accent: "#B89A65" },
  reception: { paper: "#F4ECDE", wash: "#E2D1B1", accent: "#B7A183" },
}

/** Celebrations that show a picture in the arch instead of a line drawing. */
const PICTURES: Partial<Record<EventId, string>> = {
  haldi: "art/haldi-couple.webp",
  nikah: "art/nikah-couple.webp",
  reception: "art/walima-couple.webp",
}

export function EventCard({ event, className, style }: { event: WeddingEvent; className?: string; style?: CSSProperties }) {
  const colour = EVENT_COLOURS[event.id]
  const asset = useAsset()
  const Img = useImage()
  const vars = { "--paper": colour.paper, "--wash": colour.wash, "--accent": colour.accent, ...style } as CSSProperties
  return (
    <article className={cx("event", className)} data-event={event.id} style={vars}>
      <div className="event-crown">
        <svg viewBox="0 0 320 170" aria-hidden="true">
          <path className="event-paper" d={archPath(320, 190, 138, 1)} />
          <path className="event-line" d={archPath(320, 190, 138, 1, true)} />
          <path className="event-wash" d={archPath(320, 190, 130, 22)} />
          <path className="event-line is-inner" d={archPath(320, 190, 134, 8, true)} />
        </svg>
        {PICTURES[event.id] ? <Img className="event-couple" src={asset(PICTURES[event.id]!)} alt="" /> : <EventArt id={event.id} />}
      </div>
      <div className="event-body">
        <h3 className="event-title">{event.title}</h3>
        <p className="event-when">
          <time dateTime={event.start}>{dayAndDate(event.start)}</time>
          {!event.allDay && (
            <>
              <br />
              {event.timeLabel ?? clockTime(event.start)}
            </>
          )}
        </p>
        {(event.venue || event.area) && (
          <p className="event-where">
            {event.venue}
            {event.area && <br />}
            {event.area}
          </p>
        )}
        {event.dressCode && (
          <div className="event-dress">
            <p>
              <span>Dress code</span>
              {event.dressCode}
            </p>
            <ul aria-label="Dress code colours">
              {event.swatches.map((swatch) => (
                <li key={swatch.hex} style={{ background: swatch.hex }}>
                  <span className="sr-only">{swatch.name}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </article>
  )
}

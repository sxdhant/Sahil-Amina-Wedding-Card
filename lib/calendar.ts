import type { Wedding, WeddingEvent } from "../content/wedding"
import { instant } from "./dates"

/** 20261225T110000Z */
const stamp = (ms: number) => new Date(ms).toISOString().replace(/[-:]|\.\d{3}/g, "")

/** An all-day entry takes plain dates; the end date is the following day. */
const day = (start: string, later = 0) =>
  new Date(Date.parse(`${start.slice(0, 10)}T00:00Z`) + later * 86_400_000).toISOString().slice(0, 10).replace(/-/g, "")

const span = (event: WeddingEvent, utcOffset: string) => {
  if (event.allDay) return [day(event.start), day(event.start, 1)] as const
  const begin = instant(event.start, utcOffset)
  return [stamp(begin), stamp(begin + event.durationMinutes * 60_000)] as const
}

const summary = (w: Wedding, event: WeddingEvent) =>
  `${event.title} of ${w.couple.groom.name} and ${w.couple.bride.name}`

const place = (event: WeddingEvent) => [event.venue, event.area].filter(Boolean).join(", ")

export function googleCalendarUrl(w: Wedding, event: WeddingEvent): string {
  const [begin, end] = span(event, w.utcOffset)
  const query = new URLSearchParams({
    action: "TEMPLATE",
    text: summary(w, event),
    dates: `${begin}/${end}`,
    location: place(event),
    details: event.dressCode ? `Dress code: ${event.dressCode}` : "",
  })
  return `https://calendar.google.com/calendar/render?${query}`
}

/** Text values in iCalendar need backslash escapes (RFC 5545 §3.3.11). */
const escapeText = (value: string) =>
  value.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/[,;]/g, "\\$&")

/** Lines longer than 75 octets must be folded with CRLF + space (RFC 5545 §3.1). */
function fold(line: string): string {
  const encoder = new TextEncoder()
  let out = ""
  let width = 0
  for (const char of line) {
    const size = encoder.encode(char).length
    if (width + size > 75) {
      out += "\r\n "
      width = 1
    }
    out += char
    width += size
  }
  return out
}

/** One .ics file holding the given events. */
export function icsFile(w: Wedding, events: WeddingEvent[], now: number): string {
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Wedding Invitation//EN", "CALSCALE:GREGORIAN"]
  for (const event of events) {
    const [begin, end] = span(event, w.utcOffset)
    lines.push(
      "BEGIN:VEVENT",
      `UID:${event.id}-${begin}@wedding-invitation`,
      `DTSTAMP:${stamp(now)}`,
      `DTSTART${event.allDay ? ";VALUE=DATE" : ""}:${begin}`,
      `DTEND${event.allDay ? ";VALUE=DATE" : ""}:${end}`,
      `SUMMARY:${escapeText(summary(w, event))}`,
      `LOCATION:${escapeText(place(event))}`,
      ...(event.dressCode ? [`DESCRIPTION:${escapeText(`Dress code: ${event.dressCode}`)}`] : []),
      "BEGIN:VALARM",
      "TRIGGER:-P1D",
      "ACTION:DISPLAY",
      `DESCRIPTION:${escapeText(summary(w, event))}`,
      "END:VALARM",
      "END:VEVENT",
    )
  }
  lines.push("END:VCALENDAR")
  return lines.map(fold).join("\r\n") + "\r\n"
}

export function mapsUrl(w: Wedding): string {
  if (w.location.mapsUrl) return w.location.mapsUrl
  const query = [w.location.venue, ...w.location.addressLines].join(", ")
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`
}

export const fullAddress = (w: Wedding) => [w.location.venue, ...w.location.addressLines].join(", ")

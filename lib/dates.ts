/**
 * Event times are written as the wall-clock time at the venue. Guests in other
 * time zones must still see that wall-clock time, so formatting never goes
 * through the viewer's own zone.
 */

function wallClock(start: string): Date {
  const [date, time] = start.split("T")
  const [y, m, d] = date.split("-").map(Number)
  const [hh, mm] = time.split(":").map(Number)
  return new Date(Date.UTC(y, m - 1, d, hh, mm))
}

const part = (start: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", ...options }).format(wallClock(start))

export const weekday = (start: string) => part(start, { weekday: "long" })

/** "25 December 2026" */
export const longDate = (start: string) =>
  part(start, { day: "numeric", month: "long", year: "numeric" })

/** "Friday, 25 December" */
export const dayAndDate = (start: string) =>
  `${weekday(start)}, ${part(start, { day: "numeric", month: "long" })}`

/** "4:30 pm" */
export function clockTime(start: string): string {
  const d = wallClock(start)
  const h = d.getUTCHours()
  const m = String(d.getUTCMinutes()).padStart(2, "0")
  return `${h % 12 || 12}:${m} ${h < 12 ? "am" : "pm"}`
}

/** The absolute moment (ms since epoch) of a venue-local time. */
export function instant(start: string, utcOffset: string): number {
  return Date.parse(`${start}:00${utcOffset}`)
}

export interface TimeLeft {
  days: number
  hours: number
  minutes: number
  seconds: number
}

export function timeLeft(target: number, now: number): TimeLeft {
  const total = Math.max(0, Math.floor((target - now) / 1000))
  return {
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
  }
}

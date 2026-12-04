import { getStaticFiles } from "remotion"
import { wedding } from "../content/wedding"

export const FPS = 30
export const WIDTH = 432
export const HEIGHT = 768

/** Frames each celebration and each photograph stay on screen. */
export const PER_EVENT = 114
export const PER_PHOTO = 90
/** The website shows every photograph; the video keeps to the first eight. */
export const MAX_PHOTOS = 8

/** Images directly in public/photos, in the same order as on the website. */
export function videoPhotos(): string[] {
  return getStaticFiles()
    .map((file) => file.name.replace(/\\/g, "/"))
    .filter((name) => /^photos\/[^/]+\.(jpe?g|png|webp|avif)$/i.test(name))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
    .slice(0, MAX_PHOTOS)
}

export interface Span {
  from: number
  length: number
}

/** Where each screen sits, in frames. A length of 0 leaves the screen out. */
export function timeline(photoCount: number) {
  const open: Span = { from: 0, length: 205 }
  // The card is already underneath while the opening dissolves over it.
  let at = open.length - 26
  const next = (length: number): Span => {
    const span = { from: at, length }
    at += length
    return span
  }
  const hasReception = wedding.events.some((event) => event.id === "reception")
  return {
    open,
    invite: next(330),
    save: next(228),
    festivities: next(36 + wedding.events.length * PER_EVENT),
    reception: next(hasReception ? 234 : 0),
    location: next(192),
    closing: next(312),
    total: at,
  }
}

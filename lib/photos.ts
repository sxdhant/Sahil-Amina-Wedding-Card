import { readdirSync } from "node:fs"
import path from "node:path"

const IMAGE = /\.(jpe?g|png|webp|avif)$/i

/** Names of the images in public/photos, in natural order (1, 2, … 10). */
export function listPhotos(): string[] {
  try {
    return readdirSync(path.join(process.cwd(), "public", "photos"))
      .filter((name) => IMAGE.test(name))
      .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
      .map((name) => `/photos/${encodeURIComponent(name)}`)
  } catch {
    return []
  }
}

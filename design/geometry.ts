/** The two shapes the whole invitation is built from: a pointed arch and an eight-point star. */

const n = (v: number) => Math.round(v * 10000) / 10000

/**
 * A pointed Islamic arch with a slight ogee tip, inside a w × h box.
 * `rise` is the height of the curved part. `open` leaves the bottom edge off.
 */
export function archPath(w: number, h: number, rise: number, inset = 0, open = false): string {
  const l = inset
  const r = w - inset
  const top = inset
  const bottom = h - inset
  const half = w / 2 - inset
  const spring = top + rise
  return [
    `M ${n(l)} ${n(bottom)}`,
    `L ${n(l)} ${n(spring)}`,
    `C ${n(l)} ${n(top + rise * 0.52)} ${n(l + half * 0.34)} ${n(top + rise * 0.27)} ${n(l + half * 0.72)} ${n(top + rise * 0.14)}`,
    `C ${n(l + half * 0.89)} ${n(top + rise * 0.08)} ${n(w / 2 - half * 0.045)} ${n(top + rise * 0.045)} ${n(w / 2)} ${n(top)}`,
    `C ${n(w / 2 + half * 0.045)} ${n(top + rise * 0.045)} ${n(r - half * 0.89)} ${n(top + rise * 0.08)} ${n(r - half * 0.72)} ${n(top + rise * 0.14)}`,
    `C ${n(r - half * 0.34)} ${n(top + rise * 0.27)} ${n(r)} ${n(top + rise * 0.52)} ${n(r)} ${n(spring)}`,
    `L ${n(r)} ${n(bottom)}`,
    open ? "" : "Z",
  ].join(" ")
}

/** Eight-point star (two squares laid over each other) as a closed path. */
export function starPath(cx: number, cy: number, outer: number, inner = outer * 0.7654): string {
  const points = Array.from({ length: 16 }, (_, i) => {
    const angle = -Math.PI / 2 + (i * Math.PI) / 8
    const radius = i % 2 ? inner : outer
    return `${n(cx + Math.cos(angle) * radius)} ${n(cy + Math.sin(angle) * radius)}`
  })
  return `M ${points.join(" L ")} Z`
}

const diamondPath = (cx: number, cy: number, r: number) =>
  `M ${n(cx)} ${n(cy - r)} L ${n(cx + r)} ${n(cy)} L ${n(cx)} ${n(cy + r)} L ${n(cx - r)} ${n(cy)} Z`

/**
 * Star-and-diamond lattice openings filling a rectangle, for the jaali lid and
 * for the light it casts.
 */
export function latticeHoles(x: number, y: number, w: number, h: number, columns: number): string {
  const tile = w / columns
  const rows = Math.max(1, Math.round(h / tile))
  const tileY = h / rows
  const size = Math.min(tile, tileY)
  const parts: string[] = []
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < columns; c++) {
      parts.push(starPath(x + (c + 0.5) * tile, y + (r + 0.5) * tileY, size * 0.43))
    }
  }
  for (let r = 1; r < rows; r++) {
    for (let c = 1; c < columns; c++) {
      parts.push(diamondPath(x + c * tile, y + r * tileY, size * 0.19))
    }
  }
  return parts.join(" ")
}

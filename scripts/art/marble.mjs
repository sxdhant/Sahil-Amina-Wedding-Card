/** Warm white marble: soft clouding and a few fine veins. */
import { rng } from "./raster.mjs"

export function marble(width, height, seed) {
  const random = rng(seed)
  const SIZE = 256
  const lattice = Float32Array.from({ length: SIZE * SIZE }, random)
  const noise = (x, y) => {
    const xi = Math.floor(x)
    const yi = Math.floor(y)
    const fx = x - xi
    const fy = y - yi
    const sx = fx * fx * (3 - 2 * fx)
    const sy = fy * fy * (3 - 2 * fy)
    const at = (i, j) => lattice[((j & 255) << 8) | (i & 255)]
    const top = at(xi, yi) + (at(xi + 1, yi) - at(xi, yi)) * sx
    const bottom = at(xi, yi + 1) + (at(xi + 1, yi + 1) - at(xi, yi + 1)) * sx
    return top + (bottom - top) * sy
  }
  const fbm = (x, y, octaves = 5) => {
    let value = 0
    let amplitude = 0.5
    let frequency = 1
    for (let i = 0; i < octaves; i++) {
      value += noise(x * frequency + i * 17.3, y * frequency + i * 9.1) * amplitude
      amplitude *= 0.5
      frequency *= 2.03
    }
    return value
  }
  const data = Buffer.alloc(width * height * 4)
  const blend = (base, tint, t) => base.map((v, i) => v + (tint[i] - v) * t)
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const u = x / width
      const v = y / width
      const wx = fbm(u * 2.2, v * 2.2) - 0.5
      const wy = fbm(u * 2.2 + 31, v * 2.2 + 7) - 0.5
      let color = [243.5, 240, 233.5]
      color = blend(color, [230, 223, 212], Math.max(0, fbm(u * 1.6 + wx * 2, v * 1.6 + wy * 2) - 0.45) * 1.5)
      const major = Math.abs(Math.sin((u * 1.25 + v * 0.62 + wx * 2.3 + wy * 0.9) * Math.PI))
      const strength = 0.35 + 0.65 * fbm(u * 3 + 12, v * 3 + 4)
      color = blend(color, [188, 176, 160], Math.pow(1 - major, 26) * 0.55 * strength)
      color = blend(color, [214, 205, 191], Math.pow(1 - major, 5) * 0.2 * strength)
      const fine = Math.abs(Math.sin((u * 2.7 - v * 1.9 + wy * 4.2) * Math.PI))
      color = blend(color, [196, 178, 148], Math.pow(1 - fine, 42) * 0.34 * fbm(u * 4, v * 4 + 21))
      // Daylight from the upper left.
      const light = 1.022 - 0.05 * Math.hypot(u - 0.2, v * 0.55 - 0.15)
      const grain = (random() - 0.5) * 2.2
      const o = (y * width + x) * 4
      for (let k = 0; k < 3; k++) data[o + k] = Math.max(0, Math.min(255, Math.round(color[k] * light + grain)))
      data[o + 3] = 255
    }
  }
  return { data, width, height }
}

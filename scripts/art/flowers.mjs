/** Botanical shapes: white roses, jasmine, baby's breath, sage leaves, eucalyptus. */
import { place, placeAll, surface } from "./raster.mjs"

const TAU = Math.PI * 2
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t)
const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v))

export const ROSE_WHITE = { tip: [0.992, 0.98, 0.955], heart: [0.99, 0.935, 0.815], base: [0.95, 0.915, 0.76] }
export const ROSE_BLUSH = { tip: [0.915, 0.805, 0.765], heart: [0.845, 0.66, 0.62], base: [0.88, 0.76, 0.66] }

/**
 * One rose petal. It grows from the flower's axis: `tilt` is its angle above the
 * ground at the base, `curl` how far the tip rolls back out, and the width is
 * wrapped around the axis so the inner petals cup each other.
 */
function petal({ theta, tilt, curl, length, width, base, z, cup, palette, depth, ruffle, phase }) {
  const STEPS = 24
  const radius = [base]
  const heights = [z]
  for (let i = 1; i <= STEPS; i++) {
    const t = (i - 0.5) / STEPS
    const angle = tilt - curl * t * t * t
    radius.push(radius[i - 1] + (length / STEPS) * Math.cos(angle))
    heights.push(heights[i - 1] + (length / STEPS) * Math.sin(angle))
  }
  const sample = (list, u) => {
    const f = clamp(u) * STEPS
    const i = Math.min(STEPS - 1, Math.floor(f))
    return list[i] + (list[i + 1] - list[i]) * (f - i)
  }
  return surface(22, 22, (u, v) => {
    const rise = Math.pow(clamp(u / 0.6), 0.55)
    const top = u > 0.52 ? Math.sqrt(Math.max(0, 1 - Math.pow((u - 0.52) / 0.485, 2.6))) : 1
    const half = (width / 2) * (0.16 + 0.84 * rise) * top
    const reach = u * (1 - 0.042 * Math.exp(-v * v * 14) * u ** 6)
    const r = sample(radius, reach)
    const around = clamp((v * half) / Math.max(r, width * 0.36), -2.4, 2.4)
    const lift = cup * v * v * half + ruffle * Math.sin(v * 5.5 + phase) * u ** 3
    const h = sample(heights, reach) + lift
    const rr = Math.max(0.001, r - cup * v * v * half * 0.35)

    let color = mix(palette.base, mix(palette.heart, palette.tip, depth), clamp(u * 2.1))
    const edge = clamp((Math.abs(v) - 0.72) / 0.28) * 0.5 + clamp((u - 0.86) / 0.14) * 0.5
    color = mix(color, [1, 0.992, 0.975], edge * 0.55 * depth)
    const vein = 1 - 0.018 * Math.max(0, Math.sin(v * 24 + Math.sin(u * 7 + phase) * 1.4)) * u
    return [rr * Math.cos(theta + around), rr * Math.sin(theta + around), h, color[0] * vein, color[1] * vein, color[2] * vein]
  })
}

/** A garden rose of radius ~1, facing up. */
export function rose(random, palette = ROSE_WHITE) {
  const jitter = (amount) => (random() - 0.5) * 2 * amount
  const meshes = []
  const ring = (count, offset, spec) => {
    for (let i = 0; i < count; i++) {
      meshes.push(
        petal({
          theta: offset + (i / count) * TAU + jitter(0.17),
          tilt: spec.tilt + jitter(0.07),
          curl: spec.curl + jitter(0.12),
          length: spec.length * (1 + jitter(0.07)),
          width: spec.width * (1 + jitter(0.07)),
          base: spec.base,
          z: spec.z + jitter(0.012),
          cup: spec.cup,
          depth: spec.depth,
          ruffle: spec.ruffle,
          phase: random() * TAU,
          palette,
        }),
      )
    }
  }
  const spin = random() * TAU
  ring(5, spin, { tilt: 0.3, curl: 0.62, length: 1.02, width: 1.18, base: 0.07, z: 0, cup: 0.22, depth: 1, ruffle: 0.028 })
  ring(5, spin + 0.63, { tilt: 0.62, curl: 0.66, length: 0.9, width: 1.02, base: 0.07, z: 0.04, cup: 0.26, depth: 0.88, ruffle: 0.024 })
  ring(5, spin + 0.18, { tilt: 0.98, curl: 0.58, length: 0.76, width: 0.86, base: 0.07, z: 0.08, cup: 0.26, depth: 0.66, ruffle: 0.018 })
  ring(4, spin + 1.1, { tilt: 1.27, curl: 0.3, length: 0.62, width: 0.68, base: 0.11, z: 0.12, cup: 0.22, depth: 0.45, ruffle: 0.012 })

  // A closed core so nothing shows through the middle.
  meshes.push(
    surface(8, 14, (u, v) => {
      const a = u * Math.PI * 0.5
      const b = v * Math.PI
      return [Math.sin(a) * Math.cos(b) * 0.14, Math.sin(a) * Math.sin(b) * 0.14, 0.12 + Math.cos(a) * 0.26, ...palette.heart]
    }),
  )

  // The wound heart: smaller petals a golden angle apart, closing inwards.
  const inner = 11
  for (let i = 0; i < inner; i++) {
    const f = i / inner
    meshes.push(
      petal({
        theta: spin + i * 2.399963,
        tilt: 1.4 + 0.12 * f + jitter(0.05),
        curl: -0.18 - 0.5 * f,
        length: 0.58 - 0.24 * f,
        width: 0.58 - 0.22 * f,
        base: 0.17 * (1 - f) + 0.025,
        z: 0.15 + 0.07 * f,
        cup: 0.18,
        depth: 0.34 - 0.3 * f,
        ruffle: 0.008,
        phase: random() * TAU,
        palette,
      }),
    )
  }
  return meshes
}

/** A leaf from the origin along +x. */
export function leaf(random, { length = 1, width = 0.52, color = [0.635, 0.69, 0.56], fold = 0.22 } = {}) {
  const phase = random() * TAU
  const sag = 0.1 + random() * 0.12
  return surface(34, 14, (u, v) => {
    const half = (width / 2) * Math.pow(Math.sin(Math.PI * Math.pow(clamp(u * 0.985 + 0.008), 0.78)), 0.9) * (1 - 0.045 * Math.abs(Math.sin(u * 46)) * Math.abs(v) ** 4)
    const z = Math.abs(v) * half * fold - sag * u * u * length + 0.02 * Math.sin(u * 9 + phase) * Math.abs(v)
    const rib = Math.abs(v) < 0.08 ? 1.16 : 1
    const veins = Math.sin((u - Math.abs(v) * 0.22) * 40) > 0.9 ? 1.07 : 1
    const tone = (0.9 + 0.16 * u) * rib * veins * (v > 0 ? 1.04 : 0.97)
    return [u * length, v * half, z, color[0] * tone, color[1] * tone, color[2] * tone]
  })
}

/** A tapering stem along a quadratic curve. */
export function stem(from, via, to, radius = 0.025, color = [0.55, 0.57, 0.42]) {
  const point = (t) => from.map((a, i) => (1 - t) * (1 - t) * a + 2 * (1 - t) * t * via[i] + t * t * to[i])
  return surface(18, 6, (u, v) => {
    const p = point(u)
    const q = point(Math.min(1, u + 0.01))
    const o = point(Math.max(0, u - 0.01))
    const dx = q[0] - o[0]
    const dy = q[1] - o[1]
    const l = Math.hypot(dx, dy) || 1
    const a = v * Math.PI
    const r = radius * (1 - 0.5 * u)
    return [p[0] + (-dy / l) * Math.sin(a) * r, p[1] + (dx / l) * Math.sin(a) * r, p[2] + Math.cos(a) * r, ...color]
  })
}

function bead(center, radius, color, stretch = 1, heading = 0) {
  return place(
    surface(8, 10, (u, v) => {
      const a = u * Math.PI
      const b = v * Math.PI
      return [Math.cos(a) * radius * stretch, Math.sin(a) * Math.cos(b) * radius, Math.sin(a) * Math.sin(b) * radius, ...color]
    }),
    { at: center, rz: heading },
  )
}

/** A five-petalled jasmine blossom of radius ~1. */
export function jasmine(random, { petals = 5, white = [0.99, 0.98, 0.955] } = {}) {
  const meshes = []
  const spin = random() * TAU
  for (let i = 0; i < petals; i++) {
    const theta = spin + (i / petals) * TAU
    const twist = 0.1 + random() * 0.06
    const shape = surface(14, 10, (u, v) => {
      const half = 0.31 * Math.pow(Math.sin(Math.PI * clamp(u * 0.9 + 0.04)), 0.65) * (u > 0.9 ? Math.sqrt(clamp((1 - u) / 0.1)) * 0.9 + 0.1 : 1)
      const z = 0.13 + 0.22 * u * u - 0.05 * u + Math.abs(v) * half * 0.35 + v * half * twist * 2
      const warm = clamp(1 - u * 2.6)
      const color = mix(white, [0.95, 0.9, 0.66], warm)
      return [u * Math.cos(theta) - v * half * Math.sin(theta), u * Math.sin(theta) + v * half * Math.cos(theta), z, ...color]
    })
    meshes.push(shape)
  }
  meshes.push(bead([0, 0, 0.19], 0.1, [0.9, 0.8, 0.45]))
  return meshes
}

export function jasmineBud(from, heading, size) {
  const tip = [from[0] + Math.cos(heading) * size, from[1] + Math.sin(heading) * size, from[2] + size * 0.1]
  return [
    stem(from, [(from[0] + tip[0]) / 2, (from[1] + tip[1]) / 2, from[2]], tip, size * 0.07),
    bead(tip, size * 0.17, [0.975, 0.955, 0.915], 2.1, heading),
  ]
}

/** Baby's breath: a fine branching spray from the origin along +x. */
export function babysBreath(random, size = 2) {
  const meshes = []
  const blossom = (at, r) => {
    meshes.push(...placeAll(jasmine(random, { petals: 5, white: [0.975, 0.965, 0.94] }), { at, s: r, rx: (random() - 0.5) * 1.1, ry: (random() - 0.5) * 1.1 }))
  }
  const branch = (from, heading, length, level) => {
    const to = [from[0] + Math.cos(heading) * length, from[1] + Math.sin(heading) * length, from[2] + (random() - 0.3) * length * 0.35]
    const bend = (random() - 0.5) * length * 0.35
    const via = [(from[0] + to[0]) / 2 - Math.sin(heading) * bend, (from[1] + to[1]) / 2 + Math.cos(heading) * bend, (from[2] + to[2]) / 2 + 0.05]
    meshes.push(stem(from, via, to, 0.008 + level * 0.005, [0.6, 0.62, 0.48]))
    if (level === 0) {
      blossom(to, size * (0.03 + random() * 0.018))
      return
    }
    const forks = level > 1 ? 3 : 3 + Math.floor(random() * 2)
    for (let i = 0; i < forks; i++) {
      branch(to, heading + (i / (forks - 1) - 0.5) * 1.7 + (random() - 0.5) * 0.35, length * (0.52 + random() * 0.18), level - 1)
    }
  }
  branch([0, 0, 0.1], 0, size * 0.5, 3)
  return meshes
}

/** Silver-dollar eucalyptus: round grey-sage leaves alternating along a stem. */
export function eucalyptus(random, length = 3) {
  const meshes = []
  const bend = (random() - 0.5) * length * 0.4
  const at = (t) => [t * length, 4 * t * (1 - t) * bend, 0.12 + Math.sin(t * Math.PI) * 0.1]
  meshes.push(stem(at(0), [length * 0.45, bend * 1.75, 0.26], at(0.9), 0.024, [0.62, 0.61, 0.49]))
  const count = 9
  for (let i = 0; i < count; i++) {
    const t = 0.12 + (i / count) * 0.9
    const side = i % 2 ? 1 : -1
    const size = length * 0.138 * (1.15 - t * 0.6) * (0.85 + random() * 0.3)
    const tone = 0.93 + random() * 0.14
    const disc = surface(16, 14, (u, v) => {
      const half = Math.sqrt(Math.max(0, 1 - (2 * u - 1) ** 2)) * 0.52
      const rib = Math.abs(v) < 0.07 ? 1.08 : Math.sin((u - Math.abs(v) * 0.3) * 24) > 0.88 ? 1.035 : 1
      const rim = 1 + 0.07 * Math.max(0, Math.abs(v) - 0.8) * 5
      const shade = tone * rib * rim * (0.93 + 0.12 * u)
      return [u, v * half, v * v * half * 0.42, 0.73 * shade, 0.775 * shade, 0.69 * shade]
    })
    meshes.push(
      place(disc, { at: at(Math.min(1, t)), s: size, rz: side * (1.05 + random() * 0.4), rx: (random() - 0.5) * 0.8, ry: -0.12 - random() * 0.2 }),
    )
  }
  return meshes
}

/**
 * Renders the floral and marble artwork into public/art.
 *   npm run art              all pieces
 *   npm run art -- rose      only pieces whose name contains "rose"
 */
import { mkdir } from "node:fs/promises"
import path from "node:path"
import { fileURLToPath } from "node:url"
import sharp from "sharp"
import { ROSE_BLUSH, ROSE_WHITE, babysBreath, eucalyptus, jasmine, jasmineBud, leaf, rose } from "./flowers.mjs"
import { placeAll, place, render, rng } from "./raster.mjs"
import { marble } from "./marble.mjs"

const OUT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../public/art")
const TAU = Math.PI * 2

function arrangement(seed) {
  const random = rng(seed)
  const meshes = []
  const add = {
    rose: (x, y, size, z = 0.35, palette = ROSE_WHITE, tilt = [0, 0]) =>
      meshes.push(...placeAll(rose(random, palette), { at: [x, y, z], s: size, rx: tilt[0], ry: tilt[1], rz: random() * TAU })),
    leaf: (x, y, heading, length, z = 0.18) =>
      meshes.push(place(leaf(random, { length, width: length * 0.5 }), { at: [x, y, z], rz: heading, rx: (random() - 0.5) * 0.5 })),
    eucalyptus: (x, y, heading, length, z = 0.05) =>
      meshes.push(...placeAll(eucalyptus(random, length), { at: [x, y, z], rz: heading })),
    breath: (x, y, heading, size, z = 0.3) =>
      meshes.push(...placeAll(babysBreath(random, size), { at: [x, y, z], rz: heading })),
    jasmine: (x, y, size, z = 0.6) =>
      meshes.push(...placeAll(jasmine(random), { at: [x, y, z], s: size, rx: (random() - 0.5) * 0.7, ry: (random() - 0.5) * 0.7 })),
    bud: (x, y, heading, size, z = 0.45) => meshes.push(...jasmineBud([x, y, z], heading, size)),
  }
  return { meshes, add }
}

/** A corner spray: dense towards the lower left, trailing up and to the right. */
function cornerLowerLeft() {
  const { meshes, add } = arrangement(11)
  add.eucalyptus(-2.2, -1.9, 1.5, 5.6)
  add.eucalyptus(-2.0, -2.4, 0.08, 5.8)
  add.eucalyptus(-2.4, -1.4, 0.82, 4.4)
  add.breath(-1.6, -0.6, 1.9, 3.2)
  add.breath(-0.4, -2.2, -0.25, 3.0)
  add.breath(-0.8, -0.8, 0.75, 3.1, 0.5)
  add.leaf(-1.9, -0.9, 2.15, 2.1)
  add.leaf(-0.7, -2.2, -0.55, 2.2)
  add.leaf(-0.6, -0.9, 0.55, 2.3, 0.1)
  add.leaf(-2.4, -2.0, 3.0, 1.8)
  add.rose(-1.9, -1.75, 1.62, 0.42, ROSE_WHITE, [-0.12, 0.14])
  add.rose(0.28, -2.35, 1.1, 0.34, ROSE_WHITE, [0.22, -0.16])
  add.rose(-2.4, 0.35, 0.98, 0.26, ROSE_WHITE, [-0.2, -0.2])
  add.jasmine(-0.35, -0.55, 0.36, 1.0)
  add.jasmine(0.35, -0.95, 0.27, 0.8)
  add.jasmine(-0.85, 0.1, 0.25, 0.75)
  add.jasmine(1.55, -1.75, 0.3, 0.55)
  add.jasmine(-2.85, 1.55, 0.26, 0.5)
  add.jasmine(-1.35, 1.05, 0.2, 0.5)
  add.bud(0.2, -0.7, 0.55, 0.7)
  add.bud(-1.0, 0.15, 1.45, 0.65)
  add.bud(1.5, -1.8, 0.1, 0.6)
  return meshes
}

/** Its partner for the opposite corner: lighter, with more jasmine. */
function cornerUpperRight() {
  const { meshes, add } = arrangement(29)
  add.eucalyptus(2.2, 2.1, Math.PI + 0.06, 5.2)
  add.eucalyptus(2.4, 1.8, -1.62, 5.0)
  add.breath(1.2, 1.7, 3.5, 3.0)
  add.breath(2.1, 0.5, -2.05, 3.0)
  add.leaf(1.5, 1.9, 2.75, 2.2)
  add.leaf(2.4, 0.8, -1.05, 2.0)
  add.leaf(1.3, 1.1, -2.5, 1.9, 0.1)
  add.rose(1.85, 1.75, 1.45, 0.42, ROSE_WHITE, [0.14, -0.14])
  add.rose(0.0, 2.55, 0.86, 0.3, ROSE_WHITE, [-0.18, 0.2])
  add.jasmine(2.5, 0.05, 0.4, 0.8)
  add.jasmine(1.8, -0.5, 0.28, 0.6)
  add.jasmine(0.55, 1.25, 0.33, 0.95)
  add.jasmine(-0.25, 1.35, 0.23, 0.6)
  add.jasmine(-1.35, 2.2, 0.27, 0.5)
  add.jasmine(2.75, -1.35, 0.22, 0.5)
  add.bud(0.7, 1.15, 3.9, 0.7)
  add.bud(1.9, -0.35, -1.9, 0.65)
  add.bud(-0.9, 2.1, 3.3, 0.6)
  return meshes
}

function blushPosy() {
  const { meshes, add } = arrangement(47)
  add.eucalyptus(0, 0, 2.75, 4.4)
  add.eucalyptus(0, 0, -0.38, 4.2)
  add.breath(0, 0.1, 2.2, 3.0)
  add.breath(0.2, -0.1, 0.55, 3.1)
  add.leaf(-0.5, -0.4, 3.6, 2.2)
  add.leaf(0.6, -0.3, -0.45, 2.3)
  add.leaf(0.1, 0.6, 1.4, 1.8)
  add.rose(-0.55, 0.05, 1.5, 0.45, ROSE_BLUSH, [-0.1, 0.18])
  add.rose(1.4, 0.15, 1.12, 0.36, ROSE_WHITE, [0.12, -0.2])
  add.rose(-2.05, -0.45, 0.82, 0.3, ROSE_WHITE, [0.1, 0.25])
  add.jasmine(0.55, 1.25, 0.28, 0.8)
  add.jasmine(0.4, -1.25, 0.32, 0.8)
  add.jasmine(2.55, -0.55, 0.22, 0.55)
  add.bud(0.8, 1.3, 0.8, 0.65)
  return meshes
}

function singleRose() {
  const { meshes, add } = arrangement(5)
  add.leaf(0.2, -0.3, -0.7, 2.5, 0.1)
  add.leaf(-0.2, -0.1, 2.7, 2.2, 0.1)
  add.leaf(-0.1, -0.4, 3.9, 1.7)
  add.breath(0, 0, 1.1, 2.1, 0.15)
  add.rose(0, 0, 1.75, 0.35)
  return meshes
}

function jasmineSprig() {
  const { meshes, add } = arrangement(61)
  add.eucalyptus(-1.8, -0.5, 0.2, 3.6)
  add.breath(-1.4, -0.2, 0.55, 2.4)
  add.jasmine(-0.2, 0.1, 0.62, 0.6)
  add.jasmine(0.9, -0.45, 0.46, 0.5)
  add.jasmine(-1.15, -0.45, 0.4, 0.45)
  add.jasmine(0.75, 0.8, 0.34, 0.55)
  add.bud(0.1, 0.2, 0.55, 1.1)
  add.bud(-0.6, -0.1, 2.2, 0.8)
  return meshes
}

const webp = (image, name, quality = 84) =>
  sharp(image.data, { raw: { width: image.width, height: image.height, channels: 4 } })
    .webp({ quality, alphaQuality: 88, effort: 5 })
    .toFile(path.join(OUT, `${name}.webp`))

const pieces = {
  "corner-bl": () => webp(render(cornerLowerLeft(), { width: 880, height: 880, view: 8.8 }), "corner-bl"),
  "corner-tr": () => webp(render(cornerUpperRight(), { width: 880, height: 880, view: 8.8 }), "corner-tr"),
  "posy-blush": () => webp(render(blushPosy(), { width: 960, height: 640, view: 9.4 }), "posy-blush"),
  rose: () => webp(render(singleRose(), { width: 560, height: 560, view: 5.6 }), "rose"),
  jasmine: () => webp(render(jasmineSprig(), { width: 560, height: 480, view: 5.6 }), "jasmine"),
  marble: () => webp(marble(900, 1600, 3), "marble", 78),
  // Stands in for Photo #1 until one is added: a soft, out-of-focus floral still life.
  backdrop: async () => {
    const width = 540
    const height = 960
    const base = marble(width, height, 8)
    const flowers = render(
      [
        ...placeAll(cornerUpperRight(), { at: [0.2, 3.4, 0], s: 1 }),
        ...placeAll(cornerLowerLeft(), { at: [-0.3, -3.6, 0], s: 1 }),
        ...placeAll(blushPosy(), { at: [1.9, -0.4, 0], s: 0.55 }),
      ],
      { width, height, view: 7.6, ss: 1 },
    )
    // Two passes: sharp composites after blurring within a single pipeline.
    const still = await sharp(base.data, { raw: { width, height, channels: 4 } })
      .composite([{ input: flowers.data, raw: { width, height, channels: 4 } }])
      .png()
      .toBuffer()
    await sharp(still)
      .blur(4)
      .webp({ quality: 76 })
      .toFile(path.join(OUT, "backdrop.webp"))
  },
}

await mkdir(OUT, { recursive: true })
const wanted = process.argv.slice(2)
for (const [name, make] of Object.entries(pieces)) {
  if (wanted.length && !wanted.some((w) => name.includes(w))) continue
  const started = Date.now()
  await make()
  console.log(`${name.padEnd(12)} ${((Date.now() - started) / 1000).toFixed(1)}s`)
}

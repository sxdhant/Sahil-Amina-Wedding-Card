/**
 * The website moves things with CSS transitions. A video is drawn one frame at
 * a time, so here every movement is worked out from the frame number.
 */
import type { ReactNode } from "react"
import { Easing, random, useCurrentFrame } from "remotion"
import { Divider } from "../design/ornaments"
import { cx, type Reveal } from "../design/shared"
import { FPS, HEIGHT, WIDTH } from "./timeline"

export const soft = Easing.bezier(0.25, 0.1, 0.25, 1)
export const glide = Easing.bezier(0.45, 0, 0.2, 1)

/** 0 until `from`, 1 after `from + length`, eased in between. */
export const ramp = (frame: number, from: number, length: number, easing: (t: number) => number = soft) =>
  easing(Math.min(1, Math.max(0, (frame - from) / length)))

/** The staggered reveal of the shared compositions; `startOf` gives each element's frame. */
export const revealAt =
  (frame: number, startOf: (order: number) => number, length = 32, rise = 7): Reveal =>
  (order) => {
    const p = ramp(frame, startOf(order), length)
    return { className: "v-rv", style: { opacity: p, translate: `0 ${(1 - p) * rise}px` } }
  }

/** One full screen. It rises out of ivory and settles back into it. */
export function Screen({
  length,
  fadeIn = 14,
  fadeOut = 12,
  className,
  children,
}: {
  length: number
  fadeIn?: number
  fadeOut?: number
  className?: string
  children: ReactNode
}) {
  const frame = useCurrentFrame()
  const arriving = fadeIn ? ramp(frame, 0, fadeIn) : 1
  const leaving = fadeOut ? ramp(frame, length - fadeOut, fadeOut) : 0
  return (
    <div className={cx("frame v-frame", className)} style={{ opacity: arriving * (1 - leaving) }}>
      {children}
    </div>
  )
}

/** A section title with its hairline drawing outwards from the star. */
export function Heading({ title, at = 6 }: { title: string; at?: number }) {
  const frame = useCurrentFrame()
  const p = ramp(frame, at, 28)
  return (
    <header className="section-head" style={{ opacity: p, translate: `0 ${(1 - p) * 10}px` }}>
      <h2 className="section-title">{title}</h2>
      <Divider draw={ramp(frame, at + 8, 48, glide)} />
    </header>
  )
}

/** A few gold motes rising slowly, always behind the lettering. */
export function Motes({ count = 18, seed }: { count?: number; seed: string }) {
  const seconds = useCurrentFrame() / FPS
  return (
    <svg className="v-motes" viewBox={`0 0 ${WIDTH} ${HEIGHT}`} aria-hidden="true">
      {Array.from({ length: count }, (_, i) => {
        const roll = (key: string) => random(`${seed}-${key}-${i}`)
        const speed = 0.008 + roll("speed") * 0.016
        const phase = roll("phase") * Math.PI * 2
        const y = ((((roll("y") - speed * seconds) % 1.04) + 1.04) % 1.04) - 0.02
        const x = roll("x") * WIDTH + Math.sin(seconds / 2.6 + phase) * 7
        const alpha = 0.22 + 0.32 * (0.5 + 0.5 * Math.sin(seconds / 1.3 + phase * 3))
        return <circle key={i} cx={x} cy={y * HEIGHT} r={0.6 + roll("r") * 1.3} fill={`rgba(184, 148, 86, ${alpha})`} />
      })}
    </svg>
  )
}

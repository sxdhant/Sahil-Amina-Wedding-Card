"use client"

import type { CSSProperties } from "react"
import type { Wedding } from "../../content/wedding"
import { ClosingScene } from "../../design/ClosingScene"
import { cx } from "../../design/shared"
import { Motes, useSeen } from "../motion"

/** [left %, size px, fall seconds, delay seconds, sideways drift px] */
const PETALS = [
  [6, 14, 11, 0, 40], [17, 10, 14, 5, -30], [29, 12, 12, 2.5, 26], [41, 9, 15, 8, -40],
  [54, 13, 13, 1, 34], [66, 10, 11.5, 6.5, -24], [77, 15, 14.5, 3.5, 30], [88, 11, 12.5, 9, -36],
  [95, 9, 16, 4.5, -44], [35, 11, 17, 11, 38],
]

/** [left %, top %, size px, delay seconds] */
const STARS = [
  [12, 24, 14, 0], [86, 21, 11, 0.8], [7, 47, 10, 1.6], [92, 43, 15, 2.3], [15, 68, 12, 1.1],
  [84, 66, 10, 0.4], [30, 14, 9, 2], [70, 13, 12, 1.4], [50, 91, 11, 2.7], [93, 80, 9, 1.9],
]

/** Fairy lights: two shallow swags across the top, as [x, y] in a 360 × 70 box. */
const BULBS = [
  [14, 14], [42, 29], [72, 38], [104, 40], [136, 33], [164, 20],
  [196, 20], [224, 33], [256, 40], [288, 38], [318, 29], [346, 14],
]

export function Closing({ wedding }: { wedding: Wedding }) {
  const [ref, seen] = useSeen<HTMLElement>(0.35)
  return (
    <section ref={ref} className={cx("closing-section", seen && "is-in")} aria-label="Closing">
      <ClosingScene wedding={wedding}>
        <div className="closing-decor" aria-hidden="true">
          <svg className="closing-lights" viewBox="0 0 360 70">
            <path d="M0 2Q90 74 180 8Q270 74 360 2" />
            {BULBS.map(([x, y], i) => (
              <g key={x} style={{ "--n": i % 3 } as CSSProperties}>
                <circle className="halo" cx={x} cy={y + 6} r="8" />
                <circle className="bulb" cx={x} cy={y + 5} r="2.8" />
              </g>
            ))}
          </svg>
          {STARS.map(([left, top, size, delay]) => (
            <i
              key={`${left}-${top}`}
              className="closing-star"
              style={{ left: `${left}%`, top: `${top}%`, width: size, height: size, animationDelay: `${delay}s` }}
            />
          ))}
          {PETALS.map(([left, size, duration, delay, drift]) => (
            <i
              key={left}
              className="closing-petal"
              style={
                {
                  left: `${left}%`,
                  width: size,
                  height: size * 1.25,
                  animationDuration: `${duration}s`,
                  animationDelay: `${delay}s`,
                  "--drift": `${drift}px`,
                } as CSSProperties
              }
            />
          ))}
        </div>
        <Motes count={30} />
      </ClosingScene>
    </section>
  )
}

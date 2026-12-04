"use client"

import { useId, type CSSProperties, type ReactNode } from "react"
import type { Wedding } from "../content/wedding"
import { starPath } from "./geometry"
import { cx } from "./shared"

const GOLD = "#B89A65"
const ROUTE = "M 44 206 C 72 204 98 196 112 178 C 126 160 118 138 134 124 C 152 108 186 126 214 116 C 232 110 246 104 252 92"
const ROADS = [
  "M -10 188 C 70 182 130 168 190 176 C 250 184 300 168 352 158",
  "M 96 -10 C 104 50 132 90 126 140 C 122 180 104 214 112 262",
  "M -10 82 C 50 96 100 134 160 122 C 220 110 270 60 352 54",
  "M 214 -10 C 220 40 204 84 224 130 C 240 168 276 200 270 262",
]

/** An illustrated route: a picture of arriving, not a navigational map. */
export function RouteMap({ draw }: { draw?: number }) {
  const id = useId()
  const style: CSSProperties | undefined = draw === undefined ? undefined : { strokeDashoffset: 1 - draw }
  return (
    <svg className="route-map" viewBox="0 0 340 250" aria-hidden="true">
      <defs>
        <mask id={id} maskUnits="userSpaceOnUse" x="0" y="0" width="340" height="250">
          <path className="draw route-reveal" pathLength={1} d={ROUTE} fill="none" stroke="#fff" strokeWidth="12" style={style} />
        </mask>
      </defs>
      <path d="M248 118 C 270 100 320 106 330 130 C 338 150 300 156 282 150 C 262 146 236 132 248 118 Z" fill="#E4E7DC" />
      {ROADS.map((d) => (
        <path key={d} d={d} fill="none" stroke="#D8C59C" strokeWidth="11" />
      ))}
      {ROADS.map((d) => (
        <path key={d} d={d} fill="none" stroke="#FCFAF5" strokeWidth="9" />
      ))}
      <g fill="none" stroke={GOLD} strokeWidth="1" strokeLinejoin="round" strokeLinecap="round">
        {/* a masjid with its dome and minaret */}
        <path d="M20 66 L 20 44 L 62 44 L 62 66 Z M 24 44 C 24 32 34 30 41 20 C 48 30 58 32 58 44 M 41 20 L 41 14" fill="#F4ECDB" />
        <path d="M68 66 L 68 28 L 76 28 L 76 66 M 66 28 L 78 28 M 68 28 C 68 22 70 20 72 15 C 74 20 76 22 76 28" fill="#F4ECDB" />
        <path d="M36 66 L 36 57 C 36 52 39 51 41 48 C 43 51 46 52 46 57 L 46 66" />
        <path d="M43 7 C 38 6 36 13 42 14 C 38 15 34 12 35 9 C 36 5 40 5 43 7 Z" fill={GOLD} stroke="none" />
        {/* houses and courtyards */}
        <path d="M146 34 L 180 34 L 180 62 L 146 62 Z M 146 34 L 163 22 L 180 34 M 158 62 L 158 50 L 168 50 L 168 62" />
        <path d="M168 78 L 194 78 L 194 94 L 168 94 Z" />
        <path d="M246 20 L 292 20 L 292 40 L 246 40 Z M 258 20 L 258 40 M 280 20 L 280 40" />
        <path d="M156 196 L 196 200 L 194 226 L 154 222 Z M 206 202 L 232 205 L 230 224 L 204 221 Z" />
        <path d="M24 124 L 58 130 L 54 160 L 20 154 Z M 32 134 L 48 137 L 46 150 L 30 147 Z" />
        <path d="M296 190 L 322 186 L 326 216 L 300 220 Z" />
      </g>
      <g fill="#D3D8C8" stroke="#8F9A83" strokeWidth="0.9">
        {[
          [264, 132, 7], [282, 124, 9], [300, 136, 6.5], [314, 126, 5], [70, 226, 6], [82, 234, 5], [196, 52, 5], [20, 210, 4.5],
        ].map(([x, y, r]) => (
          <path key={`${x}-${y}`} d={starPath(x, y, r)} />
        ))}
      </g>

      <g mask={`url(#${id})`}>
        <path d={ROUTE} fill="none" stroke="#85927A" strokeWidth="3" strokeDasharray="1 8" strokeLinecap="round" />
      </g>
      <circle cx="44" cy="206" r="8" fill="#FCFAF5" stroke="#85927A" strokeWidth="1.4" />
      <circle cx="44" cy="206" r="3" fill="#85927A" />
      <ellipse cx="252" cy="93" rx="10" ry="3" fill="#554B42" opacity="0.16" />
      <g className="route-pin">
        <path d="M252 92 C 246 80 234 72 234 60 C 234 49 242 42 252 42 C 262 42 270 49 270 60 C 270 72 258 80 252 92 Z" fill="#F3E7CB" stroke="#8F7343" strokeWidth="1.4" />
        <path d={starPath(252, 60, 9)} fill="#B89A65" />
        <circle cx="252" cy="60" r="2.6" fill="#FCFAF5" />
      </g>
    </svg>
  )
}

export function RouteCard({ wedding, draw, children, className }: { wedding: Wedding; draw?: number; children?: ReactNode; className?: string }) {
  return (
    <div className={cx("route", className)}>
      <RouteMap draw={draw} />
      <div className="route-text">
        <p className="route-for">Walima venue</p>
        <p className="route-venue">{wedding.location.venue}</p>
        <address>
          {wedding.location.addressLines.map((line) => (
            <span key={line}>{line}</span>
          ))}
        </address>
        {children}
      </div>
    </div>
  )
}

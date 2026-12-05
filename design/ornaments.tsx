"use client"

import { useId, type CSSProperties } from "react"
import { starPath } from "./geometry"
import { BISMILLAH, cx } from "./shared"

export function Star({ size = 22, className }: { size?: number; className?: string }) {
  return (
    <svg className={cx("star", className)} width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <path d={starPath(20, 20, 18)} fill="none" stroke="currentColor" strokeWidth="1.4" />
      <path d={starPath(20, 20, 8.5)} fill="currentColor" opacity="0.75" />
    </svg>
  )
}

export function Crescent({ size = 40, className }: { size?: number; className?: string }) {
  const id = useId()
  return (
    <svg className={cx("crescent", className)} width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
      <defs>
        <mask id={id}>
          <rect width="100" height="100" fill="#fff" />
          <circle cx="63" cy="41" r="35" fill="#000" />
        </mask>
      </defs>
      <circle cx="48" cy="52" r="40" fill="currentColor" mask={`url(#${id})`} />
      <path d={starPath(68, 36, 8)} fill="currentColor" />
    </svg>
  )
}

/** A hairline that draws itself outwards from an eight-point star. */
export function Divider({ draw, className }: { draw?: number; className?: string }) {
  const line: CSSProperties | undefined = draw === undefined ? undefined : { strokeDashoffset: 1 - draw }
  return (
    <svg className={cx("divider", className)} viewBox="0 0 200 20" width="200" height="20" aria-hidden="true">
      <path className="draw" style={line} pathLength={1} d="M 86 10 L 30 10 C 22 10 20 5 15 5 C 10 5 8 10 2 10" />
      <path className="draw" style={line} pathLength={1} d="M 114 10 L 170 10 C 178 10 180 15 185 15 C 190 15 192 10 198 10" />
      <path d={starPath(100, 10, 8)} fill="none" stroke="currentColor" strokeWidth="1" />
      <path d={starPath(100, 10, 3.4)} fill="currentColor" />
    </svg>
  )
}

export function Bismillah({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <div className={cx("bismillah", className)} style={style}>
      <p lang="ar" dir="rtl">
        {BISMILLAH.arabic}
      </p>
      <span className="sr-only">{BISMILLAH.english}</span>
    </div>
  )
}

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

/** A hanging Middle Eastern lantern. `glow` is 0..1; `swing` is in degrees. */
export function Lantern({
  chain = 70,
  glow,
  swing,
  className,
}: {
  chain?: number
  glow?: number
  swing?: number
  className?: string
}) {
  const id = useId()
  const glass = `${id}glass`
  const metal = `${id}metal`
  const halo = `${id}halo`
  const top = chain
  const height = top + 150
  return (
    <svg
      className={cx("lantern", className)}
      viewBox={`-60 0 220 ${height + 20}`}
      aria-hidden="true"
      style={swing === undefined ? undefined : { transform: `rotate(${swing}deg)` }}
    >
      <defs>
        <radialGradient id={glass} cx="50%" cy="56%" r="62%">
          <stop offset="0" stopColor="#FFF8E2" />
          <stop offset="0.5" stopColor="#F6DDA6" />
          <stop offset="1" stopColor="#DDB873" />
        </radialGradient>
        <linearGradient id={metal} x1="0" x2="1">
          <stop offset="0" stopColor="#8F7245" />
          <stop offset="0.38" stopColor="#E0C995" />
          <stop offset="0.62" stopColor="#B89A65" />
          <stop offset="1" stopColor="#87693E" />
        </linearGradient>
        <radialGradient id={halo}>
          <stop offset="0" stopColor="#FBE3A9" stopOpacity="0.85" />
          <stop offset="0.45" stopColor="#F5DCA6" stopOpacity="0.32" />
          <stop offset="1" stopColor="#F5DCA6" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse className="lantern-halo" cx="50" cy={top + 84} rx="105" ry="105" fill={`url(#${halo})`} style={glow === undefined ? undefined : { opacity: glow }} />
      {Array.from({ length: Math.ceil((chain - 10) / 9) }, (_, i) => (
        <ellipse key={i} cx="50" cy={5 + i * 9} rx={i % 2 ? 1 : 2.6} ry="5.4" fill="none" stroke="#A88B58" strokeWidth="1.1" />
      ))}
      <g transform={`translate(0 ${top - 4})`}>
        <circle cx="50" cy="4" r="5" fill="none" stroke="#A88B58" strokeWidth="1.6" />
        {/* dome */}
        <path d="M50 9 L50 17 M50 17 C47 24 29 29 27 47 L73 47 C71 29 53 24 50 17 Z" fill={`url(#${metal})`} stroke="#876A3F" strokeWidth="0.8" />
        <path d="M38 46 C39 35 46 29 50 23 C54 29 61 35 62 46" fill="none" stroke="#7D6138" strokeWidth="0.7" opacity="0.6" />
        <rect x="20" y="46" width="60" height="6" rx="1.5" fill={`url(#${metal})`} />
        {/* glass body */}
        <path d="M23 52 L77 52 L84 78 L71 124 L29 124 L16 78 Z" fill={`url(#${glass})`} stroke={`url(#${metal})`} strokeWidth="2.4" />
        <g fill="none" stroke="#9C7D4A" strokeWidth="1.4">
          <path d="M38 52 L34 78 L40 124 M62 52 L66 78 L60 124 M16 78 L84 78" />
          <path d="M40 122 L40 94 C40 86 46 84 50 77 C54 84 60 86 60 94 L60 122" />
          <path d="M22 84 L26 78 L31 84 L33 112 M78 84 L74 78 L69 84 L67 112" opacity="0.75" />
        </g>
        <path d={starPath(50, 65, 8)} fill="none" stroke="#9C7D4A" strokeWidth="1" />
        <ellipse cx="50" cy="105" rx="4" ry="9" fill="#FFFDF2" opacity="0.92" />
        {/* base */}
        <rect x="26" y="123" width="48" height="6" rx="1.5" fill={`url(#${metal})`} />
        <path d="M31 129 C34 140 45 141 50 150 C55 141 66 140 69 129 Z" fill={`url(#${metal})`} stroke="#876A3F" strokeWidth="0.8" />
        <circle cx="50" cy="153" r="3.2" fill={`url(#${metal})`} />
      </g>
    </svg>
  )
}

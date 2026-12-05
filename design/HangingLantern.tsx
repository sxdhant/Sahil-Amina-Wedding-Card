"use client"

import { useId, type CSSProperties } from "react"

/**
 * A brass Moroccan lantern lit from inside, hung from the point of the arch.
 * `swing` (degrees) and `glow` (0…1) drive it in the video; on the website CSS does.
 */
export function HangingLantern({ swing, glow, className }: { swing?: number; glow?: number; className?: string }) {
  const id = useId().replace(/:/g, "")
  const url = (name: string) => `url(#${id}-${name})`
  const links = Array.from({ length: 7 }, (_, i) => 3 + i * 9)
  const lit: CSSProperties | undefined = glow === undefined ? undefined : { opacity: glow, animation: "none" }

  return (
    <div className={className ? `hanging-lantern ${className}` : "hanging-lantern"} style={swing === undefined ? undefined : { rotate: `${swing}deg`, animation: "none" }} aria-hidden="true">
      <div className="hanging-halo" style={lit} />
      <svg viewBox="0 0 120 240">
        <defs>
          {/* brass seen side-on: dark edges, one bright reflection */}
          <linearGradient id={`${id}-brass`} x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="#4d3512" />
            <stop offset="0.2" stopColor="#a87d2e" />
            <stop offset="0.36" stopColor="#fbe6a6" />
            <stop offset="0.52" stopColor="#c2953f" />
            <stop offset="0.8" stopColor="#80591d" />
            <stop offset="1" stopColor="#432d0e" />
          </linearGradient>
          <radialGradient id={`${id}-glass`} cx="0.5" cy="0.62" r="0.72">
            <stop offset="0" stopColor="#fffdf0" />
            <stop offset="0.28" stopColor="#ffe59a" />
            <stop offset="0.65" stopColor="#f2a93b" />
            <stop offset="1" stopColor="#9a5a16" />
          </radialGradient>
          <radialGradient id={`${id}-flame`}>
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="0.45" stopColor="#fff0b0" />
            <stop offset="1" stopColor="#ffb020" stopOpacity="0" />
          </radialGradient>
        </defs>

        {links.map((y, i) => (
          <ellipse key={y} cx="60" cy={y + 3} rx={i % 2 ? 1.2 : 3.4} ry="6" fill="none" stroke="#8a6626" strokeWidth="1.8" />
        ))}
        <circle cx="60" cy="72" r="6" fill="none" stroke={url("brass")} strokeWidth="3" />

        {/* finial and dome */}
        <path d="M57 78 L63 78 L62 86 L58 86 Z" fill={url("brass")} />
        <circle cx="60" cy="89" r="5" fill={url("brass")} />
        <path d="M60 92 C 62 104 90 106 96 128 L 24 128 C 30 106 58 104 60 92 Z" fill={url("brass")} />
        <path d="M60 96 C 56 108 44 112 40 127 M60 96 C 64 108 76 112 80 127 M60 96 L60 127" fill="none" stroke="#5c4015" strokeWidth="0.9" />
        {[46, 60, 74].map((x) => (
          <path key={x} d={`M${x} 114 l2.6 4.5 l-2.6 4.5 l-2.6 -4.5 Z`} fill="#ffe9a8" />
        ))}
        <rect x="18" y="127" width="84" height="8" rx="2" fill={url("brass")} />

        {/* the lit glass */}
        <path d="M24 135 L96 135 L88 192 L32 192 Z" fill={url("glass")} />
        <ellipse className="hanging-flame" style={lit} cx="60" cy="168" rx="9" ry="18" fill={url("flame")} />

        {/* pierced brass frame over the glass */}
        <g fill="none" stroke={url("brass")} strokeLinecap="round">
          <path d="M24 135 L32 192 M96 135 L88 192 M46 135 L49 192 M74 135 L71 192" strokeWidth="3.4" />
          <path d="M27 160 C 27 146 35 142 35 139 C 36 143 45 147 46 160 M74 160 C 75 147 84 143 85 139 C 85 142 93 146 93 160" strokeWidth="1.8" />
          <path d="M48 158 C 48 144 58 143 60 138 C 62 143 72 144 72 158" strokeWidth="1.8" />
          <path d="M30 178 L38 170 L47 178 L38 186 Z M73 178 L82 170 L90 178 L82 186 Z M49 180 L60 172 L71 180 L60 188 Z" strokeWidth="1.1" />
        </g>

        {/* base, drop and tassel point */}
        <rect x="28" y="191" width="64" height="8" rx="2" fill={url("brass")} />
        <path d="M32 199 L88 199 C 82 214 68 214 64 222 L56 222 C 52 214 38 214 32 199 Z" fill={url("brass")} />
        <circle cx="60" cy="227" r="5" fill={url("brass")} />
        <path d="M60 232 L60 240" stroke="#80591d" strokeWidth="2" />

        {/* a streak of reflected light on the glass */}
        <path d="M31 141 L37 186" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" opacity="0.45" />
      </svg>
    </div>
  )
}

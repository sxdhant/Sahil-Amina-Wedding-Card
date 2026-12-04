/** Small line drawings, one per celebration. Gold line over a wash of the event's colour. */
import type { ReactNode } from "react"
import type { EventId } from "../content/wedding"
import { starPath } from "./geometry"

const LINE = "#8F7343"

/** Five-petalled jasmine, drawn. */
function Blossom({ x, y, r, turn = 0 }: { x: number; y: number; r: number; turn?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn})`}>
      {[0, 72, 144, 216, 288].map((a) => (
        <path key={a} d={`M0 0 C ${-r * 0.55} ${-r * 0.5} ${-r * 0.35} ${-r * 1.15} 0 ${-r} C ${r * 0.35} ${-r * 1.15} ${r * 0.55} ${-r * 0.5} 0 0 Z`} transform={`rotate(${a})`} fill="#FFFDF8" />
      ))}
      <circle r={r * 0.2} fill="#E4C874" stroke="none" />
    </g>
  )
}

function Sprig({ d, leaves }: { d: string; leaves: [number, number, number][] }) {
  return (
    <g>
      <path d={d} />
      {leaves.map(([x, y, a]) => (
        <path key={`${x}-${y}`} d="M0 0 C 4 -6 12 -6 16 0 C 12 6 4 6 0 0 Z M0 0 L 12 0" transform={`translate(${x} ${y}) rotate(${a})`} fill="#E4E7DC" />
      ))}
    </g>
  )
}

const drawings: Record<EventId, ReactNode> = {
  // A bowl of turmeric paste with jasmine beside it.
  haldi: (
    <>
      <Sprig d="M34 96 C 22 88 18 74 20 62" leaves={[[22, 74, -150], [24, 84, -30], [20, 64, -100]]} />
      <path d="M52 68 C 56 52 66 52 72 46 C 80 38 90 52 98 52 C 106 54 108 62 110 68" fill="#EBD68E" />
      <ellipse cx="81" cy="68" rx="39" ry="8.5" />
      <path d="M42 68 C 45 90 62 99 81 99 C 100 99 117 90 120 68" fill="#F3E6C4" />
      <path d="M45 76 C 62 85 100 85 117 76" />
      <path d={starPath(81, 90, 5.5)} />
      <path d="M68 99 L 65 106 L 97 106 L 94 99" />
      <path d="M99 55 L 126 30 C 130 26 137 31 133 36 C 129 41 124 40 121 37" />
      <Blossom x={126} y={98} r={9} turn={12} />
      <Blossom x={139} y={87} r={6.5} turn={40} />
      <Blossom x={32} y={102} r={7} />
    </>
  ),
  // A henna cone tracing a flowering vine.
  mehendi: (
    <>
      <path d="M71 78 L 118 17 C 126 15 140 25 140 33 L 82 83 Z" fill="#DDE0D5" />
      <path d="M118 17 C 116 26 131 38 140 33" />
      <path d="M121 14 C 127 7 144 18 143 28 L 140 33 M 121 14 L 118 17" />
      <path d="M71 78 L 66 85 L 82 83" />
      <path d="M92 51 L 108 66 M 100 41 L 118 56" />
      <path d="M66 85 C 58 96 44 99 36 90 C 29 82 34 70 44 71 C 52 72 54 82 47 85 C 42 87 38 82 41 79" />
      <Sprig d="M36 90 C 28 98 24 102 14 102" leaves={[[28, 97, -100], [22, 101, 30], [14, 102, 190]]} />
      <path d={starPath(104, 98, 13)} fill="#F8F5EF" />
      <path d={starPath(104, 98, 6)} />
      <g fill={LINE} stroke="none">
        <circle cx="53" cy="99" r="1.8" />
        <circle cx="60" cy="102" r="1.4" />
        <circle cx="123" cy="98" r="1.8" />
        <circle cx="130" cy="98" r="1.3" />
        <circle cx="85" cy="98" r="1.8" />
        <circle cx="78" cy="98" r="1.3" />
      </g>
    </>
  ),
  // The daff, a frame drum, with ribbons and two notes.
  sangeet: (
    <>
      <circle cx="74" cy="62" r="39" fill="#EBDAD6" />
      <circle cx="74" cy="62" r="32" fill="#FBF8F3" />
      <path d={starPath(74, 62, 17)} />
      <path d={starPath(74, 62, 8)} fill="#E3CCD0" />
      <g fill={LINE} stroke="none">
        {Array.from({ length: 16 }, (_, i) => (
          <circle key={i} cx={74 + Math.cos((i / 16) * Math.PI * 2) * 35.5} cy={62 + Math.sin((i / 16) * Math.PI * 2) * 35.5} r="1.5" />
        ))}
      </g>
      <path d="M48 91 C 40 100 44 108 36 114 M 55 96 C 53 104 57 108 52 116" />
      <path d="M124 52 L 124 24 L 142 20 L 142 46" />
      <ellipse cx="119" cy="53" rx="6" ry="4.4" transform="rotate(-18 119 53)" fill={LINE} />
      <ellipse cx="137" cy="47" rx="6" ry="4.4" transform="rotate(-18 137 47)" fill={LINE} />
      <path d="M124 31 L 142 27" />
      <path d="M126 82 L 126 68 C 130 70 133 73 133 78" />
      <ellipse cx="122" cy="83" rx="5" ry="3.6" transform="rotate(-18 122 83)" fill={LINE} />
    </>
  ),
  // Two rings beneath a crescent.
  nikah: (
    <>
      <path d="M80 10 C 66 12 62 31 76 37 C 66 40 53 33 54 23 C 55 12 68 6 80 10 Z" fill="#EBDDB9" />
      <path d={starPath(91, 19, 5.5)} fill="#EBDDB9" />
      <circle cx="66" cy="75" r="25" />
      <circle cx="66" cy="75" r="20.5" />
      <circle cx="97" cy="75" r="25" />
      <circle cx="97" cy="75" r="20.5" />
      <path d="M90 50 L 97 41 L 104 50 L 97 54 Z M 90 50 L 104 50 M 97 41 L 97 54" fill="#FFFDF8" />
      <Sprig d="M26 100 C 40 112 62 110 76 106" leaves={[[34, 106, -140], [48, 109, 40], [60, 109, -50]]} />
      <Sprig d="M134 100 C 120 112 100 110 86 106" leaves={[[126, 106, -40], [112, 109, 140], [100, 109, -130]]} />
      <Blossom x={81} y={106} r={7.5} />
    </>
  ),
  // A teapot and two glasses, set for guests.
  reception: (
    <>
      <path d="M16 104 L 148 104" />
      <path d="M58 52 C 44 62 44 84 56 94 L 92 94 C 104 84 104 62 90 52 Z" fill="#EFE5D2" />
      <path d="M56 94 L 52 104 L 96 104 L 92 94" />
      <path d="M58 52 L 90 52 M 61 52 C 62 40 70 38 74 30 C 78 38 86 40 87 52 Z" fill="#E9DDC9" />
      <circle cx="74" cy="27" r="3" />
      <path d="M94 62 C 112 58 114 72 100 84" />
      <path d="M50 70 C 38 68 38 50 24 46 L 22 50 C 32 58 32 82 50 84" />
      <path d={starPath(74, 73, 10)} />
      <path d="M112 80 L 115 104 L 126 104 L 129 80 Z" fill="#F4E9D2" />
      <path d="M134 80 L 137 104 L 148 104 L 151 80 Z" fill="#F4E9D2" />
      <path d="M113 87 L 128 87 M 135 87 L 150 87" />
      <path d="M121 72 C 116 66 126 62 121 54 M 142 72 C 137 66 147 62 142 54" />
    </>
  ),
}

export function EventArt({ id }: { id: EventId }) {
  return (
    <svg className="event-art" viewBox="0 0 160 120" aria-hidden="true" fill="none" stroke={LINE} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
      {drawings[id]}
    </svg>
  )
}

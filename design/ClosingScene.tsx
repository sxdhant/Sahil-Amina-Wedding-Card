"use client"

import type { ReactNode } from "react"
import type { Wedding } from "../content/wedding"
import { HangingLantern } from "./HangingLantern"
import { Crescent } from "./ornaments"
import { NIKAH_DUA, cssReveal, cx, useAsset, type Reveal, useImage } from "./shared"

export function ClosingScene({
  wedding,
  reveal = cssReveal,
  lanterns,
  children,
  className,
}: {
  wedding: Wedding
  reveal?: Reveal
  /** Video only: swing in degrees and glow, per lantern. */
  lanterns?: { swing: number; glow: number }[]
  children?: ReactNode
  className?: string
}) {
  const asset = useAsset()
  const Img = useImage()
  const { groom, bride } = wedding.couple
  const line = (order: number, name: string) => {
    const r = reveal(order)
    return { className: cx(name, r.className), style: r.style }
  }
  return (
    <div className={cx("closing", className)}>
      <HangingLantern className="closing-lantern is-left" swing={lanterns?.[0].swing} glow={lanterns?.[0].glow} />
      <HangingLantern className="closing-lantern is-right" swing={lanterns?.[1].swing} glow={lanterns?.[1].glow} />

      <div className="closing-text">
        <div {...line(0, "closing-crescent")}>
          <Crescent size={58} />
        </div>
        <div {...line(1, "closing-dua")}>
          <p lang="ar" dir="rtl">
            {NIKAH_DUA.arabic.map((part) => (
              <span key={part}>{part} </span>
            ))}
          </p>
          <p className="closing-dua-english">{NIKAH_DUA.english}</p>
        </div>
        <h2 {...line(3, "closing-wait")}>We can’t wait to celebrate with you.</h2>
        <p {...line(4, "closing-names")}>
          <span className="together">
            {groom.name} <span>&amp;</span>
          </span>{" "}
          <span className="together">{bride.name}</span>
        </p>
        <p {...line(5, "closing-family")}>{wedding.closing.familyLine}</p>
        <p {...line(6, "closing-blessing")}>May Allah bless this beautiful beginning.</p>
      </div>

      <Img className="closing-flora is-left" src={asset("art/corner-bl.webp")} alt="" loading="lazy" />
      <Img className="closing-flora is-right" src={asset("art/rose.webp")} alt="" loading="lazy" />
      {children}
    </div>
  )
}

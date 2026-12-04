"use client"

import type { CSSProperties, ReactNode } from "react"
import type { Wedding } from "../content/wedding"
import { archPath } from "./geometry"
import { HangingLantern } from "./HangingLantern"
import { Bismillah } from "./ornaments"
import { cssReveal, cx, useAsset, type Reveal, useImage } from "./shared"

const ARABIC_SCRIPT = /[؀-ۿݐ-ݿ]/

/** A name that arrives letter by letter. `progress` drives it in the video. */
export function Letters({ text, progress }: { text: string; progress?: number }) {
  // Arabic and Urdu letters join up, so such names are never split apart.
  const joined = ARABIC_SCRIPT.test(text)
  const words = text.split(" ")
  const count = joined ? words.length : text.replace(/ /g, "").length
  let index = 0
  const style = (n: number): CSSProperties => {
    if (progress === undefined) return { "--n": n } as CSSProperties
    const shown = Math.min(1, Math.max(0, (progress * (count + 5) - n) / 5))
    return { opacity: shown, filter: `blur(${(1 - shown) * 9}px)`, transform: `translateY(${(1 - shown) * 0.16}em)` }
  }
  return (
    <span className="letters" dir="auto">
      {words.map((word, w) => (
        <span key={w}>
          {w > 0 && " "}
          <span className="word">
            {joined ? (
              <span className="l" style={style(index++)}>
                {word}
              </span>
            ) : (
              Array.from(word).map((char, c) => (
                <span key={c} className="l" style={style(index++)}>
                  {char}
                </span>
              ))
            )}
          </span>
        </span>
      ))}
    </span>
  )
}

export interface InvitationPageProps {
  wedding: Wedding
  /** Photo #1. Falls back to the floral still life. */
  photo?: string
  /** A moving background. It replaces the blurred still. */
  backdrop?: ReactNode
  reveal?: Reveal
  /** Video only. */
  progress?: { groom: number; bride: number; arch: number; zoom: number }
  /** Video only: the lantern's movement on this frame. */
  lantern?: { swing: number; glow: number }
  children?: ReactNode
  className?: string
}

export function InvitationPage({ wedding, photo, backdrop, reveal = cssReveal, progress, lantern, children, className }: InvitationPageProps) {
  const asset = useAsset()
  const Img = useImage()
  const { groom, bride } = wedding.couple
  const line = (order: number, name: string) => {
    const r = reveal(order)
    return { className: cx(name, r.className), style: r.style }
  }
  const draw = progress ? { strokeDashoffset: 1 - progress.arch } : undefined
  return (
    <div className={cx("invite", className)}>
      {backdrop ? (
        <div className="invite-backdrop">{backdrop}</div>
      ) : (
        <>
          <div className="invite-backdrop" style={progress ? { transform: `scale(${progress.zoom})` } : undefined}>
            <Img className={cx("invite-photo", !photo && "is-art")} src={photo ?? asset("art/backdrop.webp")} alt="" />
          </div>
          <div className="invite-veil" />
        </>
      )}

      <svg className="invite-arch" viewBox="0 0 360 700" preserveAspectRatio="none" aria-hidden="true">
        <path className="invite-arch-fill" d={archPath(360, 700, 205, 2)} />
        <path className="draw invite-arch-line" pathLength={1} d={archPath(360, 700, 205, 2)} style={draw} />
        <path className="draw invite-arch-line is-inner" pathLength={1} d={archPath(360, 700, 198, 11)} style={draw} />
      </svg>

      <HangingLantern {...lantern} />

      <div className="invite-text">
        <h1 className="sr-only">
          The Nikaah of {groom.fullName} and {bride.fullName}
        </h1>
        <Bismillah {...line(0, "invite-bismillah")} />
        <p {...line(1, "invite-lead")}>Together with their families</p>

        <h2 className={cx("invite-name", groom.fullName.length > 9 && "is-long")} aria-label={groom.fullName}>
          <span aria-hidden="true">
            <Letters text={groom.fullName} progress={progress?.groom} />
          </span>
        </h2>
        <p {...line(3, "invite-parents")}>{groom.parents}</p>

        <p {...line(4, "invite-amp")}>
          with
        </p>

        <h2 className={cx("invite-name is-second", bride.fullName.length > 9 && "is-long")} aria-label={bride.fullName}>
          <span aria-hidden="true">
            <Letters text={bride.fullName} progress={progress?.bride} />
          </span>
        </h2>
        <p {...line(5, "invite-parents")}>{bride.parents}</p>

        {wedding.invitationMessage && <p {...line(7, "invite-message")}>{wedding.invitationMessage}</p>}
      </div>
      <Img className="invite-couple" src={asset("art/couple.webp")} alt="" />
      {children}
    </div>
  )
}

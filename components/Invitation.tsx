"use client"

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react"
import type { Wedding } from "../content/wedding"
import { HangingLantern } from "../design/HangingLantern"
import { InvitationPage } from "../design/InvitationPage"
import { cx } from "../design/shared"
import { BackdropFilm } from "./BackdropFilm"
import { Motes, prefersReducedMotion } from "./motion"
import { Closing } from "./sections/Closing"
import { Festivities } from "./sections/Festivities"
import { Location } from "./sections/Location"
import { Reception } from "./sections/Reception"
import { SaveTheDate } from "./sections/SaveTheDate"

/** closed → opening (the lid lifts) → leaving (cross-fade to the card) → open */
type Phase = "closed" | "opening" | "leaving" | "open"

export function Invitation({ wedding, photos }: { wedding: Wedding; photos: string[] }) {
  const [phase, setPhase] = useState<Phase>("closed")
  const [mounted, setMounted] = useState(false)
  const timers = useRef<number[]>([])
  const card = useRef<HTMLElement>(null)

  useEffect(() => {
    // A reload should start again at the box, not part-way down the page.
    window.history.scrollRestoration = "manual"
    window.scrollTo(0, 0)
    setMounted(true)
    const pending = timers.current
    return () => pending.forEach(window.clearTimeout)
  }, [])

  useEffect(() => {
    document.documentElement.classList.toggle("is-locked", phase !== "open")
    if (phase === "open") card.current?.focus({ preventScroll: true })
  }, [phase])

  const open = useCallback(() => {
    if (phase !== "closed") return
    const quick = prefersReducedMotion()
    setPhase("opening")
    timers.current.push(
      window.setTimeout(() => setPhase("leaving"), quick ? 50 : 2300),
      window.setTimeout(() => setPhase("open"), quick ? 120 : 3300),
    )
  }, [phase])

  const started = phase === "leaving" || phase === "open"
  const { groom, bride } = wedding.couple

  return (
    <div className="stage">
      <main ref={card} className="phone frame" tabIndex={-1} inert={mounted && phase !== "open"}>
        <section className={cx("hero", started && "is-in")} aria-label="Invitation">
          <InvitationPage wedding={wedding} backdrop={<BackdropFilm />}>
            <Motes size={2.8} />
            <span className="scroll-cue" aria-hidden="true" />
          </InvitationPage>
        </section>
        <SaveTheDate wedding={wedding} />
        <Festivities wedding={wedding} />
        <Reception wedding={wedding} />
        <Location wedding={wedding} />
        <Closing wedding={wedding} />
      </main>

      {phase !== "open" && (
        <div className={cx("opening", "frame", `is-${phase}`)}>
          {/* The artwork already carries the names and the "Tap to open" line. */}
          <img className="opening-fill" src="/art/opening.webp" alt="" />
          <div className="opening-art">
            <img
              src="/art/opening.webp"
              alt={`${groom.name} & ${bride.name}. Tap to open your invitation`}
              fetchPriority="high"
            />
            {/* The inside of the box, then the photo's own lid cut out to swing open over it.
                Coordinates are pixels of the 941 × 1672 artwork. */}
            <svg className="box-inside" viewBox="0 0 941 1672" aria-hidden="true">
              <defs>
                <linearGradient id="inside" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#a8854f" />
                  <stop offset="1" stopColor="#ead9b4" />
                </linearGradient>
                <radialGradient id="shine">
                  <stop offset="0" stopColor="#fffdf2" />
                  <stop offset="1" stopColor="#ffedbd" stopOpacity="0" />
                </radialGradient>
              </defs>
              <path d="M219 557H725L783 830H160Z" fill="#fbf4e6" stroke="#b8924f" strokeWidth="4" />
              <path d="M241 577H703L752 811H192Z" fill="url(#inside)" />
              <path d="M292 610H650L679 784H263Z" fill="#fffaf0" stroke="#b8924f" strokeWidth="3" />
              <path d="M489 662a38 38 0 1 0 12 64 31 31 0 1 1-12-64Z" fill="#a67c33" />
              <ellipse cx="471" cy="700" rx="300" ry="160" fill="url(#shine)" />
            </svg>
            <div className="box-flap is-under" />
            <img className="box-flap" src="/art/opening.webp" alt="" />
            <HangingLantern className="opening-lantern is-high" />
            <HangingLantern className="opening-lantern is-low" />
            <div className="opening-verse" role="img" aria-label="وخلقناكم أزواجا — And We created you in pairs" lang="ar">
              <i />
            </div>
            <div className="box-sparks">
              {[24, 35, 44, 52, 61, 68, 77].map((x, i) => (
                <i key={x} style={{ left: `${x}%`, "--n": i } as CSSProperties} />
              ))}
            </div>
          </div>
          <div className="opening-glow" />
          <button type="button" className="opening-hit" onClick={open} aria-label="Open the invitation" />
        </div>
      )}

      {wedding.draft && <p className="draft-note">Sample details</p>}
    </div>
  )
}

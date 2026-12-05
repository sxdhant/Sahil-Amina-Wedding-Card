"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import type { Wedding } from "../content/wedding"
import { InvitationPage } from "../design/InvitationPage"
import { cx } from "../design/shared"
import { BackdropFilm } from "./BackdropFilm"
import { Motes, prefersReducedMotion } from "./motion"
import { Closing } from "./sections/Closing"
import { Festivities } from "./sections/Festivities"
import { Location } from "./sections/Location"
import { Reception } from "./sections/Reception"
import { SaveTheDate } from "./sections/SaveTheDate"

/** closed → opening (zoom into the box) → leaving (cross-fade to the card) → open */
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
      window.setTimeout(() => setPhase("leaving"), quick ? 50 : 1300),
      window.setTimeout(() => setPhase("open"), quick ? 120 : 2300),
    )
  }, [phase])

  const started = phase === "leaving" || phase === "open"
  const { groom, bride } = wedding.couple

  return (
    <div className="stage">
      <main ref={card} className="phone frame" tabIndex={-1} inert={mounted && phase !== "open"}>
        <section className={cx("hero", started && "is-in")} aria-label="Invitation">
          <InvitationPage wedding={wedding} backdrop={<BackdropFilm />}>
            <Motes />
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
          </div>
          <div className="opening-glow" />
          <button type="button" className="opening-hit" onClick={open} aria-label="Open the invitation" />
        </div>
      )}

      {wedding.draft && <p className="draft-note">Sample details</p>}
    </div>
  )
}

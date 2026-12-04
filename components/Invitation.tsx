"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import type { Wedding } from "../content/wedding"
import { BoxScene } from "../design/BoxScene"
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
          <BoxScene lid={phase === "closed" ? 0 : 1} glow={phase === "closed" ? 0 : 1}>
            <div className="opening-caption">
              <p className="opening-names">
                <span className="together">
                  {groom.name} <span>&amp;</span>
                </span>{" "}
                <span className="together">{bride.name}</span>
              </p>
              <p className="opening-hint">Tap to open your invitation</p>
            </div>
            <button type="button" className="opening-hit" onClick={open} aria-label="Open the invitation" />
          </BoxScene>
        </div>
      )}

      {wedding.draft && <p className="draft-note">Sample details</p>}
    </div>
  )
}

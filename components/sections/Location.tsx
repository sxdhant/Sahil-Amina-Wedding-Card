"use client"

import { useEffect, useRef, useState } from "react"
import type { Wedding } from "../../content/wedding"
import { RouteCard } from "../../design/RouteCard"
import { cx } from "../../design/shared"
import { fullAddress, mapsUrl } from "../../lib/calendar"
import { SectionHead, useSeen } from "../motion"

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    // Older and in-app browsers, and plain http, have no clipboard API.
    const field = document.createElement("textarea")
    field.value = text
    field.setAttribute("readonly", "")
    field.style.cssText = "position:fixed;top:0;left:0;opacity:0"
    document.body.appendChild(field)
    field.select()
    field.setSelectionRange(0, text.length)
    const done = document.execCommand("copy")
    field.remove()
    return done
  }
}

export function Location({ wedding }: { wedding: Wedding }) {
  const [ref, seen] = useSeen<HTMLElement>(0.35)
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle")
  const timer = useRef(0)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const copy = async () => {
    const done = await copyText(fullAddress(wedding))
    setStatus(done ? "copied" : "failed")
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setStatus("idle"), 3200)
  }

  return (
    <section ref={ref} className={cx("section", "location", seen && "is-in")} aria-label="Location">
      <SectionHead title="Finding us" />
      <RouteCard wedding={wedding}>
        <div className="actions">
          <a className="button is-solid" href={mapsUrl(wedding)} target="_blank" rel="noopener noreferrer">
            <PinIcon />
            Open in Google Maps
          </a>
          <button type="button" className="button" onClick={copy}>
            <CopyIcon />
            {status === "copied" ? "Address copied" : "Copy address"}
          </button>
        </div>
        <p className="copy-status" role="status">
          {status === "copied" && <span className="sr-only">Address copied</span>}
          {status === "failed" && "Copying is blocked here. Press and hold the address to copy it."}
        </p>
      </RouteCard>
    </section>
  )
}

function PinIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.4">
      <path d="M10 18 C 8 14 4 11.5 4 7.8 C 4 4.6 6.7 2.2 10 2.2 C 13.3 2.2 16 4.6 16 7.8 C 16 11.5 12 14 10 18 Z" />
      <circle cx="10" cy="8" r="2.1" />
    </svg>
  )
}

function CopyIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round">
      <rect x="7" y="7" width="10" height="11" rx="2" />
      <path d="M13 4 V3.5 C 13 2.7 12.3 2 11.5 2 H4.5 C 3.7 2 3 2.7 3 3.5 V11.5 C 3 12.3 3.7 13 4.5 13 H5" />
    </svg>
  )
}

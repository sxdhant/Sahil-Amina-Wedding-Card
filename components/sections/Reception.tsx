"use client"

import type { Wedding } from "../../content/wedding"
import { ReceptionPanel } from "../../design/ReceptionPanel"
import { cx } from "../../design/shared"
import { useSeen } from "../motion"

export function Reception({ wedding }: { wedding: Wedding }) {
  const [ref, seen] = useSeen<HTMLElement>(0.3)
  if (!wedding.events.some((e) => e.id === "reception")) return null
  return (
    <section ref={ref} className={cx("reception-section", seen && "is-in")} aria-label="Daawat-e-Walima">
      <ReceptionPanel wedding={wedding} />
    </section>
  )
}

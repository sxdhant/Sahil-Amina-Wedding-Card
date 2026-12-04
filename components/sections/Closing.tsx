"use client"

import type { Wedding } from "../../content/wedding"
import { ClosingScene } from "../../design/ClosingScene"
import { cx } from "../../design/shared"
import { Motes, useSeen } from "../motion"

export function Closing({ wedding }: { wedding: Wedding }) {
  const [ref, seen] = useSeen<HTMLElement>(0.35)
  return (
    <section ref={ref} className={cx("closing-section", seen && "is-in")} aria-label="Closing">
      <ClosingScene wedding={wedding}>
        <Motes count={22} />
      </ClosingScene>
    </section>
  )
}

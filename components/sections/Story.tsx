"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import type { Wedding } from "../../content/wedding"
import { PhotoFrame } from "../../design/PhotoFrame"
import { cx } from "../../design/shared"
import { prefersReducedMotion, Reveal, SectionHead } from "../motion"

export function Story({ wedding, photos }: { wedding: Wedding; photos: string[] }) {
  const track = useRef<HTMLUListElement>(null)
  const [active, setActive] = useState(0)

  // Until photos are added, the preview shows where they will go. A finished
  // invitation without photos leaves the section out.
  const slides: (string | undefined)[] = photos.length ? photos : wedding.draft ? [undefined, undefined, undefined] : []
  const count = slides.length

  useEffect(() => {
    const element = track.current
    if (!element) return
    let frame = 0
    const update = () => {
      frame = 0
      const middle = element.scrollLeft + element.clientWidth / 2
      let best = 0
      let distance = Infinity
      Array.from(element.children).forEach((child, i) => {
        const slide = child as HTMLElement
        const gap = Math.abs(slide.offsetLeft + slide.offsetWidth / 2 - middle)
        if (gap < distance) {
          distance = gap
          best = i
        }
      })
      setActive(best)
    }
    const queue = () => {
      frame ||= requestAnimationFrame(update)
    }
    element.addEventListener("scroll", queue, { passive: true })
    return () => {
      element.removeEventListener("scroll", queue)
      cancelAnimationFrame(frame)
    }
  }, [count])

  const show = useCallback((index: number) => {
    const element = track.current
    const slide = element?.children[index] as HTMLElement | undefined
    if (!element || !slide) return
    element.scrollTo({
      left: slide.offsetLeft + slide.offsetWidth / 2 - element.clientWidth / 2,
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    })
  }, [])

  if (!count) return null

  return (
    <section className="section story" aria-label="Our story">
      <SectionHead title="Our story" />
      <Reveal>
        <div role="group" aria-roledescription="carousel" aria-label="Photographs">
          <ul
            ref={track}
            className="gallery"
            tabIndex={0}
            aria-label="Swipe, or use the arrow keys, to see more photographs"
            onKeyDown={(e) => {
              if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return
              e.preventDefault()
              show(Math.min(count - 1, Math.max(0, active + (e.key === "ArrowRight" ? 1 : -1))))
            }}
          >
            {slides.map((src, i) => (
              <li key={src ?? i} className={cx("slide", i === active && "is-active")} aria-label={`${i + 1} of ${count}`}>
                <figure>
                  <PhotoFrame src={src} index={i} alt={wedding.photoCaptions[i] || `Photograph ${i + 1} of the couple`} />
                  {wedding.photoCaptions[i] && <figcaption>{wedding.photoCaptions[i]}</figcaption>}
                </figure>
              </li>
            ))}
          </ul>
          {count > 1 && (
            <div className="dots">
              {slides.map((src, i) => (
                <button key={src ?? i} type="button" aria-label={`Show photograph ${i + 1}`} aria-current={i === active || undefined} onClick={() => show(i)} />
              ))}
            </div>
          )}
        </div>
      </Reveal>
    </section>
  )
}

"use client"

import { useEffect, useRef, useState, type ElementType, type ReactNode } from "react"
import { Divider } from "../design/ornaments"
import { cx } from "../design/shared"

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches

/** True once the element has been on screen. */
export function useSeen<T extends Element>(threshold = 0.2) {
  const ref = useRef<T>(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const element = ref.current
    if (!element) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        // The ratio can never reach `threshold` for something much taller than
        // the screen, so filling a good part of the screen counts too.
        if (entry.isIntersecting && (entry.intersectionRatio >= threshold || entry.intersectionRect.height > window.innerHeight * 0.4)) {
          setSeen(true)
          observer.disconnect()
        }
      },
      { threshold: [0, 0.05, 0.1, threshold, 0.4, 0.6] },
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [threshold])
  return [ref, seen] as const
}

/** A soft fade as something first scrolls into view. */
export function Reveal({ as: Tag = "div", className, children }: { as?: ElementType; className?: string; children: ReactNode }) {
  const [ref, seen] = useSeen<HTMLDivElement>(0.18)
  return (
    <Tag ref={ref} className={cx("reveal", seen && "is-in", className)}>
      {children}
    </Tag>
  )
}

export function SectionHead({ title, children }: { title: string; children?: ReactNode }) {
  const [ref, seen] = useSeen<HTMLElement>(0.5)
  return (
    <header ref={ref} className={cx("section-head", "reveal", seen && "is-in")}>
      <h2 className="section-title">{title}</h2>
      <Divider />
      {children}
    </header>
  )
}

/** Drifts a little slower than the page, for floral pieces. */
export function Parallax({ speed = 0.08, className, children }: { speed?: number; className?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const element = ref.current
    const anchor = element?.parentElement
    if (!element || !anchor || prefersReducedMotion()) return
    let frame = 0
    const update = () => {
      frame = 0
      const box = anchor.getBoundingClientRect()
      element.style.translate = `0 ${((box.top + box.height / 2 - window.innerHeight / 2) * speed).toFixed(1)}px`
    }
    const queue = () => {
      frame ||= requestAnimationFrame(update)
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        window.addEventListener("scroll", queue, { passive: true })
        queue()
      } else {
        window.removeEventListener("scroll", queue)
      }
    })
    observer.observe(anchor)
    return () => {
      observer.disconnect()
      window.removeEventListener("scroll", queue)
      cancelAnimationFrame(frame)
    }
  }, [speed])
  return (
    <div ref={ref} className={cx("parallax", className)} aria-hidden="true">
      {children}
    </div>
  )
}

/** A few gold motes rising slowly. Runs only while on screen. */
export function Motes({ count = 18, size = 1 }: { count?: number; size?: number }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current
    const context = canvas?.getContext("2d")
    if (!canvas || !context || prefersReducedMotion()) return
    const motes = Array.from({ length: count }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.6 + Math.random() * 1.3,
      speed: 0.008 + Math.random() * 0.016,
      phase: Math.random() * Math.PI * 2,
    }))
    let frame = 0
    let last = 0
    let width = 0
    let height = 0
    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      width = canvas.clientWidth
      height = canvas.clientHeight
      canvas.width = Math.round(width * ratio)
      canvas.height = Math.round(height * ratio)
      context.setTransform(ratio, 0, 0, ratio, 0, 0)
    }
    const draw = (now: number) => {
      frame = requestAnimationFrame(draw)
      // Thirty frames a second is plenty for something this slow.
      if (now - last < 32) return
      const dt = last ? Math.min((now - last) / 1000, 0.1) : 0.033
      last = now
      context.clearRect(0, 0, width, height)
      for (const mote of motes) {
        mote.y -= mote.speed * dt
        if (mote.y < -0.02) mote.y = 1.02
        const x = mote.x * width + Math.sin(now / 2600 + mote.phase) * 7
        const alpha = 0.22 + 0.32 * (0.5 + 0.5 * Math.sin(now / 1300 + mote.phase * 3))
        context.beginPath()
        context.arc(x, mote.y * height, mote.r * size, 0, Math.PI * 2)
        context.fillStyle = `rgba(184, 148, 86, ${alpha})`
        context.fill()
      }
    }
    resize()
    const sizes = new ResizeObserver(resize)
    sizes.observe(canvas)
    const visibility = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame)
      last = 0
      if (entry.isIntersecting) frame = requestAnimationFrame(draw)
    })
    visibility.observe(canvas)
    return () => {
      cancelAnimationFrame(frame)
      sizes.disconnect()
      visibility.disconnect()
    }
  }, [count, size])
  return <canvas ref={ref} className="motes" aria-hidden="true" />
}

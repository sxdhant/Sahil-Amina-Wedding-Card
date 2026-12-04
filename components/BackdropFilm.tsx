"use client"

import { useEffect, useRef } from "react"
import { useAsset } from "../design/shared"
import { prefersReducedMotion } from "./motion"

/** The hall behind the arch. Guests who ask for less motion see its first frame. */
export function BackdropFilm() {
  const asset = useAsset()
  const film = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const video = film.current
    if (!video || prefersReducedMotion()) return
    // Phones only allow silent video to start by itself. The attribute is set
    // too, because some browsers look for it rather than the property.
    video.muted = true
    video.setAttribute("muted", "")
    let visible = true
    const play = () => {
      if (visible && video.paused) void video.play().catch(() => {})
    }
    // Rest while the guest is further down the page.
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) play()
      else video.pause()
    })
    observer.observe(video)
    // Some phones (power saving, in-app browsers) only start video during a tap.
    // iPhones count the end of a touch or a click, not its start.
    const taps = ["touchend", "click"] as const
    taps.forEach((type) => window.addEventListener(type, play, true))
    video.addEventListener("canplay", play)
    return () => {
      observer.disconnect()
      taps.forEach((type) => window.removeEventListener(type, play, true))
      video.removeEventListener("canplay", play)
    }
  }, [])

  return (
    <video ref={film} className="invite-film" src={asset("video/invite-bg.mp4")} poster={asset("video/invite-bg.jpg")} muted loop playsInline preload="auto" aria-hidden="true" />
  )
}

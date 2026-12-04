"use client"

import { useId, type CSSProperties } from "react"
import { archPath, starPath } from "./geometry"
import { cx, useImage } from "./shared"

/** The arch, in 0..1 coordinates, for a 5:7 frame. */
const SHAPE = archPath(1, 1, 0.31)

/** A photograph in a pointed-arch mount. The image file is shown as supplied. */
export function PhotoFrame({
  src,
  alt,
  index,
  position,
  className,
  style,
  eager,
}: {
  src?: string
  alt: string
  index: number
  position?: string
  className?: string
  style?: CSSProperties
  eager?: boolean
}) {
  const clip = useId()
  const clipped: CSSProperties = { clipPath: `url(#${clip})` }
  const Img = useImage()
  const edge = (
    <svg className="photo-edge" viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden="true">
      <path d={SHAPE} />
    </svg>
  )
  return (
    <div className={cx("photo-frame", className)} style={style}>
      <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
        <clipPath id={clip} clipPathUnits="objectBoundingBox">
          <path d={SHAPE} />
        </clipPath>
      </svg>
      <div className="photo-mat" style={clipped} />
      {edge}
      <div className="photo-picture" style={clipped}>
        {src ? (
          <Img src={src} alt={alt} loading={eager ? "eager" : "lazy"} decoding="async" draggable={false} style={{ objectPosition: position }} />
        ) : (
          <div className="photo-empty">
            <svg width="54" height="54" viewBox="0 0 54 54" aria-hidden="true" fill="none" stroke="#B89A65">
              <path d={starPath(27, 27, 25)} />
              <path d={starPath(27, 27, 12)} />
            </svg>
            <span>Photo {index + 1}</span>
          </div>
        )}
      </div>
      <div className="photo-inner-edge">{edge}</div>
    </div>
  )
}

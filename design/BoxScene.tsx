"use client"

import { useId, type CSSProperties, type ReactNode } from "react"
import { latticeHoles, starPath } from "./geometry"
import { Crescent } from "./ornaments"
import { cx, useAsset, useImage } from "./shared"

const GOLD = "#B89A65"

/** Low relief: the same shape drawn as a highlight and a shadow, offset. */
function Emboss({ d, depth = 2.4 }: { d: string; depth?: number }) {
  return (
    <g fill="none" strokeWidth="2.2">
      <path d={d} stroke="#FFFDF8" transform={`translate(${-depth} ${-depth})`} />
      <path d={d} stroke="#CDBD9F" transform={`translate(${depth * 0.8} ${depth * 0.8})`} />
      <path d={d} stroke="#EFE7D8" />
    </g>
  )
}

const stars = (xs: number[], ys: number[], r: number) =>
  xs.flatMap((x) => ys.map((y) => starPath(x, y, r))).join(" ")

const steps = (from: number, to: number, count: number) =>
  Array.from({ length: count }, (_, i) => from + ((to - from) * i) / (count - 1))

/** The laser-cut lid: 1000 × 760, with real openings. */
function LidFace() {
  const id = useId()
  const holes = latticeHoles(112, 112, 776, 536, 8)
  const border = [stars(steps(62, 938, 15), [62, 698], 17), stars([62, 938], steps(124, 636, 9), 17)].join(" ")
  return (
    <svg viewBox="0 0 1000 760" preserveAspectRatio="none">
      <defs>
        <linearGradient id={`${id}ivory`} x1="0" y1="0" x2="0.7" y2="1">
          <stop offset="0" stopColor="#FBF8F1" />
          <stop offset="0.6" stopColor="#F2EBDD" />
          <stop offset="1" stopColor="#E9DFCC" />
        </linearGradient>
        <linearGradient id={`${id}gold`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#E6D3A6" />
          <stop offset="0.45" stopColor={GOLD} />
          <stop offset="0.7" stopColor="#D9C291" />
          <stop offset="1" stopColor="#9A7B48" />
        </linearGradient>
      </defs>
      <path d={`M0 0 H1000 V760 H0 Z ${holes}`} fillRule="evenodd" fill={`url(#${id}ivory)`} />
      {/* cut edges: a shadowed wall and a gold rim around every opening */}
      <path d={holes} fill="none" stroke="#B9A37A" strokeWidth="6" opacity="0.5" transform="translate(2.5 3.5)" />
      <path d={holes} fill="none" stroke={`url(#${id}gold)`} strokeWidth="2.6" />
      <Emboss d={border} />
      <rect x="7" y="7" width="986" height="746" rx="6" fill="none" stroke={`url(#${id}gold)`} strokeWidth="9" />
      <rect x="26" y="26" width="948" height="708" fill="none" stroke={GOLD} strokeWidth="1.8" />
      <rect x="98" y="98" width="804" height="564" fill="none" stroke={`url(#${id}gold)`} strokeWidth="4" />
      {/* medallion */}
      <circle cx="500" cy="380" r="132" fill={`url(#${id}ivory)`} stroke={`url(#${id}gold)`} strokeWidth="5" />
      <circle cx="500" cy="380" r="116" fill="none" stroke={GOLD} strokeWidth="1.6" />
      <Emboss d={starPath(500, 380, 108)} />
      <path d={starPath(500, 380, 108)} fill="none" stroke={GOLD} strokeWidth="1.4" />
    </svg>
  )
}

/** A side of the box: 1000 × 316. */
function WallFace({ emblem }: { emblem?: boolean }) {
  const id = useId()
  const band = stars(steps(66, 934, 12), [158], 30)
  const ties = steps(105, 895, 11)
    .map((x) => starPath(x, 158, 9))
    .join(" ")
  return (
    <svg viewBox="0 0 1000 316" preserveAspectRatio="none">
      <defs>
        <linearGradient id={`${id}side`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F4EEE1" />
          <stop offset="1" stopColor="#E0D4BD" />
        </linearGradient>
        <linearGradient id={`${id}gold`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#A5864F" />
          <stop offset="0.3" stopColor="#E3CE9E" />
          <stop offset="0.65" stopColor={GOLD} />
          <stop offset="1" stopColor="#957645" />
        </linearGradient>
      </defs>
      <rect width="1000" height="316" fill={`url(#${id}side)`} />
      <Emboss d={`${band} ${ties}`} />
      <path d="M0 6 H1000 M0 310 H1000" stroke={`url(#${id}gold)`} strokeWidth="12" />
      <path d="M0 50 H1000 M0 266 H1000" stroke={GOLD} strokeWidth="2" />
      {emblem && (
        <g>
          <circle cx="500" cy="158" r="78" fill={`url(#${id}side)`} stroke={`url(#${id}gold)`} strokeWidth="6" />
          <path d={starPath(500, 158, 62)} fill="none" stroke={GOLD} strokeWidth="2.4" />
        </g>
      )}
    </svg>
  )
}

/** Light thrown through the lattice, growing past the box as the lid lifts. */
function CastLight({ style }: { style?: CSSProperties }) {
  return (
    <svg className="cast" viewBox="0 0 600 600" aria-hidden="true" style={style}>
      <path d={latticeHoles(20, 20, 560, 560, 13)} fill="#FFF3CF" />
    </svg>
  )
}

/** One mote `since` seconds in: the same path as the website's `mote` keyframes. */
function rising(since: number, i: number): CSSProperties {
  const p = Math.min(1, Math.max(0, (since - 0.65 - i * 0.13) / 2.2))
  const opacity = p < 0.25 ? p * 4 * 0.95 : ((1 - p) / 0.75) * 0.95
  return { opacity, translate: `0 ${-140 * (1 - (1 - p) ** 2)}px` }
}

export interface BoxSceneProps {
  /** 0 closed … 1 fully open. */
  lid: number
  /** 0 resting … 1 lit. */
  glow: number
  /** Video only: progress of the projected lattice light, 0..1. */
  cast?: number
  /** Video only: seconds since the lid began to lift, for the rising motes. */
  motes?: number
  children?: ReactNode
  className?: string
}

export function BoxScene({ lid, glow, cast, motes: since, children, className }: BoxSceneProps) {
  const asset = useAsset()
  const Img = useImage()
  const motes = [14, 31, 44, 52, 61, 73, 86]
  return (
    <div className={cx("boxscene", className)} style={{ "--lid": lid, "--glow": glow } as CSSProperties}>
      <Img className="boxscene-marble" src={asset("art/marble.webp")} alt="" />
      <Img className="boxscene-flora flora-top" src={asset("art/corner-tr.webp")} alt="" />
      <Img className="boxscene-flora flora-bottom" src={asset("art/corner-bl.webp")} alt="" />
      <Img className="boxscene-flora flora-side" src={asset("art/jasmine.webp")} alt="" />
      <div className="boxscene-dusk" />

      <div className="boxscene-stage" aria-hidden="true">
        <div className="box-shadow" />
        <div className="box3d">
          <div className="box-floor">
            <div className="box-card">
              <Crescent size={38} />
            </div>
          </div>
          <div className="box-wall box-back" />
          <div className="box-wall box-left" />
          <div className="box-wall box-right" />
          <div className="box-wall box-front">
            <WallFace emblem />
            <Crescent size={26} className="box-front-crescent" />
          </div>
          <div className="box-lid">
            <div className="lid-under" />
            <div className="lid-skirt lid-skirt-front" />
            <div className="lid-skirt lid-skirt-left" />
            <div className="lid-skirt lid-skirt-right" />
            <div className="lid-top">
              <LidFace />
              <Crescent size={44} className="lid-crescent" />
            </div>
          </div>
        </div>
        <div className="box-bloom" />
        <div className="box-motes">
          {motes.map((x, i) => (
            <i key={x} style={{ left: `${x}%`, "--n": i, ...(since === undefined ? undefined : rising(since, i)) } as CSSProperties} />
          ))}
        </div>
      </div>

      <CastLight style={cast === undefined ? undefined : { opacity: Math.sin(Math.PI * cast) * 0.4, transform: `translate(-50%, -50%) scale(${0.7 + cast * 1.25})` }} />
      {children}
    </div>
  )
}

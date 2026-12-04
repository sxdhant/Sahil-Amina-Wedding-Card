/**
 * The screens of the video, in order. Each draws the same composition as the
 * website (from design/) and moves it by frame number. Frame numbers inside a
 * screen count from that screen's own start, at 30 frames a second.
 */
import type { CSSProperties } from "react"
import { Easing, Loop, OffthreadVideo, staticFile, useCurrentFrame } from "remotion"
import type { Wedding } from "../content/wedding"
import { BoxScene } from "../design/BoxScene"
import { ClosingScene } from "../design/ClosingScene"
import { EventCard } from "../design/EventCard"
import { InvitationPage } from "../design/InvitationPage"
import { NikahDetails, ParchmentScroll, TasselArt } from "../design/ParchmentScroll"
import { ReceptionPanel } from "../design/ReceptionPanel"
import { RouteCard } from "../design/RouteCard"
import { useAsset, useImage } from "../design/shared"
import { glide, Heading, Motes, ramp, revealAt, Screen } from "./motion"
import { FPS, PER_EVENT } from "./timeline"

interface ScreenProps {
  wedding: Wedding
  length: number
}

/** The ivory box on marble: it rests, then the lid lifts and warm light comes through. */
export function OpeningScreen({ wedding, length }: ScreenProps) {
  const frame = useCurrentFrame()
  const lid = ramp(frame, 60, 66, Easing.bezier(0.55, 0.06, 0.22, 1))
  const glow = ramp(frame, 72, 55)
  const cast = ramp(frame, 78, 96, Easing.bezier(0, 0, 0.58, 1))
  const push = 1 + 0.025 * ramp(frame, 0, 60, Easing.linear) + 0.045 * ramp(frame, 56, 130, glide)
  const { groom, bride } = wedding.couple
  const vars = {
    // The first frame is fully drawn: messaging apps use it as the thumbnail.
    opacity: 1 - ramp(frame, length - 26, 26),
    "--push": push,
    "--sink": `${ramp(frame, 56, 96, glide) * 52}px`,
    "--drift": `${(frame / length) * 7}px`,
  } as CSSProperties

  return (
    <div className="frame v-frame v-box" style={vars}>
      <BoxScene lid={lid} glow={glow} cast={cast} motes={(frame - 60) / FPS}>
        <div className="opening-caption" style={{ opacity: 1 - ramp(frame, 52, 20) }}>
          <p className="opening-names">
            <span className="together">
              {groom.name} <span>&amp;</span>
            </span>{" "}
            <span className="together">{bride.name}</span>
          </p>
          <p className="opening-hint">You are invited to our Nikaah</p>
        </div>
      </BoxScene>
    </div>
  )
}

/** Bismillah, the families, and the two names arriving letter by letter. */
export function InviteScreen({ wedding, length, photo }: ScreenProps & { photo?: string }) {
  const frame = useCurrentFrame()
  const { groom, bride } = wedding.couple
  const spelling = (name: string) => 22 + name.replace(/ /g, "").length * 3

  const groomAt = 62
  const groomParents = groomAt + spelling(groom.fullName) - 8
  const amp = groomParents + 14
  const brideAt = amp + 8
  const brideParents = brideAt + spelling(bride.fullName) - 8
  // Keyed by the order numbers InvitationPage gives its lines.
  const starts: Record<number, number> = { 0: 18, 1: 36, 3: groomParents, 4: amp, 5: brideParents, 7: brideParents + 24 }

  return (
    <Screen length={length} fadeIn={0}>
      <InvitationPage
        wedding={wedding}
        lantern={{
          swing: 2.2 * Math.sin((frame / FPS) * 1.1),
          glow: 0.86 + 0.09 * Math.sin((frame / FPS) * 4.3) + 0.05 * Math.sin((frame / FPS) * 11),
        }}
        photo={photo ? staticFile(photo) : undefined}
        // The clip is 9 seconds long and made to repeat without a jump.
        backdrop={
          <Loop durationInFrames={9 * FPS}>
            <OffthreadVideo className="invite-film" src={staticFile("video/invite-bg.mp4")} muted />
          </Loop>
        }
        reveal={revealAt(frame, (order) => starts[order] ?? 0, 34)}
        progress={{
          groom: ramp(frame, groomAt, spelling(groom.fullName), Easing.linear),
          bride: ramp(frame, brideAt, spelling(bride.fullName), Easing.linear),
          arch: ramp(frame, 4, 92, glide),
          zoom: 1.03 + 0.11 * (frame / length),
        }}
      >
        <Motes seed="invite" />
      </InvitationPage>
    </Screen>
  )
}

/** The parchment unrolls to the Nikah details. A countdown would go stale in a file, so there is none. */
export function SaveScreen({ wedding, length }: ScreenProps) {
  const frame = useCurrentFrame()
  const event = wedding.events.find((e) => e.id === wedding.mainEventId) ?? wedding.events[0]
  const open = ramp(frame, 52, 68, Easing.bezier(0.42, 0, 0.16, 1))
  // The tassel sways, is drawn down as the sheet opens, then settles.
  const pull = Math.sin(Math.PI * ramp(frame, 36, 44, Easing.linear)) * 15
  const sway = Math.sin((frame / FPS) * (Math.PI / 1.7)) * 4 * (1 - 0.75 * open)

  return (
    <Screen length={length} className="v-top v-save">
      {/* Rolled up, the scroll sits near the middle; the view follows as it unrolls. */}
      <div className="v-follow" style={{ translate: `0 ${(1 - open) * 128}px`, "--shine": `${100 - Math.min(1, (frame % 108) / 60) * 100}%` } as CSSProperties}>
        <Heading title="Save the date" />
        <ParchmentScroll
          open={open}
          tassel={
            <span className="v-tassel" style={{ translate: `0 ${pull}px`, rotate: `${sway}deg` }}>
              <TasselArt />
            </span>
          }
        >
          <NikahDetails event={event} reception={wedding.events.find((e) => e.id === "reception")} />
        </ParchmentScroll>
      </div>
    </Screen>
  )
}

/** One arch card at a time, in the order of the celebrations. */
export function FestivitiesScreen({ wedding, length }: ScreenProps) {
  const frame = useCurrentFrame()
  const asset = useAsset()
  const Img = useImage()
  const float = Math.sin((frame / FPS) * 0.7)

  return (
    <Screen length={length} className="v-top v-festivities">
      <Img className="v-sprig is-right" src={asset("art/jasmine.webp")} alt="" style={{ translate: `0 ${float * 9}px` }} />
      <Heading title="The festivities" />
      <div className="v-stack">
        {wedding.events.map((event, i) => {
          const start = 16 + i * PER_EVENT
          const arriving = ramp(frame, start, 22)
          const leaving = i === wedding.events.length - 1 ? 0 : ramp(frame, start + PER_EVENT - 12, 12)
          if (arriving === 0 || leaving === 1) return null
          return <EventCard key={event.id} event={event} style={{ opacity: arriving * (1 - leaving), translate: `0 ${(1 - arriving) * 26 - leaving * 12}px` }} />
        })}
      </div>
      <Img className="v-sprig is-left" src={asset("art/jasmine.webp")} alt="" style={{ translate: `0 ${float * -11}px` }} />
    </Screen>
  )
}

export function ReceptionScreen({ wedding, length }: ScreenProps) {
  const frame = useCurrentFrame()
  return (
    <div className="v-reception" style={{ "--float": `${Math.sin((frame / FPS) * 0.8) * 4}px` } as CSSProperties}>
      <Screen length={length} className="v-center v-champagne">
        <ReceptionPanel wedding={wedding} reveal={revealAt(frame, (order) => 6 + order * 10, 30, 8)} />
      </Screen>
    </div>
  )
}

/** The route draws itself, then the pin settles on the venue. */
export function LocationScreen({ wedding, length }: ScreenProps) {
  const frame = useCurrentFrame()
  const pin = ramp(frame, 98, 24, Easing.bezier(0.3, 1.4, 0.5, 1))
  return (
    <div className="v-location" style={{ "--pin": pin, "--pin-seen": Math.min(1, pin * 1.6) } as CSSProperties}>
      <Screen length={length} className="v-center">
        <Heading title="Finding us" />
        <RouteCard wedding={wedding} draw={ramp(frame, 28, 76, Easing.bezier(0.45, 0, 0.25, 1))} />
      </Screen>
    </div>
  )
}

/** Crescent, the supplication for the couple, two lanterns. This screen is the last frame. */
export function ClosingScreen({ wedding, length }: ScreenProps) {
  const frame = useCurrentFrame()
  const seconds = frame / FPS
  const wave = (period: number, shift: number) => Math.sin((seconds / period) * 2 * Math.PI + shift)
  const starts: Record<number, number> = { 0: 10, 1: 30, 3: 80, 4: 108, 5: 134, 6: 158 }

  return (
    <Screen length={length} fadeOut={0} className="v-closing">
      <ClosingScene
        wedding={wedding}
        reveal={revealAt(frame, (order) => starts[order] ?? 0, 42, 0)}
        lanterns={[
          { swing: 2.2 * wave(13, 0), glow: 0.81 + 0.19 * wave(8.4, 0) },
          { swing: 2.2 * wave(16, 2), glow: 0.81 + 0.19 * wave(8.4, 2.4) },
        ]}
      >
        <Motes seed="closing" count={22} />
      </ClosingScene>
    </Screen>
  )
}

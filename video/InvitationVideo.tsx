import type { ComponentProps, CSSProperties, ImgHTMLAttributes, ReactNode } from "react"
import { AbsoluteFill, Html5Audio, Img, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion"
import { wedding } from "../content/wedding"
import { AssetContext, ImageContext } from "../design/shared"
import { ClosingScreen, FestivitiesScreen, InviteScreen, LocationScreen, OpeningScreen, ReceptionScreen, SaveScreen } from "./screens"
import { timeline, videoPhotos, type Span } from "./timeline"

const asset = (path: string) => staticFile(path)

/** Holds each frame until the picture has loaded. Lazy loading would never finish here. */
function VideoImage({ loading: _loading, decoding: _decoding, ...props }: ImgHTMLAttributes<HTMLImageElement>) {
  return <Img {...(props as unknown as ComponentProps<typeof Img>)} />
}

function Part({ span, name, children }: { span: Span; name: string; children: ReactNode }) {
  if (!span.length) return null
  return (
    <Sequence name={name} from={span.from} durationInFrames={span.length}>
      {children}
    </Sequence>
  )
}

export function InvitationVideo() {
  const photos = videoPhotos()
  const t = timeline(photos.length)
  const { soundtrack } = wedding.video
  // The glint crosses the names in two seconds, then rests.
  const shine = `${100 - Math.min(1, (useCurrentFrame() % 126) / 60) * 100}%`

  return (
    <AssetContext.Provider value={asset}>
      <ImageContext.Provider value={VideoImage}>
        <AbsoluteFill className="v-gloss" style={{ background: "#F8F5EF", "--shine": shine } as CSSProperties}>
          <Part name="Invitation page" span={t.invite}>
            <InviteScreen wedding={wedding} length={t.invite.length} photo={photos[0]} />
          </Part>
          {/* Listed after the page so that it lies on top while it dissolves. */}
          <Part name="Opening box" span={t.open}>
            <OpeningScreen wedding={wedding} length={t.open.length} />
          </Part>
          <Part name="Save the date" span={t.save}>
            <SaveScreen wedding={wedding} length={t.save.length} />
          </Part>
          <Part name="Festivities" span={t.festivities}>
            <FestivitiesScreen wedding={wedding} length={t.festivities.length} />
          </Part>
          <Part name="Grand reception" span={t.reception}>
            <ReceptionScreen wedding={wedding} length={t.reception.length} />
          </Part>
          <Part name="Location" span={t.location}>
            <LocationScreen wedding={wedding} length={t.location.length} />
          </Part>
          <Part name="Closing" span={t.closing}>
            <ClosingScreen wedding={wedding} length={t.closing.length} />
          </Part>
          {wedding.draft && <p className="draft-note">Sample details</p>}
        </AbsoluteFill>

        {soundtrack && (
          <Html5Audio
            src={staticFile(soundtrack)}
            loop
            // Count frames across repeats, or a short track would fade in afresh each time.
            loopVolumeCurveBehavior="extend"
            volume={(frame) => interpolate(frame, [0, 30, t.total - 75, t.total - 6], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
          />
        )}
      </ImageContext.Provider>
    </AssetContext.Provider>
  )
}

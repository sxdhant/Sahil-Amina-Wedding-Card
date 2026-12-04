import { Composition } from "remotion"
import { InvitationVideo } from "./InvitationVideo"
import { FPS, HEIGHT, WIDTH, timeline, videoPhotos } from "./timeline"

export function Root() {
  return (
    <Composition
      id="Invitation"
      component={InvitationVideo}
      width={WIDTH}
      height={HEIGHT}
      fps={FPS}
      durationInFrames={timeline(0).total}
      // The video grows by a few seconds for every photograph in public/photos.
      calculateMetadata={() => ({ durationInFrames: timeline(videoPhotos().length).total })}
    />
  )
}

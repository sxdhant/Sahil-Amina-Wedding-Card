// Entry point for Remotion. Fonts load first, then the shared look, then the video's own.
import "./fonts"
import "../design/design.css"
import "./video.css"
import { registerRoot } from "remotion"
import { Root } from "./Root"

registerRoot(Root)

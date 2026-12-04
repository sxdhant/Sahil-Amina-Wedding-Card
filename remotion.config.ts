/**
 * Settings for the separate MP4 render (`npm run video`).
 * The composition is laid out like a phone screen, 432 × 768, and drawn at
 * 2.5× so the file is a full 1080 × 1920.
 */
import { Config } from "@remotion/cli/config"

Config.setScale(2.5)
Config.setVideoImageFormat("jpeg")
Config.setJpegQuality(95)
// H.264 with an audio track (silent if there is no music) plays almost everywhere.
Config.setCodec("h264")
Config.setCrf(21)
Config.setColorSpace("bt709")
Config.setEnforceAudioTrack(true)
Config.setOverwriteOutput(true)

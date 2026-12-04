import "@fontsource/cormorant-garamond/400.css"
import "@fontsource/cormorant-garamond/500.css"
import "@fontsource/cormorant-garamond/600.css"
import "@fontsource/cormorant-garamond/400-italic.css"
import "@fontsource/cormorant-garamond/500-italic.css"
import "@fontsource/lato/400.css"
import "@fontsource/amiri/400.css"
import { cancelRender, continueRender, delayRender } from "remotion"
import { wedding } from "../content/wedding"
import { BISMILLAH, NIKAH_DUA } from "../design/shared"

// No frame may be drawn before its typeface has arrived. Asking with the real
// text makes sure every character range the invitation needs is fetched.
const latin = `${JSON.stringify(wedding)} ’‘“”–&`
const arabic = [BISMILLAH.arabic, ...NIKAH_DUA.arabic].join(" ")

const handle = delayRender("Loading fonts")

Promise.all([
  ...["400", "500", "600", "italic 400", "italic 500"].map((style) => document.fonts.load(`${style} 24px "Cormorant Garamond"`, latin)),
  document.fonts.load('400 16px "Lato"', latin),
  document.fonts.load('400 24px "Amiri"', arabic),
]).then(
  () => continueRender(handle),
  (error) => cancelRender(error),
)

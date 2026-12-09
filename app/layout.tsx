import type { Metadata, Viewport } from "next"
import type { ReactNode } from "react"
import "@fontsource/cormorant-garamond/400.css"
import "@fontsource/cormorant-garamond/500.css"
import "@fontsource/cormorant-garamond/600.css"
import "@fontsource/cormorant-garamond/400-italic.css"
import "@fontsource/cormorant-garamond/500-italic.css"
import "@fontsource/lato/400.css"
import "@fontsource/amiri/400.css"
import "../design/design.css"
import "./globals.css"
import { wedding } from "../content/wedding"
import { longDate } from "../lib/dates"

const { groom, bride } = wedding.couple
const main = wedding.events.find((e) => e.id === wedding.mainEventId) ?? wedding.events[0]

export const metadata: Metadata = {
  title: `${groom.name} & ${bride.name} | Walima invitation`,
  description: `Together with their families, ${groom.name} and ${bride.name} invite you to their ${main.title} on ${longDate(main.start)}.`,
  robots: { index: false, follow: false },
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#F8F5EF",
}

// Without JavaScript the box cannot open, so show the whole card instead.
const NO_SCRIPT = `.opening{display:none}.reveal,.rv,.l{opacity:1!important;filter:none!important;translate:none!important}.draw{stroke-dashoffset:0!important}.scroll-sheet{grid-template-rows:1fr!important}`

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <noscript>
          <style>{NO_SCRIPT}</style>
        </noscript>
        {children}
      </body>
    </html>
  )
}

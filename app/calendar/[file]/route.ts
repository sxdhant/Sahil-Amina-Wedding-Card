import { wedding } from "../../../content/wedding"
import { icsFile } from "../../../lib/calendar"

/**
 * Writes /calendar/nikah.ics and friends at build time. A real file with the
 * right type opens the calendar on iPhones; script-made downloads often do not.
 */
export const dynamic = "force-static"
export const dynamicParams = false

export function generateStaticParams() {
  return wedding.events.map((event) => ({ file: `${event.id}.ics` }))
}

export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params
  const event = wedding.events.find((e) => `${e.id}.ics` === file)
  if (!event) return new Response("Not found", { status: 404 })
  return new Response(icsFile(wedding, [event], Date.now()), {
    headers: { "Content-Type": "text/calendar; charset=utf-8" },
  })
}

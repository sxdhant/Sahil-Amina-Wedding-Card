# Nikah invitation

A mobile-first wedding invitation in two forms that share one design:

- a **website** guests open on their phones, and
- a **vertical video** (1080 × 1920 MP4) you can send on WhatsApp.

Needs [Node.js](https://nodejs.org) 20.9 or newer. Run `npm install` once.

## 1. Put in the real details

Everything guests read is in [`content/wedding.ts`](content/wedding.ts). The website and the video both use it.

**Still samples: parents' lines, event times, dress codes, the Haldi date and the Haldi and Nikah venues.**

| Field | What to enter |
| --- | --- |
| `couple` | Both names and the parents' lines |
| `events` | Date, time, venue, area, dress code and colours for each celebration. Delete any you are not holding |
| `mainEventId` | The event the countdown and calendar buttons use (the Nikah) |
| `location` | Venue name and address for the map card. Paste a Google Maps share link into `mapsUrl` for an exact pin |
| `utcOffset` | The venue's time zone. `+05:30` is India |
| `invitationMessage`, `reception`, `closing` | The wording |
| `draft` | Set to `false` when everything is right. This removes the "Sample details" label |

Dates are written as `"2026-12-25T16:30"` (24-hour clock, local time at the venue).

## 2. Add your photographs

Put them in [`public/photos`](public/photos) and number them in the order you want: `1.jpg`, `2.jpg`, `3.jpg`.

- JPG, PNG, WebP or AVIF. **iPhone HEIC files will not show**, so convert them to JPG first.
- The website and video use photo 1 only, as the soft backdrop behind the names. A light, warm photo suits the design best.
- Keep files to about 2000 pixels on the long side so they load quickly on mobile data.

## 3. Preview the website

```bash
npm run dev
```

Open the address it prints. If newly added photos do not appear, stop it and start it again.

To try it on your phone, join the same Wi-Fi and open the **Network** address it prints. If Windows asks, allow Node.js through the firewall.

## 4. Publish the website

```bash
npm run build
```

This writes plain files to `out/`. Upload that folder to any static host (Netlify, Vercel, Cloudflare Pages and so on). It must sit at the top of a domain or subdomain, not inside a subfolder.

## 5. Make the video

```bash
npm run video
```

The file is saved as `renders/invitation.mp4`. The first run downloads a headless browser (about 130 MB) once.

- `npm run video:studio` opens a preview you can scrub through.
- The video is **silent** unless you add music you have the right to use: put the file in `public/music/` and set `video: { soundtrack: "music/your-file.mp3" }`.
- It has no countdown, buttons or links, since a video cannot be tapped. Send the website link along with it.

## Where things are

| Folder | Contents |
| --- | --- |
| `content/` | The wedding details |
| `design/` | The shared look: arches, box, scroll, cards, lanterns |
| `components/`, `app/` | The website: scrolling, touch and movement |
| `video/` | The MP4: screen order and timing |
| `public/art/` | Flowers and marble, drawn by `npm run art` |

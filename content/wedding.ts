/**
 * Every detail guests see lives in this file. The website and the MP4 both read it.
 *
 * The couple's names, the Nikah and reception dates and the reception venue are
 * real. Parents, times, dress codes, Haldi and the Nikah venue are still SAMPLES.
 * Replace them, then set `draft` to false to remove the
 * "sample details" notice from the website and the video.
 */

export type EventId = "haldi" | "mehendi" | "sangeet" | "nikah" | "reception"

export interface WeddingEvent {
  id: EventId
  title: string
  /** Local date and time at the venue, "YYYY-MM-DDTHH:mm" (24-hour). */
  start: string
  durationMinutes: number
  /** Shown instead of the clock time, e.g. "Baad Namaz e ASR". */
  timeLabel?: string
  /** No set time: cards show the date only and calendars get an all-day entry. */
  allDay?: boolean
  /** "" leaves the venue or dress code off the card. */
  venue: string
  area: string
  dressCode: string
  /** Dress-code colour swatches, each with a name for screen readers. */
  swatches: { name: string; hex: string }[]
}

export interface Wedding {
  draft: boolean
  /** Offset of the venue's time zone from UTC. India is +05:30. */
  utcOffset: string
  couple: {
    /** `name` is the short form; `fullName` appears on the invitation page. */
    groom: { name: string; fullName: string; parents: string }
    bride: { name: string; fullName: string; parents: string }
  }
  invitationMessage: string
  events: WeddingEvent[]
  /** The event the countdown and "Add to calendar" point to. */
  mainEventId: EventId
  /** Captions for the photos in public/photos, in file-name order. Optional. */
  photoCaptions: string[]
  reception: { invitationLine: string; note: string }
  location: {
    venue: string
    addressLines: string[]
    /** Paste a Google Maps share link here, or leave "" to search by address. */
    mapsUrl: string
  }
  closing: { familyLine: string }
  video: {
    /** Optional music for the MP4, e.g. "music/nasheed.mp3" inside public/. "" renders silent. */
    soundtrack: string
  }
}

export const wedding: Wedding = {
  draft: false,
  utcOffset: "+05:30",

  couple: {
    groom: { name: "Sahil", fullName: "Sheikh Sahil Azad", parents: "S/o Mr. Sheikh Azad & Mrs. Shagufta Jabeen" },
    bride: { name: "Amina", fullName: "Amina Shirin", parents: "D/o Mr. Sajid Ali & Mrs. Shama Ali" },
  },

  // "" leaves the line out.
  invitationMessage: "",

  events: [
    {
      id: "haldi",
      title: "Haldi",
      start: "2027-01-02T16:00",
      timeLabel: "Baad Namaz e ASR",
      durationMinutes: 180,
      venue: "",
      area: "",
      dressCode: "",
      swatches: [
        { name: "butter yellow", hex: "#EBD68E" },
        { name: "cream", hex: "#F4E8C6" },
      ],
    },
    {
      id: "nikah",
      title: "Nikaah",
      start: "2027-01-04T00:00",
      allDay: true,
      durationMinutes: 1440,
      venue: "",
      area: "",
      dressCode: "",
      swatches: [
        { name: "ivory", hex: "#F8F5EF" },
        { name: "champagne gold", hex: "#CDB68A" },
      ],
    },
    {
      id: "reception",
      title: "Walima",
      start: "2027-01-06T19:30",
      durationMinutes: 240,
      venue: "Shamiyana Palace",
      area: "Boriyakhurd, Azaad Nagar Rd, Raipur (C.G)",
      dressCode: "",
      swatches: [
        { name: "beige", hex: "#DCCBB0" },
        { name: "soft champagne", hex: "#E9DDC9" },
      ],
    },
  ],

  mainEventId: "nikah",

  photoCaptions: [],

  reception: {
    invitationLine: "Our families request the pleasure of your company at the Walima of",
    // "" leaves the line out.
    note: "",
  },

  location: {
    // The reception venue. The map card and "Copy address" use it.
    venue: "Shamiyana Palace",
    addressLines: ["Boriyakhurd, Azaad Nagar Rd", "Raipur (C.G)"],
    mapsUrl: "https://maps.app.goo.gl/25Erny5cAMiPg27i6",
  },

  closing: { familyLine: "With love and duas, from both our families" },

  video: { soundtrack: "" },
}

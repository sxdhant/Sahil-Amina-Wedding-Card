"use client"

import { createContext, useContext, type CSSProperties, type ElementType } from "react"

/** Resolves a file in /public. The website and the video renderer do this differently. */
export const AssetContext = createContext<(path: string) => string>((path) => `/${path}`)
export const useAsset = () => useContext(AssetContext)

/** A plain <img> on the web; the video uses one that holds the frame until loaded. */
export const ImageContext = createContext<ElementType>("img")
export const useImage = () => useContext(ImageContext)

/**
 * "Reveal": how the n-th element of a composition appears. On the web it is a
 * CSS transition triggered by an ancestor's `.is-in`; the video computes it
 * from the frame number instead.
 */
export type Reveal = (order: number) => { className: string; style?: CSSProperties }

export const cssReveal: Reveal = (order) => ({ className: "rv", style: { "--i": order } as CSSProperties })

export const cx = (...names: (string | false | undefined)[]) => names.filter(Boolean).join(" ")

/** Sacred text is kept in one place so it is typed once and checked once. */
export const BISMILLAH = {
  arabic: "بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ",
  english: "In the name of Allah, the Most Gracious, the Most Merciful",
}

/** The supplication for newlyweds (Sunan Abi Dawud 2130, Jami‘ at-Tirmidhi 1091). */
export const NIKAH_DUA = {
  arabic: ["بَارَكَ اللَّهُ لَكَ، وَبَارَكَ عَلَيْكَ،", "وَجَمَعَ بَيْنَكُمَا فِي خَيْرٍ"],
  english: "May Allah bless you, send His blessings upon you, and join you together in goodness.",
}

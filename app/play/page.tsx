import type { Metadata } from "next"
import { HarpGame } from "@/components/harp-game"

export const metadata: Metadata = {
  title: "Play: Harp echo — Tiana Horn",
  description: "A little harp game: listen to the tune, then play it back. Every round adds a note.",
}

export default function PlayPage() {
  return (
    <>
      <HarpGame />
    </>
  )
}

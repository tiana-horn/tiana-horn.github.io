import { ContactSection } from "@/components/contact-section"
import { ExperienceQuest } from "@/components/experience-quest"
import { RisoHero } from "@/components/riso-hero"
import { StudioDesktop } from "@/components/studio-desktop"

export default function Home() {
  return (
    <main id="top">
      <RisoHero />
      <section id="desktop" aria-label="Studio desktop">
        <StudioDesktop />
      </section>
      <ExperienceQuest />
      <ContactSection />
    </main>
  )
}

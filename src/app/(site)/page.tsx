import { Suspense } from "react";
import { ActivityData, ActivityHeading, ActivitySkeleton } from "@/components/site/activity";
import { Contact } from "@/components/site/contact";
import { Experience } from "@/components/site/experience";
import { Footer } from "@/components/site/footer";
import { Hero } from "@/components/site/hero";
import { CursorGlow, ScrollProgress, SmoothScroll } from "@/components/site/motion-bits";
import { Navbar } from "@/components/site/navbar";
import { Projects } from "@/components/site/projects";
import { Skills } from "@/components/site/skills";
import { Kudos } from "@/components/site/kudos";
import { Terminal } from "@/components/site/terminal";
import { Tldr } from "@/components/site/tldr";
import { VisitorBeacon } from "@/components/site/visitor-beacon";
import { profile } from "@/lib/data";

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  jobTitle: profile.role,
  url: profile.site,
  email: `mailto:${profile.email}`,
  address: { "@type": "PostalAddress", addressLocality: "Patna", addressCountry: "IN" },
  alumniOf: "Parul University",
  sameAs: [profile.github, profile.linkedin],
};

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <SmoothScroll />
      <ScrollProgress />
      <CursorGlow />
      <div aria-hidden className="bg-noise pointer-events-none fixed inset-0 z-[55] opacity-[0.025] mix-blend-overlay dark:opacity-[0.05]" />
      <Navbar />
      <main className="relative z-10 flex-1">
        <Hero />
        <Skills />
        <Experience />
        <Projects />
        <section id="activity" className="relative py-28">
          <div className="mx-auto max-w-6xl px-6">
            <ActivityHeading />
            <Suspense fallback={<ActivitySkeleton />}>
              <ActivityData />
            </Suspense>
          </div>
        </section>
        <Contact />
      </main>
      <Footer />
      <VisitorBeacon />
      <Kudos />
      <Terminal />
      <Tldr />
    </>
  );
}

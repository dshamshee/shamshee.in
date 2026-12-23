"use client";

import { motion, useScroll, useSpring } from "motion/react";
import { ArrowUpRight, Briefcase, CheckCircle2, Globe } from "lucide-react";
import Image from "next/image";
import { useRef } from "react";
import { Badge } from "@/components/ui/badge";
import { clientWork, experience } from "@/lib/data";
import { Reveal, SectionHeading } from "./motion-bits";

export function Experience() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 70%", "end 60%"] });
  const scaleY = useSpring(scrollYProgress, { stiffness: 100, damping: 30 });

  return (
    <section id="experience" className="relative py-28">
      <div className="mx-auto max-w-6xl px-6">
        <SectionHeading index="02" kicker="Professional Experience" title="Where I've made" accent="real impact." description={experience.intro} />

        <Reveal className="mb-10 flex flex-wrap items-center gap-4 rounded-2xl border bg-card/60 p-5 backdrop-blur">
          <div className="flex size-12 items-center justify-center rounded-xl bg-signal/15 text-signal">
            <Briefcase className="size-6" />
          </div>
          <div className="flex-1">
            <p className="text-lg font-semibold">{experience.company}</p>
            <p className="text-sm text-muted-foreground">{experience.role}</p>
          </div>
          <Badge variant="outline" className="h-7 px-3 font-mono">{experience.period}</Badge>
          <Badge className="h-7 gap-1.5 bg-signal/15 px-3 text-signal">
            <span className="size-1.5 animate-pulse rounded-full bg-signal" /> Live in production
          </Badge>
        </Reveal>

        <div ref={ref} className="relative">
          <div className="absolute top-0 bottom-0 left-[11px] w-px bg-border md:left-1/2" />
          <motion.div style={{ scaleY }} className="absolute top-0 bottom-0 left-[11px] w-px origin-top bg-signal md:left-1/2" />

          <div className="space-y-16">
            {clientWork.map((p, i) => (
              <div key={p.slug} id={`project-${p.slug}`} className="relative grid grid-cols-[minmax(0,1fr)] gap-6 pl-10 md:grid-cols-2 md:gap-14 md:pl-0">
                <motion.span
                  initial={{ scale: 0 }}
                  whileInView={{ scale: 1 }}
                  viewport={{ once: true, margin: "-40%" }}
                  className="absolute top-2 left-[5px] z-10 size-[13px] rounded-full border-2 border-background bg-signal ring-4 ring-signal/20 md:left-[calc(50%-6px)]"
                />

                <Reveal className={i % 2 ? "md:order-2" : "md:text-right"}>
                  <div className={`flex flex-wrap items-center gap-2 font-mono text-xs text-muted-foreground ${i % 2 ? "" : "md:justify-end"}`}>
                    <span>{p.period}</span>·<span>{p.company}</span>
                  </div>
                  <h3 className="mt-2 text-2xl font-semibold tracking-tight">{p.name}</h3>
                  <p className="font-serif text-lg italic text-signal">{p.subtitle}</p>
                  {p.blurb && <p className="mt-3 text-sm font-medium">{p.blurb}</p>}
                  <p className="mt-3 text-muted-foreground">{p.description}</p>
                  <ul className={`mt-4 space-y-2 text-sm ${i % 2 ? "" : "md:ml-auto"}`}>
                    {p.bullets.map((b) => (
                      <li key={b} className={`flex gap-2 ${i % 2 ? "" : "md:flex-row-reverse"}`}>
                        <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-signal" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                  <div className={`mt-4 flex flex-wrap gap-1.5 ${i % 2 ? "" : "md:justify-end"}`}>
                    {p.tech.map((t) => (
                      <Badge key={t} variant="secondary" className="font-mono text-[11px]">{t}</Badge>
                    ))}
                  </div>
                </Reveal>

                <Reveal delay={0.15} className={i % 2 ? "md:order-1" : ""}>
                  <a
                    href={p.live}
                    target={p.live ? "_blank" : undefined}
                    rel="noopener noreferrer"
                    className="group block overflow-hidden rounded-2xl border bg-card shadow-xl shadow-black/5"
                    onClick={(e) => !p.live && e.preventDefault()}
                  >
                    <div className="flex items-center gap-2 border-b bg-muted/40 px-3 py-2">
                      <span className="size-2.5 rounded-full bg-muted-foreground/30" />
                      <span className="size-2.5 rounded-full bg-muted-foreground/30" />
                      <span className="size-2.5 rounded-full bg-muted-foreground/30" />
                      <span className="ml-2 flex min-w-0 flex-1 items-center gap-1.5 truncate rounded-md bg-background px-2 py-0.5 font-mono text-[11px] text-muted-foreground">
                        <Globe className="size-3 shrink-0" /> {p.liveLabel}
                      </span>
                      {p.live && <ArrowUpRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-signal" />}
                    </div>
                    <div className="relative aspect-[16/8.5] overflow-hidden">
                      <Image
                        src={p.image}
                        alt={`${p.name} screenshot`}
                        fill
                        sizes="(min-width: 768px) 560px, 100vw"
                        className="object-cover object-top transition-transform duration-[1.5s] ease-out group-hover:scale-105"
                      />
                    </div>
                  </a>
                </Reveal>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

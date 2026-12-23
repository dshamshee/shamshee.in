"use client";

import { motion } from "motion/react";
import { Layers, Server, Database, Wrench } from "lucide-react";
import { skillGroups } from "@/lib/data";
import { cn } from "@/lib/utils";
import { Reveal, SectionHeading, SpotlightCard } from "./motion-bits";

const ICONS = [Layers, Server, Database, Wrench];
const ALL = [...new Set(skillGroups.flatMap((g) => g.items))];

function Marquee({ items, reverse }: { items: string[]; reverse?: boolean }) {
  return (
    <div className="group flex overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
      {[0, 1].map((k) => (
        <div
          key={k}
          aria-hidden={k === 1}
          className={cn(
            "flex shrink-0 animate-marquee items-center gap-4 pr-4 group-hover:[animation-play-state:paused]",
            reverse && "[animation-direction:reverse]",
          )}
        >
          {items.map((s) => (
            <span key={s} className="rounded-full border bg-card/50 px-5 py-2 font-mono text-sm whitespace-nowrap text-muted-foreground transition-colors hover:border-signal/50 hover:text-foreground">
              {s}
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}

export function Skills() {
  return (
    <section id="skills" className="relative py-28">
      <div className="mx-auto max-w-6xl px-6">
        <SectionHeading index="01" kicker="Toolkit" title="The stack I" accent="build with." description="Tools I reach for daily to take products from an idea to production." />
      </div>

      <Reveal className="mb-14 space-y-4">
        <Marquee items={ALL.slice(0, Math.ceil(ALL.length / 2))} />
        <Marquee items={ALL.slice(Math.ceil(ALL.length / 2))} reverse />
      </Reveal>

      <div className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)] gap-4 px-6 md:grid-cols-3">
        {skillGroups.map((g, gi) => {
          const Icon = ICONS[gi];
          return (
            <Reveal key={g.title} delay={gi * 0.08} className={cn(gi === 0 && "md:col-span-2", gi === 3 && "md:col-span-2")}>
              <SpotlightCard className="h-full p-6">
                <div className="relative flex items-start justify-between">
                  <div>
                    <div className="mb-4 inline-flex size-10 items-center justify-center rounded-xl border bg-background text-signal">
                      <Icon className="size-5" />
                    </div>
                    <h3 className="text-lg font-semibold">{g.title}</h3>
                    <p className="text-sm text-muted-foreground">{g.blurb}</p>
                  </div>
                  <span className="font-mono text-xs text-muted-foreground/60">0{gi + 1}</span>
                </div>
                <motion.ul
                  initial="hidden"
                  whileInView="show"
                  viewport={{ once: true }}
                  variants={{ show: { transition: { staggerChildren: 0.05 } } }}
                  className="relative mt-6 flex flex-wrap gap-2"
                >
                  {g.items.map((s) => (
                    <motion.li
                      key={s}
                      variants={{ hidden: { opacity: 0, y: 10, scale: 0.9 }, show: { opacity: 1, y: 0, scale: 1 } }}
                      whileHover={{ y: -3 }}
                      className="rounded-lg border bg-background/70 px-3 py-1.5 text-sm"
                    >
                      {s}
                    </motion.li>
                  ))}
                </motion.ul>
              </SpotlightCard>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}

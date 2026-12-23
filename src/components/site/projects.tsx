"use client";

import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { ArrowUpRight, Zap } from "lucide-react";
import Image from "next/image";
import { useRef } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { profile, projects, type Project } from "@/lib/data";
import { GithubIcon } from "./brand-icons";
import { Reveal, SectionHeading } from "./motion-bits";

function StackCard({ p, i, total, progress }: { p: Project; i: number; total: number; progress: MotionValue<number> }) {
  const targetScale = 1 - (total - 1 - i) * 0.05;
  const scale = useTransform(progress, [i / total, 1], [1, targetScale]);
  const imgRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: imgRef, offset: ["start end", "end start"] });
  const imgY = useTransform(scrollYProgress, [0, 1], [30, -30]);

  return (
    <div id={`project-${p.slug}`} className="sticky top-24 flex items-start justify-center" style={{ paddingTop: i * 28 }}>
      <motion.article
        style={{ scale }}
        className="grid w-full grid-cols-[minmax(0,1fr)] origin-top overflow-hidden rounded-3xl border bg-card shadow-2xl shadow-black/10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]"
      >
        <div className="flex flex-col p-7 sm:p-10">
          <div className="flex items-center gap-3 font-mono text-xs text-muted-foreground">
            <span className="text-signal">Project 0{i + 1}</span>
            <span className="h-px flex-1 bg-border" />
            <Badge className="gap-1 bg-signal/15 text-signal"><Zap className="size-3" /> Live</Badge>
          </div>
          <h3 className="mt-6 text-3xl font-semibold tracking-tight sm:text-4xl">{p.name}</h3>
          <p className="font-serif text-xl italic text-signal">{p.subtitle}</p>
          <p className="mt-4 text-muted-foreground">{p.description}</p>
          <ul className="mt-5 space-y-2.5 text-sm">
            {p.bullets.map((b) => (
              <li key={b} className="flex gap-3">
                <span className="mt-2 size-1.5 shrink-0 rounded-full bg-signal" />
                {b}
              </li>
            ))}
          </ul>
          <div className="mt-6 flex flex-wrap gap-1.5">
            {p.tech.map((t) => (
              <Badge key={t} variant="outline" className="font-mono text-[11px]">{t}</Badge>
            ))}
          </div>
          <div className="mt-auto flex flex-wrap gap-2 pt-8">
            {p.live && (
              <Button className="rounded-full bg-signal text-signal-foreground hover:bg-signal/90" render={<a href={p.live} target="_blank" rel="noopener noreferrer" />}>
                Live demo <ArrowUpRight />
              </Button>
            )}
            {p.repo && (
              <Button variant="outline" className="rounded-full" render={<a href={p.repo} target="_blank" rel="noopener noreferrer" />}>
                <GithubIcon className="size-4" /> Source
              </Button>
            )}
          </div>
        </div>
        <div ref={imgRef} className="relative flex min-h-64 items-center overflow-hidden border-t bg-gradient-to-br from-signal/15 via-muted/40 to-glow/15 p-6 sm:p-10 lg:border-t-0 lg:border-l">
          <div className="bg-grid absolute inset-0 opacity-60" />
          <motion.div style={{ y: imgY }} className="group relative w-full">
            <div className="overflow-hidden rounded-xl border bg-background shadow-2xl shadow-black/30 transition-transform duration-500 group-hover:-translate-y-1 group-hover:rotate-[-0.5deg]">
              <div className="flex items-center gap-1.5 border-b bg-muted/60 px-3 py-2">
                <span className="size-2 rounded-full bg-red-400/80" />
                <span className="size-2 rounded-full bg-yellow-400/80" />
                <span className="size-2 rounded-full bg-green-400/80" />
                <span className="ml-2 truncate font-mono text-[10px] text-muted-foreground">{p.liveLabel}</span>
              </div>
              <div className="relative aspect-[1896/905]">
                <Image src={p.image} alt={`${p.name} screenshot`} fill sizes="(min-width: 1024px) 560px, 100vw" className="object-cover object-top" />
              </div>
            </div>
          </motion.div>
        </div>
      </motion.article>
    </div>
  );
}

export function Projects() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });

  return (
    <section id="projects" className="relative py-28">
      <div className="mx-auto max-w-6xl px-6">
        <SectionHeading index="03" kicker="Selected Projects" title="Things I've" accent="built & shipped." description="Personal products, designed, engineered and deployed end-to-end." />
        <div ref={ref} className="relative space-y-[30vh] pb-[10vh]">
          {projects.map((p, i) => (
            <StackCard key={p.slug} p={p} i={i} total={projects.length} progress={scrollYProgress} />
          ))}
        </div>
        <Reveal className="mt-8 flex justify-center">
          <Button variant="outline" size="lg" className="rounded-full" render={<a href={profile.github} target="_blank" rel="noopener noreferrer" />}>
            <GithubIcon className="size-4" /> Browse all on GitHub <ArrowUpRight />
          </Button>
        </Reveal>
      </div>
    </section>
  );
}

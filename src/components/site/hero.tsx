"use client";

import { AnimatePresence, motion, useScroll, useTransform } from "motion/react";
import { ArrowDown, ArrowUpRight, Clock, Eye, MapPin, GraduationCap } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { profile, stats } from "@/lib/data";
import { GithubIcon, LinkedinIcon } from "./brand-icons";
import { useClock, useLiveCount } from "./client-hooks";
import { CountUp, Magnetic, Reveal, Tilt, WordsReveal, scrollToId } from "./motion-bits";

const ROTATING = ["type-safe", "scalable", "real-time", "pixel-perfect"];

/** Live local time in Patna + how many people are on the site right now. */
function LiveChips() {
  const time = useClock("Asia/Kolkata");
  const viewers = useLiveCount();
  return (
    <>
      <AnimatePresence>
        {time && (
          <motion.span
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="inline-flex items-center gap-1.5 rounded-full border bg-background/60 px-3 py-1 font-mono text-xs text-muted-foreground backdrop-blur"
            title="My local time"
          >
            <Clock className="size-3 text-signal" /> {time} IST
          </motion.span>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {viewers > 1 && (
          <motion.span
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="inline-flex items-center gap-1.5 rounded-full border border-glow/30 bg-glow/10 px-3 py-1 text-xs font-medium backdrop-blur"
          >
            <Eye className="size-3 text-glow" />
            <motion.span key={viewers} initial={{ y: -6, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="tabular-nums">
              {viewers}
            </motion.span>
            people viewing now
          </motion.span>
        )}
      </AnimatePresence>
    </>
  );
}

function RotatingWord() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setI((v) => (v + 1) % ROTATING.length), 2400);
    return () => clearInterval(id);
  }, []);
  return (
    <span className="relative inline-flex h-[1.15em] overflow-hidden align-bottom">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={ROTATING[i]}
          initial={{ y: "100%", opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: "-100%", opacity: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="text-gradient font-serif italic"
        >
          {ROTATING[i]}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

type Tok = [string, string]; // [className, text]
const CODE: Tok[][] = [
  [["text-chart-4", "const"], ["", " developer "], ["text-muted-foreground", "="], ["", " {"]],
  [["", "  name"], ["text-muted-foreground", ": "], ["text-chart-3", `"${profile.name}"`], ["", ","]],
  [["", "  role"], ["text-muted-foreground", ": "], ["text-chart-3", `"${profile.role}"`], ["", ","]],
  [["", "  education"], ["text-muted-foreground", ": "], ["text-chart-3", `"MCA, Parul University"`], ["", ","]],
  [["", "  stack"], ["text-muted-foreground", ": "], ["", "["], ["text-chart-3", `"Next.js"`], ["", ", "], ["text-chart-3", `"React"`], ["", ", "], ["text-chart-3", `"Node"`], ["", ", "], ["text-chart-3", `"Mongo"`], ["", "],"]],
  [["", "  open_to"], ["text-muted-foreground", ": "], ["text-chart-3", `"${profile.openTo}"`], ["", ","]],
  [["", "  currently"], ["text-muted-foreground", ": "], ["text-chart-3", `"${profile.currently}"`], ["", ","]],
  [["", "};"]],
];

const LINE_STARTS = CODE.reduce<number[]>((acc, line, i) => {
  acc.push(i === 0 ? 0 : acc[i - 1] + CODE[i - 1].reduce((m, [, t]) => m + t.length, 0) + 1);
  return acc;
}, []);

function CodeCard() {
  const total = CODE.reduce((n, line) => n + line.reduce((m, [, t]) => m + t.length, 0) + 1, 0);
  const [shown, setShown] = useState(0);
  useEffect(() => {
    const step = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? total : 2;
    let n = 0;
    const id = setInterval(() => {
      n += step;
      setShown(n);
      if (n >= total) clearInterval(id);
    }, 18);
    return () => clearInterval(id);
  }, [total]);

  return (
    <Tilt className="w-full">
      <div className="relative overflow-hidden rounded-2xl border bg-card/80 shadow-2xl shadow-signal/5 backdrop-blur-xl">
        <div className="flex items-center gap-2 border-b px-4 py-3">
          <span className="size-3 rounded-full bg-red-400/80" />
          <span className="size-3 rounded-full bg-yellow-400/80" />
          <span className="size-3 rounded-full bg-green-400/80" />
          <span className="ml-3 font-mono text-xs text-muted-foreground">developer.ts</span>
          <span className="ml-auto flex items-center gap-1.5 font-mono text-[10px] text-signal">
            <span className="size-1.5 animate-pulse rounded-full bg-signal" /> LIVE
          </span>
        </div>
        <pre className="overflow-x-auto p-5 font-mono text-[13px] leading-6">
          {CODE.map((line, li) => {
            const start = LINE_STARTS[li];
            const len = line.reduce((m, [, t]) => m + t.length, 0);
            const visible = Math.max(0, Math.min(len, shown - start));
            const typing = shown >= start && shown < start + len + 1;
            return (
              <div key={li} className="flex">
                <span className="mr-4 w-4 select-none text-right text-muted-foreground/40">{li + 1}</span>
                <span>
                  {line.map(([cls, text], ti) => {
                    const offset = line.slice(0, ti).reduce((m, [, t]) => m + t.length, 0);
                    const part = text.slice(0, Math.max(0, visible - offset));
                    return part ? <span key={ti} className={cls}>{part}</span> : null;
                  })}
                  {typing && <span className="ml-px inline-block h-4 w-2 translate-y-0.5 animate-pulse bg-signal" />}
                </span>
              </div>
            );
          })}
        </pre>
      </div>
    </Tilt>
  );
}

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [0, 120]);
  const opacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  return (
    <section id="home" ref={ref} className="relative flex min-h-svh flex-col overflow-hidden pt-28">
      {/* background */}
      <div className="bg-grid absolute inset-0 [mask-image:radial-gradient(ellipse_70%_60%_at_50%_40%,black,transparent)]" />
      <div aria-hidden className="pointer-events-none absolute inset-x-0 -top-40 h-[640px] bg-[radial-gradient(60%_50%_at_30%_30%,var(--aurora-a),transparent_70%),radial-gradient(50%_45%_at_75%_20%,var(--aurora-b),transparent_70%)] blur-2xl" />
      <motion.div
        aria-hidden
        animate={{ x: [0, 60, -40, 0], y: [0, -40, 30, 0] }}
        transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-1/4 left-[10%] size-72 rounded-full bg-signal/20 blur-[100px]"
      />
      <motion.div
        aria-hidden
        animate={{ x: [0, -50, 40, 0], y: [0, 50, -20, 0] }}
        transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
        className="absolute right-[8%] bottom-1/4 size-80 rounded-full bg-glow/20 blur-[110px]"
      />

      <motion.div style={{ y, opacity }} className="relative mx-auto my-auto grid w-full max-w-6xl grid-cols-[minmax(0,1fr)] items-center gap-14 px-6 py-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <div>
          <Reveal className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-2 rounded-full border bg-background/60 px-3 py-1 text-xs font-medium backdrop-blur">
              <span className="relative flex size-2">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex size-2 rounded-full bg-emerald-400" />
              </span>
              {profile.availability}
            </span>
            <LiveChips />
          </Reveal>

          <h1 className="mt-6 text-5xl font-semibold tracking-tighter text-balance sm:text-6xl lg:text-7xl">
            <WordsReveal text="Hi, I'm" className="text-muted-foreground" delay={0.1} />{" "}
            <WordsReveal text={profile.name} wordClassName="text-shimmer" delay={0.25} />
            <br />
            <WordsReveal text="a Full Stack Developer." delay={0.45} />
          </h1>

          <Reveal delay={0.7}>
            <p className="mt-6 max-w-xl text-lg text-muted-foreground text-pretty sm:text-xl">
              Crafting <RotatingWord /> web experiences with React, Next.js &amp; Node.js.
            </p>
          </Reveal>

          <Reveal delay={0.8} className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
            <span className="flex items-center gap-1.5"><MapPin className="size-4 text-signal" /> {profile.location}</span>
            <span className="flex items-center gap-1.5"><GraduationCap className="size-4 text-signal" /> {profile.education}</span>
          </Reveal>

          <Reveal delay={0.9} className="mt-9 flex flex-wrap items-center gap-3">
            <Magnetic>
              <Button size="lg" onClick={() => scrollToId("projects")} className="h-11 rounded-full bg-signal px-6 text-signal-foreground hover:bg-signal/90">
                View my work <ArrowDown />
              </Button>
            </Magnetic>
            <Magnetic>
              <Button size="lg" variant="outline" onClick={() => scrollToId("contact")} className="h-11 rounded-full px-6">
                Let&apos;s talk <ArrowUpRight />
              </Button>
            </Magnetic>
            <div className="ml-1 flex items-center gap-1">
              <Button variant="ghost" size="icon-lg" render={<a href={profile.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub" />}>
                <GithubIcon className="size-5" />
              </Button>
              <Button variant="ghost" size="icon-lg" render={<a href={profile.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" />}>
                <LinkedinIcon className="size-5" />
              </Button>
            </div>
          </Reveal>
        </div>

        <Reveal delay={0.5} y={40} className="space-y-3">
          <CodeCard />
          <p className="hidden items-center justify-center gap-2 text-xs text-muted-foreground sm:flex">
            Press <kbd className="rounded border bg-muted px-1.5 py-0.5 font-mono text-[11px] text-foreground">`</kbd> to open a terminal ·
            <kbd className="rounded border bg-muted px-1.5 py-0.5 font-mono text-[11px] text-foreground">Ctrl K</kbd> for commands
          </p>
        </Reveal>
      </motion.div>

      <div className="relative mt-8">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-px overflow-hidden border-t bg-border px-0 sm:grid-cols-4">
          {stats.map((s, i) => (
            <div key={s.label} className="bg-background">
              <Reveal delay={0.2 + i * 0.08} y={12} className="px-6 py-5">
                <CountUp to={s.value} prefix={s.prefix} suffix={s.suffix} className="text-2xl font-semibold tracking-tight sm:text-3xl" />
                <p className="mt-1 text-xs text-muted-foreground">{s.label}</p>
              </Reveal>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

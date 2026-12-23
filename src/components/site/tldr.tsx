"use client";

import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, CalendarClock, Check, Copy, MapPin, Sparkles, X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { highlights, profile, topStack } from "@/lib/data";
import { GithubIcon, LinkedinIcon } from "./brand-icons";
import { openOverlay, useClock, useOverlay } from "./client-hooks";
import { scrollToId } from "./motion-bits";

/** "Danish in 30 seconds" — a one-screen summary for busy recruiters. */
export function Tldr() {
  const open = useOverlay() === "tldr";
  const close = () => openOverlay(null);
  const time = useClock("Asia/Kolkata");
  const [copied, setCopied] = useState(false);
  const mail = `mailto:${profile.email}?subject=${encodeURIComponent("Opportunity for you — let's talk")}`;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[80] flex items-end justify-center bg-background/60 backdrop-blur-sm sm:items-center sm:p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={close}
          onKeyDown={(e) => e.key === "Escape" && close()}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="tldr-title"
            initial={{ y: 60, opacity: 0, scale: 0.97 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 40, opacity: 0 }}
            transition={{ type: "spring", stiffness: 280, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[92svh] w-full max-w-2xl overflow-y-auto rounded-t-3xl border bg-card p-6 shadow-2xl sm:rounded-3xl sm:p-8"
            data-lenis-prevent
          >
            <div className="pointer-events-none absolute -top-24 -right-16 size-64 rounded-full bg-glow/20 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 -left-16 size-64 rounded-full bg-signal/20 blur-3xl" />
            <button autoFocus onClick={close} aria-label="Close" className="absolute top-4 right-4 rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground">
              <X className="size-5" />
            </button>

            <p className="relative flex items-center gap-1.5 font-mono text-xs tracking-widest text-signal uppercase">
              <Sparkles className="size-3.5" /> TL;DR · 30-second read
            </p>
            <h2 id="tldr-title" className="relative mt-3 text-3xl font-semibold tracking-tight">
              {profile.name}
            </h2>
            <p className="relative text-lg text-muted-foreground">
              {profile.role} · <span className="text-gradient font-serif italic">ships production apps</span>
            </p>

            <div className="relative mt-4 flex flex-wrap gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 font-medium">
                <span className="size-1.5 animate-pulse rounded-full bg-emerald-400" /> Open to {profile.openTo}, freelance & internships
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-muted-foreground">
                <MapPin className="size-3" /> {profile.location} · remote-friendly
              </span>
              {time && (
                <span className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-muted-foreground">
                  <CalendarClock className="size-3" /> {time} IST now
                </span>
              )}
            </div>

            <ul className="relative mt-6 space-y-3">
              {highlights.map((h, i) => (
                <motion.li
                  key={h.metric}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.15 + i * 0.08 }}
                  className="flex gap-4 rounded-2xl border bg-background/50 p-4"
                >
                  <span className="text-gradient w-24 shrink-0 text-xl font-semibold">{h.metric}</span>
                  <span className="text-sm text-muted-foreground">{h.text}</span>
                </motion.li>
              ))}
            </ul>

            <div className="relative mt-6">
              <p className="mb-2 text-xs font-medium text-muted-foreground">Core stack</p>
              <div className="flex flex-wrap gap-1.5">
                {topStack.map((s) => (
                  <span key={s} className="rounded-lg border bg-background/60 px-2.5 py-1 font-mono text-xs">{s}</span>
                ))}
              </div>
            </div>

            <div className="relative mt-7 grid gap-2 sm:grid-cols-2">
              <Button className="h-11 rounded-full bg-signal text-signal-foreground hover:bg-signal/90" render={<a href={mail} />}>
                Email me about a role <ArrowUpRight />
              </Button>
              <Button
                variant="outline"
                className="h-11 rounded-full"
                onClick={() => {
                  navigator.clipboard.writeText(profile.email);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1600);
                }}
              >
                {copied ? <><Check /> Copied!</> : <><Copy /> {profile.email}</>}
              </Button>
            </div>
            <div className="relative mt-3 flex items-center justify-center gap-1 text-sm">
              <Button variant="ghost" size="sm" render={<a href={profile.linkedin} target="_blank" rel="noopener noreferrer" />}>
                <LinkedinIcon className="size-4" /> LinkedIn
              </Button>
              <Button variant="ghost" size="sm" render={<a href={profile.github} target="_blank" rel="noopener noreferrer" />}>
                <GithubIcon className="size-4" /> GitHub
              </Button>
              <Button variant="ghost" size="sm" onClick={() => { close(); setTimeout(() => scrollToId("projects"), 250); }}>
                See projects
              </Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

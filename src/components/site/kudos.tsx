"use client";

import { AnimatePresence, motion, useAnimationControls } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { getSessionId } from "./visitor-beacon";

const MAX = 16;
const KEY = "v_kudos";
type Burst = { id: number; dx: number; emoji: string };

/** Floating applause button: everyone sees the running total, each visitor can clap up to 16 times. */
export function Kudos() {
  const [count, setCount] = useState<number | null>(null);
  const [mine, setMine] = useState(0);
  const [bursts, setBursts] = useState<Burst[]>([]);
  const pending = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const burstId = useRef(0);
  const controls = useAnimationControls();

  useEffect(() => {
    const saved = Number(localStorage.getItem(KEY)) || 0;
    fetch("/api/kudos")
      .then((r) => r.json())
      .then((d) => {
        setMine(saved);
        setCount(d.count ?? 0);
      })
      .catch(() => setCount(0));
  }, []);

  const flush = () => {
    const n = pending.current;
    pending.current = 0;
    if (!n) return;
    fetch("/api/kudos", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ sessionId: getSessionId(), n }),
    })
      .then((r) => r.json())
      .then((d) => typeof d.count === "number" && setCount((c) => Math.max(c ?? 0, d.count)))
      .catch(() => {});
  };

  const clap = () => {
    const id = burstId.current++;
    setBursts((b) => [...b, { id, dx: (Math.random() - 0.5) * 60, emoji: mine >= MAX ? "💜" : ["👏", "✨", "🎉", "💜"][id % 4] }]);
    setTimeout(() => setBursts((b) => b.filter((x) => x.id !== id)), 900);
    controls.start({ scale: [1, 1.18, 1], rotate: [0, -8, 0], transition: { duration: 0.35 } });
    if (mine >= MAX) return;
    const next = mine + 1;
    setMine(next);
    localStorage.setItem(KEY, String(next));
    setCount((c) => (c ?? 0) + 1);
    pending.current++;
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(flush, 700);
  };

  if (count === null) return null;
  const done = mine >= MAX;

  return (
    <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.5 }} className="fixed right-5 bottom-5 z-[65]">
      <Tooltip>
        <TooltipTrigger
          render={
            <motion.button
              animate={controls}
              whileTap={{ scale: 0.9 }}
              onClick={clap}
              aria-label={`Applaud this portfolio. ${count} claps so far`}
              className={cn(
                "group relative flex items-center gap-2 rounded-full border bg-background/80 py-2 pr-4 pl-2 shadow-lg shadow-signal/10 backdrop-blur-xl transition-colors hover:border-signal/50",
                done && "border-glow/40",
              )}
            />
          }
        >
          <span className="relative flex size-8 items-center justify-center rounded-full bg-gradient-to-br from-signal/25 to-glow/25 text-base">
            👏
            {/* progress ring for this visitor's claps */}
            <svg className="absolute inset-0 -rotate-90" viewBox="0 0 36 36" aria-hidden>
              <circle cx="18" cy="18" r="16.5" fill="none" stroke="var(--signal)" strokeWidth="2" strokeLinecap="round" strokeDasharray={`${(mine / MAX) * 103.7} 103.7`} className="transition-[stroke-dasharray] duration-300" />
            </svg>
          </span>
          <span className="font-mono text-sm font-semibold tabular-nums">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span key={count} initial={{ y: -10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 10, opacity: 0 }} className="inline-block">
                {count.toLocaleString("en-IN")}
              </motion.span>
            </AnimatePresence>
          </span>
          <AnimatePresence>
            {bursts.map((b) => (
              <motion.span
                key={b.id}
                initial={{ opacity: 1, y: 0, x: 0, scale: 0.6 }}
                animate={{ opacity: 0, y: -70, x: b.dx, scale: 1.3 }}
                transition={{ duration: 0.85, ease: "easeOut" }}
                className="pointer-events-none absolute top-0 left-4 text-lg"
              >
                {b.emoji}
              </motion.span>
            ))}
          </AnimatePresence>
        </TooltipTrigger>
        <TooltipContent side="left">{done ? "Thank you! 💜" : mine ? `${MAX - mine} claps left — keep going!` : "Like what you see? Give it a clap!"}</TooltipContent>
      </Tooltip>
    </motion.div>
  );
}

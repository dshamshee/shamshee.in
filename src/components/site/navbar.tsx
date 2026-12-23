"use client";

import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { Command as CommandIcon, Menu, Moon, Sparkles, Sun, TerminalSquare, X } from "lucide-react";
import Image from "next/image";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { flushSync } from "react-dom";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { navItems, profile } from "@/lib/data";
import { cn } from "@/lib/utils";
import { CommandMenu } from "./command-menu";
import { openOverlay, useMounted } from "./client-hooks";
import { scrollToId } from "./motion-bits";

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  // The theme is only known in the browser: render a neutral placeholder on the server
  // (and during hydration) so the HTML matches, then swap in the real icon.
  const mounted = useMounted();
  const dark = resolvedTheme !== "light";

  const toggle = (e: React.MouseEvent<HTMLButtonElement>) => {
    const next = dark ? "light" : "dark";
    const apply = () => {
      document.documentElement.classList.toggle("dark", next === "dark");
      document.documentElement.style.colorScheme = next;
      flushSync(() => setTheme(next));
    };
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!document.startViewTransition || reduce) return apply();

    // circular reveal that grows from the button
    const r = e.currentTarget.getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    const root = document.documentElement.style;
    root.setProperty("--vt-x", `${x}px`);
    root.setProperty("--vt-y", `${y}px`);
    root.setProperty("--vt-r", `${Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))}px`);
    document.startViewTransition(apply);
  };

  return (
    <Button variant="ghost" size="icon" aria-label="Toggle theme" onClick={toggle}>
      {mounted ? (
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={dark ? "moon" : "sun"}
            initial={{ rotate: -90, scale: 0, opacity: 0 }}
            animate={{ rotate: 0, scale: 1, opacity: 1 }}
            exit={{ rotate: 90, scale: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            {dark ? <Moon /> : <Sun />}
          </motion.span>
        </AnimatePresence>
      ) : (
        <span className="size-4" />
      )}
    </Button>
  );
}

export function Navbar() {
  const [active, setActive] = useState("home");
  const [hidden, setHidden] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setHidden(y > prev && y > 300 && !mobileOpen);
  });

  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" },
    );
    navItems.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) obs.observe(el);
    });
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setCmdOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const go = (id: string) => {
    setMobileOpen(false);
    scrollToId(id);
  };

  return (
    <>
      <motion.header
        animate={{ y: hidden ? -100 : 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="fixed inset-x-0 top-4 z-50 flex justify-center px-4"
      >
        <nav className="flex w-full max-w-4xl items-center justify-between gap-2 rounded-full border bg-background/70 py-1.5 pr-1.5 pl-3 shadow-lg shadow-black/5 backdrop-blur-xl">
          <button onClick={() => go("home")} className="flex items-center gap-2 font-semibold tracking-tight">
            <Image src="/logo-mark.png" alt="" width={28} height={28} className="size-7 object-contain" priority />
            <span className="hidden sm:inline">{profile.firstName}<span className="text-signal">.</span></span>
          </button>

          <ul className="hidden items-center md:flex">
            {navItems.map(({ id, label }) => (
              <li key={id}>
                <button
                  onClick={() => go(id)}
                  className={cn(
                    "relative rounded-full px-3.5 py-1.5 text-sm transition-colors",
                    active === id ? "text-foreground" : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {active === id && (
                    <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-full bg-muted" transition={{ type: "spring", stiffness: 380, damping: 30 }} />
                  )}
                  <span className="relative">{label}</span>
                </button>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-1">
            <Tooltip>
              <TooltipTrigger
                render={
                  <Button variant="ghost" size="sm" onClick={() => openOverlay("tldr")} className="hidden gap-1 rounded-full font-mono text-xs lg:inline-flex" />
                }
              >
                <Sparkles className="size-3.5 text-glow" /> TL;DR
              </TooltipTrigger>
              <TooltipContent>Danish in 30 seconds</TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger
                render={
                  <Button variant="ghost" size="icon" aria-label="Open terminal" onClick={() => openOverlay("terminal")} className="hidden sm:inline-flex" />
                }
              >
                <TerminalSquare />
              </TooltipTrigger>
              <TooltipContent>Interactive terminal <kbd className="ml-1 font-mono">`</kbd></TooltipContent>
            </Tooltip>
            <Button variant="outline" size="sm" onClick={() => setCmdOpen(true)} className="hidden gap-1.5 rounded-full text-muted-foreground sm:inline-flex">
              <CommandIcon className="size-3.5" /> K
            </Button>
            <ThemeToggle />
            <Button size="sm" className="hidden rounded-full bg-signal text-signal-foreground hover:bg-signal/90 sm:inline-flex" onClick={() => go("contact")}>
              Hire me
            </Button>
            <Button variant="ghost" size="icon" className="md:hidden" aria-label="Menu" onClick={() => setMobileOpen((o) => !o)}>
              {mobileOpen ? <X /> : <Menu />}
            </Button>
          </div>
        </nav>
      </motion.header>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="fixed inset-x-4 top-20 z-50 rounded-2xl border bg-background/95 p-2 shadow-xl backdrop-blur-xl md:hidden"
          >
            {navItems.map(({ id, label }, i) => (
              <motion.button
                key={id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.04 }}
                onClick={() => go(id)}
                className={cn("block w-full rounded-xl px-4 py-3 text-left text-sm", active === id ? "bg-muted" : "hover:bg-muted/60")}
              >
                {label}
              </motion.button>
            ))}
            <button onClick={() => { setMobileOpen(false); setCmdOpen(true); }} className="block w-full rounded-xl px-4 py-3 text-left text-sm text-muted-foreground hover:bg-muted/60">
              Command menu…
            </button>
            <button onClick={() => { setMobileOpen(false); openOverlay("tldr"); }} className="block w-full rounded-xl px-4 py-3 text-left text-sm text-muted-foreground hover:bg-muted/60">
              ✨ Danish in 30 seconds
            </button>
            <button onClick={() => { setMobileOpen(false); openOverlay("terminal"); }} className="block w-full rounded-xl px-4 py-3 text-left text-sm text-muted-foreground hover:bg-muted/60">
              &gt;_ Interactive terminal
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <CommandMenu open={cmdOpen} onOpenChange={setCmdOpen} />
    </>
  );
}

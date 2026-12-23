"use client";

import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";
import { useTheme } from "next-themes";
import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";
import { clientWork, experience, highlights, profile, projects, skillGroups } from "@/lib/data";
import { openOverlay, useOverlay } from "./client-hooks";
import { confetti } from "./confetti";
import { scrollToId } from "./motion-bits";

type Line = { id: number; kind: "in" | "out"; body: ReactNode };
const ALL_PROJECTS = [...projects, ...clientWork];

const A = ({ href, children }: { href: string; children: ReactNode }) => (
  <a href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" className="text-signal underline decoration-signal/40 underline-offset-2 hover:decoration-signal">
    {children}
  </a>
);
const K = ({ children }: { children: ReactNode }) => <span className="text-glow">{children}</span>;
const Dim = ({ children }: { children: ReactNode }) => <span className="text-muted-foreground">{children}</span>;

const HELP: [string, string][] = [
  ["about", "who I am"],
  ["skills", "my tech stack"],
  ["experience", "where I've worked"],
  ["projects", "things I've shipped"],
  ["open <name>", "open a project, e.g. open nearly"],
  ["highlights", "the 30-second pitch"],
  ["contact", "ways to reach me"],
  ["email", "copy my email address"],
  ["neofetch", "system info, developer edition"],
  ["theme <dark|light>", "switch the colour theme"],
  ["goto <section>", "scroll the page to a section"],
  ["time", "my local time in Patna"],
  ["clear", "clear the screen"],
  ["exit", "close the terminal"],
];
const COMMANDS = [...HELP.map(([c]) => c.split(" ")[0]), "whoami", "ls", "cat", "echo", "history", "date", "sudo", "github", "linkedin", "hire"];

function Neofetch() {
  const rows: [string, string][] = [
    ["OS", "Full Stack Developer v2026"],
    ["Host", profile.location],
    ["Uptime", "MCA · Parul University"],
    ["Shell", "TypeScript"],
    ["Frontend", "Next.js, React, Tailwind CSS"],
    ["Backend", "Node.js, Express, Socket.IO"],
    ["Database", "PostgreSQL, MongoDB, Drizzle"],
    ["Status", profile.availability],
  ];
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
      <pre className="text-gradient text-[10px] leading-[1.15] font-bold sm:text-xs">{`  ____  ____
 |  _ \\/ ___|
 | | | \\___ \\
 | |_| |___) |
 |____/|____/ `}</pre>
      <div>
        <p>
          <K>danish</K>@<K>shamshee.in</K>
        </p>
        <p className="text-muted-foreground">-------------------</p>
        {rows.map(([k, v]) => (
          <p key={k}>
            <span className="text-signal">{k}</span>: {v}
          </p>
        ))}
        <p className="mt-1 flex gap-1">
          {["bg-red-400", "bg-amber-400", "bg-emerald-400", "bg-sky-400", "bg-signal", "bg-glow"].map((c) => (
            <span key={c} className={`inline-block size-3 rounded-sm ${c}`} />
          ))}
        </p>
      </div>
    </div>
  );
}

function useRunner(close: () => void) {
  const { setTheme } = useTheme();
  return function runCommand(raw: string, history: string[]): ReactNode | "clear" {
    const [cmd = "", ...args] = raw.trim().split(/\s+/);
    const arg = args.join(" ").toLowerCase();
    switch (cmd.toLowerCase()) {
      case "":
        return null;
      case "help":
        return (
          <div className="grid grid-cols-[auto_1fr] gap-x-6">
            {HELP.map(([c, d]) => (
              <Fragment key={c}>
                <K>{c}</K>
                <Dim>{d}</Dim>
              </Fragment>
            ))}
            <span className="col-span-2 mt-2 text-muted-foreground">Tip: ↑/↓ for history, Tab to autocomplete. Psst… try <K>sudo hire-danish</K></span>
          </div>
        );
      case "about":
      case "whoami":
        return (
          <p>
            {profile.name} — {profile.role} from {profile.location}. {profile.bio} {profile.tagline}
          </p>
        );
      case "skills":
        return skillGroups.map((g) => (
          <p key={g.title}>
            <span className="text-signal">{g.title.padEnd(18, " ")}</span>
            {g.items.join(" · ")}
          </p>
        ));
      case "experience":
        return (
          <div>
            <p>
              <K>{experience.role}</K> @ {experience.company} <Dim>({experience.period})</Dim>
            </p>
            {clientWork.map((p) => (
              <p key={p.slug}>
                <Dim>  └─</Dim> {p.name} — <Dim>{p.subtitle}</Dim>
              </p>
            ))}
          </div>
        );
      case "projects":
      case "ls":
        if (cmd === "ls" && !arg) return <p className="space-x-4"><K>about.txt</K><K>projects/</K><K>skills/</K><K>contact.md</K></p>;
        return (
          <div>
            {ALL_PROJECTS.map((p) => (
              <p key={p.slug}>
                <span className="text-signal">{p.slug.padEnd(14, " ")}</span>
                {p.name} <Dim>— {p.subtitle}</Dim>
              </p>
            ))}
            <Dim>Type “open &lt;name&gt;” to visit one.</Dim>
          </div>
        );
      case "open": {
        const p = ALL_PROJECTS.find((x) => x.slug.includes(arg) || x.name.toLowerCase().includes(arg));
        if (!arg || !p) return <p>Usage: open &lt;{ALL_PROJECTS.map((x) => x.slug).join(" | ")}&gt;</p>;
        if (p.live) window.open(p.live, "_blank", "noopener");
        else {
          close();
          setTimeout(() => scrollToId(`project-${p.slug}`), 250);
        }
        return <p>Opening {p.name}{p.live ? <> → <A href={p.live}>{p.liveLabel}</A></> : " on this page"}…</p>;
      }
      case "cat":
        if (arg === "about.txt") return <p>{profile.bio} {profile.tagline}</p>;
        if (arg === "contact.md") return <p>{profile.email} · {profile.phone}</p>;
        return <p>cat: {arg || "missing file"}: try about.txt or contact.md</p>;
      case "highlights":
        return highlights.map((h) => (
          <p key={h.metric}>
            <K>▸ {h.metric}</K> {h.text}
          </p>
        ));
      case "contact":
        return (
          <div>
            <p>Email    <A href={`mailto:${profile.email}`}>{profile.email}</A></p>
            <p>Phone    <A href={profile.phoneHref}>{profile.phone}</A></p>
            <p>GitHub   <A href={profile.github}>@{profile.githubUser}</A></p>
            <p>LinkedIn <A href={profile.linkedin}>{profile.linkedinUser}</A></p>
          </div>
        );
      case "email":
        navigator.clipboard?.writeText(profile.email);
        return <p>✔ Copied <K>{profile.email}</K> to your clipboard.</p>;
      case "github":
        window.open(profile.github, "_blank", "noopener");
        return <p>Opening GitHub…</p>;
      case "linkedin":
        window.open(profile.linkedin, "_blank", "noopener");
        return <p>Opening LinkedIn…</p>;
      case "neofetch":
        return <Neofetch />;
      case "theme":
        if (arg !== "dark" && arg !== "light") return <p>Usage: theme dark | theme light</p>;
        setTheme(arg);
        return <p>Theme set to {arg}.</p>;
      case "goto": {
        const ids = ["home", "skills", "experience", "projects", "activity", "contact"];
        if (!ids.includes(arg)) return <p>Usage: goto {ids.join(" | ")}</p>;
        close();
        setTimeout(() => scrollToId(arg), 250);
        return null;
      }
      case "time":
      case "date":
        return (
          <p>
            It&apos;s {new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" })} in Patna (IST).
          </p>
        );
      case "echo":
        return <p>{args.join(" ")}</p>;
      case "history":
        return history.map((h, i) => <p key={i}><Dim>{String(i + 1).padStart(3, " ")}</Dim>  {h}</p>);
      case "sudo":
      case "hire":
        if (cmd === "hire" || arg === "hire-danish" || arg === "hire danish") {
          confetti();
          setTimeout(() => {
            close();
            scrollToId("contact");
          }, 1400);
          return <p>🎉 Permission granted. Excellent decision! Taking you to the contact form…</p>;
        }
        return <p>Nice try 😄 — the only sudo command here is <K>sudo hire-danish</K></p>;
      case "exit":
        close();
        return null;
      case "clear":
        return "clear";
      default: {
        const guess = COMMANDS.find((c) => c.startsWith(cmd.slice(0, 2).toLowerCase()));
        return (
          <p>
            command not found: {cmd}.{guess ? <> Did you mean <K>{guess}</K>?</> : null} Type <K>help</K>.
          </p>
        );
      }
    }
  };
}

const WELCOME = (
  <div>
    <p>
      Welcome to <K>danish@shamshee.in</K> — an interactive résumé.
    </p>
    <Dim>Type “help” to see what you can do, or “neofetch” for a quick look.</Dim>
  </div>
);

export function Terminal() {
  const open = useOverlay() === "terminal";
  const close = () => openOverlay(null);
  const run = useRunner(close);
  const [lines, setLines] = useState<Line[]>([{ id: 0, kind: "out", body: WELCOME }]);
  const [value, setValue] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [cursor, setCursor] = useState(-1);
  const idRef = useRef(1);
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // open with the backtick key (outside text fields)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest("input, textarea, [contenteditable=true]")) return;
      if (e.key === "`") {
        e.preventDefault();
        openOverlay(open ? null : "terminal");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 50);
  }, [open]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [lines]);

  const submit = () => {
    const raw = value;
    const nextHistory = raw.trim() ? [...history, raw.trim()] : history;
    const out = run(raw, nextHistory);
    setValue("");
    setCursor(-1);
    setHistory(nextHistory);
    if (out === "clear") return setLines([]);
    const add: Line[] = [{ id: idRef.current++, kind: "in", body: raw }];
    if (out) add.push({ id: idRef.current++, kind: "out", body: out });
    setLines((l) => [...l, ...add]);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") submit();
    else if (e.key === "Escape") close();
    else if (e.key === "ArrowUp" && history.length) {
      e.preventDefault();
      const c = cursor === -1 ? history.length - 1 : Math.max(0, cursor - 1);
      setCursor(c);
      setValue(history[c]);
    } else if (e.key === "ArrowDown" && cursor !== -1) {
      e.preventDefault();
      const c = cursor + 1;
      if (c >= history.length) {
        setCursor(-1);
        setValue("");
      } else {
        setCursor(c);
        setValue(history[c]);
      }
    } else if (e.key === "Tab") {
      e.preventDefault();
      const matches = COMMANDS.filter((c) => c.startsWith(value.toLowerCase()));
      if (matches.length === 1) setValue(matches[0] + " ");
      else if (matches.length > 1 && value)
        setLines((l) => [...l, { id: idRef.current++, kind: "out", body: <Dim>{matches.join("   ")}</Dim> }]);
    } else if (e.key === "l" && e.ctrlKey) {
      e.preventDefault();
      setLines([]);
    }
  };

  const prompt = (
    <span className="shrink-0">
      <span className="text-emerald-400">danish@portfolio</span>
      <Dim>:</Dim>
      <span className="text-signal">~</span>
      <Dim>$</Dim>{" "}
    </span>
  );

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-background/60 p-4 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={close}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Interactive terminal"
            initial={{ opacity: 0, y: 30, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 300, damping: 28 }}
            onClick={(e) => {
              e.stopPropagation();
              if (!window.getSelection()?.toString()) inputRef.current?.focus();
            }}
            className="flex h-[min(560px,80svh)] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border bg-card/95 font-mono text-[13px] shadow-2xl shadow-signal/10 backdrop-blur-xl"
          >
            <div className="flex items-center gap-2 border-b px-4 py-2.5">
              <button aria-label="Close terminal" onClick={close} className="size-3 rounded-full bg-red-400 hover:brightness-110" />
              <span className="size-3 rounded-full bg-amber-400" />
              <span className="size-3 rounded-full bg-emerald-400" />
              <span className="mx-auto text-xs text-muted-foreground">danish@portfolio: ~ — zsh</span>
              <button aria-label="Close terminal" onClick={close} className="rounded p-0.5 text-muted-foreground hover:text-foreground">
                <X className="size-4" />
              </button>
            </div>
            <div ref={scrollRef} className="flex-1 space-y-2 overflow-y-auto p-4 leading-relaxed" data-lenis-prevent>
              {lines.map((l) => (
                <motion.div key={l.id} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.15 }} className="whitespace-pre-wrap break-words">
                  {l.kind === "in" ? (
                    <p className="flex">
                      {prompt}
                      <span>{l.body}</span>
                    </p>
                  ) : (
                    l.body
                  )}
                </motion.div>
              ))}
              <div className="flex items-center">
                {prompt}
                <input
                  ref={inputRef}
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  onKeyDown={onKeyDown}
                  aria-label="Terminal command"
                  autoComplete="off"
                  autoCapitalize="off"
                  spellCheck={false}
                  className="min-w-0 flex-1 bg-transparent caret-signal outline-none"
                />
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

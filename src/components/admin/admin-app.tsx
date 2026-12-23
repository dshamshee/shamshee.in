"use client";

import { AnimatePresence, motion } from "motion/react";
import { ExternalLink, Inbox as InboxIcon, LayoutDashboard, LogOut, Megaphone, Radio, RefreshCw } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/site/navbar";
import { IGNORE_KEY } from "@/components/site/visitor-beacon";
import { Engage, type Broadcast } from "./engage";
import { Inbox, type Message } from "./inbox";
import { LiveVisitors, type LiveSession } from "./live";
import { Login } from "./login";
import { Overview, type Stats } from "./overview";
import { api, countryName, flag, usePoll } from "./use-api";

type View = "overview" | "live" | "engage" | "inbox";
const RANGES = [
  { v: "1", label: "24h" },
  { v: "7", label: "7d" },
  { v: "30", label: "30d" },
  { v: "90", label: "90d" },
];

export function AdminApp() {
  const [authed, setAuthed] = useState<boolean | null>(null);
  useEffect(() => {
    api<{ authed: boolean }>("/api/admin/session")
      .then((d) => setAuthed(d.authed))
      .catch(() => setAuthed(false));
  }, []);

  if (authed === null) {
    return (
      <div className="flex min-h-svh items-center justify-center">
        <RefreshCw className="size-5 animate-spin text-muted-foreground" />
      </div>
    );
  }
  if (!authed)
    return (
      <Login
        onSuccess={() => {
          localStorage.setItem(IGNORE_KEY, "1"); // don't count the owner's own visits by default
          setAuthed(true);
        }}
      />
    );
  return <Dashboard onLogout={() => setAuthed(false)} />;
}

function Dashboard({ onLogout }: { onLogout: () => void }) {
  const [view, setView] = useState<View>("overview");
  const [range, setRange] = useState("7");
  const [ignoreSelf, setIgnoreSelf] = useState(() => Boolean(localStorage.getItem(IGNORE_KEY)));
  const unauth = useCallback(() => onLogout(), [onLogout]);

  const stats = usePoll<Stats>(`/api/admin/stats?days=${range}`, 30_000, unauth);
  const live = usePoll<{ live: LiveSession[] }>("/api/admin/live", 5_000, unauth);
  const broadcasts = usePoll<{ broadcasts: Broadcast[] }>("/api/admin/broadcasts", 30_000, unauth);
  const messages = usePoll<{ messages: Message[] }>("/api/admin/messages", 20_000, unauth);

  // Notify about new arrivals & messages
  const seenLive = useRef<Set<string> | null>(null);
  useEffect(() => {
    const list = live.data?.live;
    if (!list) return;
    if (seenLive.current) {
      for (const s of list) {
        if (!seenLive.current.has(s.id)) {
          toast(`${flag(s.country)} New visitor`, {
            description: `${s.city ?? countryName(s.country)} · ${s.device}, ${s.browser}${s.referrer ? ` · from ${s.referrer}` : ""}`,
            action: { label: "View", onClick: () => setView("live") },
          });
        }
      }
    }
    seenLive.current = new Set(list.map((s) => s.id));
  }, [live.data]);

  const seenMsgs = useRef<number | null>(null);
  const unread = messages.data?.messages.filter((m) => !m.read).length ?? 0;
  useEffect(() => {
    if (!messages.data) return;
    if (seenMsgs.current !== null && unread > seenMsgs.current) {
      toast.success("New message in your inbox", { action: { label: "Open", onClick: () => setView("inbox") } });
    }
    seenMsgs.current = unread;
    const liveN = live.data?.live.length ?? 0;
    document.title = `${unread ? `(${unread}) ` : ""}${liveN ? `● ${liveN} live · ` : ""}Admin`;
  }, [unread, live.data, messages.data]);

  const reloadAll = () => {
    stats.reload();
    live.reload();
    broadcasts.reload();
    messages.reload();
  };

  async function logout() {
    await api("/api/admin/logout", { method: "POST" }).catch(() => {});
    onLogout();
  }

  const nav = [
    { id: "overview" as const, label: "Overview", icon: LayoutDashboard },
    { id: "live" as const, label: "Live visitors", icon: Radio, badge: live.data?.live.length || null },
    { id: "engage" as const, label: "Engage", icon: Megaphone },
    { id: "inbox" as const, label: "Inbox", icon: InboxIcon, badge: unread || null },
  ];

  return (
    <div className="flex min-h-svh flex-col md:flex-row">
      <aside className="flex shrink-0 flex-col border-b bg-card/40 md:sticky md:top-0 md:h-svh md:w-60 md:border-r md:border-b-0">
        <div className="flex items-center gap-2 p-4">
          <Image src="/logo-mark.png" alt="" width={28} height={28} className="size-7 object-contain" />
          <div>
            <p className="text-sm font-semibold leading-tight">Danish Shamshee</p>
            <p className="text-[11px] text-muted-foreground">Admin console</p>
          </div>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-2 pb-2 md:flex-col md:pb-0">
          {nav.map((n) => (
            <button
              key={n.id}
              onClick={() => setView(n.id)}
              className={cn(
                "relative flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors",
                view === n.id ? "text-foreground" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {view === n.id && <motion.span layoutId="admin-nav" className="absolute inset-0 rounded-lg bg-muted" transition={{ type: "spring", stiffness: 400, damping: 32 }} />}
              <n.icon className="relative size-4" />
              <span className="relative">{n.label}</span>
              {n.badge && <Badge className="relative ml-auto h-5 bg-signal/20 px-1.5 text-signal tabular-nums">{n.badge}</Badge>}
            </button>
          ))}
        </nav>
        <div className="mt-auto hidden space-y-3 border-t p-4 md:block">
          <div className="flex items-center justify-between gap-2">
            <Label htmlFor="ignore" className="text-xs text-muted-foreground">Exclude my visits</Label>
            <Switch
              id="ignore"
              checked={ignoreSelf}
              onCheckedChange={(v) => {
                setIgnoreSelf(v);
                if (v) localStorage.setItem(IGNORE_KEY, "1");
                else localStorage.removeItem(IGNORE_KEY);
              }}
            />
          </div>
          <p className="text-[11px] text-muted-foreground">
            Storage: <span className="font-mono">{stats.data?.storage ?? "…"}</span>
          </p>
        </div>
      </aside>

      <main className="min-w-0 flex-1">
        <header className="sticky top-0 z-20 flex flex-wrap items-center gap-3 border-b bg-background/80 px-4 py-3 backdrop-blur-xl md:px-6">
          <h1 className="text-lg font-semibold">{nav.find((n) => n.id === view)?.label}</h1>
          {view === "overview" && (
            <Tabs value={range} onValueChange={(v) => setRange(String(v))}>
              <TabsList>
                {RANGES.map((r) => (
                  <TabsTrigger key={r.v} value={r.v}>{r.label}</TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
          )}
          <div className="ml-auto flex items-center gap-1">
            <span className="mr-2 hidden items-center gap-1.5 text-xs text-muted-foreground sm:flex">
              <span className="size-1.5 animate-pulse rounded-full bg-signal" /> Auto-refreshing
            </span>
            <Button variant="ghost" size="icon" onClick={reloadAll} aria-label="Refresh"><RefreshCw /></Button>
            <Button variant="ghost" size="icon" render={<Link href="/" target="_blank" aria-label="Open site" />}><ExternalLink /></Button>
            <ThemeToggle />
            <Button variant="outline" size="sm" onClick={logout}><LogOut /> Logout</Button>
          </div>
        </header>

        <div className="p-4 md:p-6">
          <AnimatePresence mode="wait">
            <motion.div key={view} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.2 }}>
              {view === "overview" && <Overview stats={stats.data} />}
              {view === "live" && <LiveVisitors live={live.data?.live ?? null} onSent={broadcasts.reload} />}
              {view === "engage" && <Engage broadcasts={broadcasts.data?.broadcasts ?? null} reload={broadcasts.reload} />}
              {view === "inbox" && <Inbox messages={messages.data?.messages ?? null} reload={messages.reload} />}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}

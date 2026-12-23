"use client";

import { AnimatePresence, motion } from "motion/react";
import { BellRing, Laptop, Monitor, Radio, Smartphone, Tablet } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ago, api, countryName, flag } from "./use-api";
import { MessageFields, type Draft, emptyDraft } from "./engage";

export type LiveSession = {
  id: string;
  firstSeen: string;
  lastSeen: string;
  views: number;
  currentPath: string;
  currentSection: string | null;
  referrer: string | null;
  country: string | null;
  city: string | null;
  device: string;
  browser: string;
  os: string;
};

const DeviceIcon = ({ d }: { d: string }) =>
  d === "Mobile" ? <Smartphone className="size-4" /> : d === "Tablet" ? <Tablet className="size-4" /> : d === "Desktop" ? <Monitor className="size-4" /> : <Laptop className="size-4" />;

export const NUDGE_PRESETS: Draft[] = [
  { title: "Hey there! 👋", message: "Thanks for stopping by my portfolio. Got a question or a project in mind? I'd love to hear from you.", ctaLabel: "Say hello", ctaUrl: "#contact" },
  { title: "Hiring? I'm available 🚀", message: "I'm open to full-time, freelance and internship roles. Let's set up a quick chat.", ctaLabel: "Email me", ctaUrl: "mailto:danishshamshee@gmail.com" },
  { title: "Like what you see?", message: "Check out NearLy — my real-time hyperlocal marketplace, live in production.", ctaLabel: "View projects", ctaUrl: "#projects" },
  { title: "Let's connect 🤝", message: "I share what I'm building on LinkedIn. Would love to connect!", ctaLabel: "Open LinkedIn", ctaUrl: "https://www.linkedin.com/in/danish-shamshee" },
];

export function NudgeDialog({ target, onOpenChange, onSent }: { target: LiveSession | "all" | null; onOpenChange: (o: boolean) => void; onSent?: () => void }) {
  const [draft, setDraft] = useState<Draft>(NUDGE_PRESETS[0]);
  const [sending, setSending] = useState(false);
  const everyone = target === "all";

  async function send() {
    if (!target) return;
    setSending(true);
    try {
      await api("/api/admin/broadcasts", { method: "POST", json: { ...draft, target: everyone ? "all" : target.id } });
      toast.success(everyone ? "Broadcast is live — every visitor will see it" : "Nudge sent — it will pop up within ~15s");
      onOpenChange(false);
      setDraft(emptyDraft);
      onSent?.();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setSending(false);
    }
  }

  return (
    <Dialog open={target !== null} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <BellRing className="size-4 text-signal" /> {everyone ? "Message everyone on the site" : "Nudge this visitor"}
          </DialogTitle>
          <DialogDescription>
            {everyone
              ? "A popup card appears for every visitor (current and future) until you switch it off."
              : target && `${flag(target.country)} ${target.city ?? countryName(target.country)} · ${target.device}, ${target.browser} — a popup appears on their screen.`}
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-wrap gap-1.5">
          {NUDGE_PRESETS.map((p) => (
            <Button key={p.title} size="xs" variant={draft.title === p.title ? "default" : "outline"} onClick={() => setDraft(p)}>
              {p.title}
            </Button>
          ))}
        </div>
        <MessageFields draft={draft} onChange={setDraft} />
        <DialogFooter>
          <Button onClick={send} disabled={sending || !draft.title || !draft.message} className="bg-signal text-signal-foreground hover:bg-signal/90">
            <BellRing /> {sending ? "Sending…" : everyone ? "Broadcast" : "Send nudge"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function LiveVisitors({ live, onSent }: { live: LiveSession[] | null; onSent: () => void }) {
  const [target, setTarget] = useState<LiveSession | "all" | null>(null);

  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between gap-4">
        <div>
          <CardTitle className="flex items-center gap-2">
            <Radio className="size-4 text-signal" /> Live visitors
            <Badge className="bg-signal/15 text-signal tabular-nums">{live?.length ?? 0}</Badge>
          </CardTitle>
          <CardDescription>People on your portfolio right now. Updates every 5 seconds — nudge anyone to start a conversation.</CardDescription>
        </div>
        <Button variant="outline" size="sm" onClick={() => setTarget("all")}>
          <BellRing /> Message everyone
        </Button>
      </CardHeader>
      <CardContent>
        {live && live.length === 0 && (
          <div className="flex flex-col items-center py-14 text-center">
            <div className="relative mb-4 flex size-14 items-center justify-center rounded-full border">
              <span className="absolute inset-0 animate-ping rounded-full border border-signal/40" />
              <Radio className="size-5 text-muted-foreground" />
            </div>
            <p className="font-medium">No one is here right now</p>
            <p className="text-sm text-muted-foreground">Visitors will appear here the moment they land on your site.</p>
          </div>
        )}
        <div className="space-y-2">
          <AnimatePresence initial={false}>
            {live?.map((s) => (
              <motion.div
                key={s.id}
                layout
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="flex flex-wrap items-center gap-4 rounded-xl border p-3"
              >
                <div className="relative flex size-10 items-center justify-center rounded-full bg-muted text-xl">
                  {flag(s.country)}
                  <span className="absolute -right-0.5 -bottom-0.5 size-3 rounded-full border-2 border-card bg-signal" />
                </div>
                <div className="min-w-40 flex-1">
                  <p className="font-medium">{s.city ? `${s.city}, ` : ""}{countryName(s.country)}</p>
                  <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <DeviceIcon d={s.device} /> {s.device} · {s.browser} · {s.os}
                  </p>
                </div>
                <div className="text-sm">
                  <p className="text-xs text-muted-foreground">Viewing</p>
                  <p className="font-medium capitalize">{s.currentSection ?? "home"}</p>
                </div>
                <div className="text-sm">
                  <p className="text-xs text-muted-foreground">Arrived</p>
                  <p className="font-medium">{ago(s.firstSeen)}</p>
                </div>
                <div className="text-sm">
                  <p className="text-xs text-muted-foreground">Source</p>
                  <p className="font-medium">{s.referrer ?? "Direct"}</p>
                </div>
                <div className="text-sm">
                  <p className="text-xs text-muted-foreground">Visits</p>
                  <p className="font-medium tabular-nums">{s.views}</p>
                </div>
                <Button size="sm" onClick={() => setTarget(s)} className="bg-signal text-signal-foreground hover:bg-signal/90">
                  <BellRing /> Nudge
                </Button>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </CardContent>
      <NudgeDialog target={target} onOpenChange={(o) => !o && setTarget(null)} onSent={onSent} />
    </Card>
  );
}

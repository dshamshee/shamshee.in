"use client";

import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Megaphone, Trash2, User, Users } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { ago, api } from "./use-api";

export type Draft = { title: string; message: string; ctaLabel: string; ctaUrl: string };
export const emptyDraft: Draft = { title: "", message: "", ctaLabel: "", ctaUrl: "" };
export type Broadcast = { id: string; title: string; message: string; ctaLabel: string | null; ctaUrl: string | null; target: string; active: boolean; createdAt: string };

const LINKS = [
  { label: "Contact form", url: "#contact" },
  { label: "Projects", url: "#projects" },
  { label: "Email", url: "mailto:danishshamshee@gmail.com" },
  { label: "LinkedIn", url: "https://www.linkedin.com/in/danish-shamshee" },
];

export function MessageFields({ draft, onChange }: { draft: Draft; onChange: (d: Draft) => void }) {
  const set = (k: keyof Draft) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onChange({ ...draft, [k]: e.target.value });
  return (
    <div className="space-y-3">
      <div className="space-y-1.5">
        <Label htmlFor="b-title">Headline</Label>
        <Input id="b-title" value={draft.title} onChange={set("title")} maxLength={80} placeholder="Hey there! 👋" />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="b-msg">Message</Label>
        <Textarea id="b-msg" value={draft.message} onChange={set("message")} maxLength={400} rows={3} placeholder="Thanks for visiting…" />
      </div>
      <div className="grid grid-cols-[1fr_1.4fr] gap-2">
        <div className="space-y-1.5">
          <Label htmlFor="b-cta">Button label</Label>
          <Input id="b-cta" value={draft.ctaLabel} onChange={set("ctaLabel")} maxLength={30} placeholder="Let's talk" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="b-url">Button link</Label>
          <Input id="b-url" value={draft.ctaUrl} onChange={set("ctaUrl")} maxLength={300} placeholder="#contact or https://…" />
        </div>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {LINKS.map((l) => (
          <Badge key={l.url} variant="outline" render={<button type="button" onClick={() => onChange({ ...draft, ctaUrl: l.url })} />} className="cursor-pointer">
            {l.label}
          </Badge>
        ))}
      </div>
    </div>
  );
}

function Preview({ d }: { d: Draft }) {
  return (
    <div className="relative flex min-h-72 items-end overflow-hidden rounded-xl border bg-grid bg-muted/30 p-4">
      <span className="absolute top-3 left-3 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">Visitor&apos;s screen</span>
      <AnimatePresence mode="wait">
        <motion.div
          key={d.title + d.ctaLabel}
          initial={{ opacity: 0, y: 16, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          className="w-full max-w-[340px] rounded-2xl border border-signal/30 bg-popover p-4 shadow-xl"
        >
          <div className="flex items-center gap-2.5">
            <Image src="/logo-mark.png" alt="" width={32} height={32} className="size-8 rounded-full border bg-background object-contain p-1" />
            <div>
              <p className="text-xs font-semibold">Danish Shamshee</p>
              <p className="text-[11px] text-muted-foreground">is online now</p>
            </div>
          </div>
          <p className="mt-3 text-sm font-semibold">{d.title || "Your headline"}</p>
          <p className="mt-0.5 text-xs text-muted-foreground">{d.message || "Your message to visitors appears here."}</p>
          <div className="mt-3 flex gap-2">
            {d.ctaUrl && (
              <span className="flex h-7 flex-1 items-center justify-center gap-1 rounded-lg bg-signal text-xs font-medium text-signal-foreground">
                {d.ctaLabel || "Open"} <ArrowUpRight className="size-3" />
              </span>
            )}
            <span className="flex h-7 flex-1 items-center justify-center rounded-lg border text-xs">Reply</span>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

export function Engage({ broadcasts, reload }: { broadcasts: Broadcast[] | null; reload: () => void }) {
  const [draft, setDraft] = useState<Draft>({ title: "Open to new opportunities 🚀", message: "I'm currently available for full-time and freelance work. Let's build something great together!", ctaLabel: "Get in touch", ctaUrl: "#contact" });
  const [sending, setSending] = useState(false);

  async function publish() {
    setSending(true);
    try {
      await api("/api/admin/broadcasts", { method: "POST", json: { ...draft, target: "all" } });
      toast.success("Announcement published to all visitors");
      reload();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setSending(false);
    }
  }
  async function toggle(b: Broadcast, active: boolean) {
    await api(`/api/admin/broadcasts/${b.id}`, { method: "PATCH", json: { active } }).catch((e) => toast.error(e.message));
    reload();
  }
  async function remove(b: Broadcast) {
    await api(`/api/admin/broadcasts/${b.id}`, { method: "DELETE" }).catch((e) => toast.error(e.message));
    reload();
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[1.1fr_1fr]">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Megaphone className="size-4 text-signal" /> Site-wide announcement</CardTitle>
          <CardDescription>Shows a friendly popup to every visitor (once per visitor). Publishing a new one replaces the current one.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-5 md:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
          <div className="space-y-4">
            <MessageFields draft={draft} onChange={setDraft} />
            <Button onClick={publish} disabled={sending || !draft.title || !draft.message} className="w-full bg-signal text-signal-foreground hover:bg-signal/90">
              <Megaphone /> {sending ? "Publishing…" : "Publish to all visitors"}
            </Button>
          </div>
          <Preview d={draft} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>History</CardTitle>
          <CardDescription>Announcements and personal nudges you&apos;ve sent.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          {broadcasts?.length === 0 && <p className="py-10 text-center text-sm text-muted-foreground">Nothing sent yet.</p>}
          <AnimatePresence initial={false}>
            {broadcasts?.map((b) => (
              <motion.div key={b.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, height: 0 }} className="rounded-xl border p-3">
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted">
                    {b.target === "all" ? <Users className="size-4" /> : <User className="size-4" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{b.title}</p>
                    <p className="line-clamp-2 text-xs text-muted-foreground">{b.message}</p>
                    <p className="mt-1 text-[11px] text-muted-foreground">
                      {b.target === "all" ? "Everyone" : "One visitor"} · {ago(b.createdAt)}
                    </p>
                  </div>
                  <Switch checked={b.active} onCheckedChange={(v) => toggle(b, v)} aria-label="Active" />
                  <Button variant="ghost" size="icon-sm" onClick={() => remove(b)} aria-label="Delete">
                    <Trash2 />
                  </Button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </CardContent>
      </Card>
    </div>
  );
}

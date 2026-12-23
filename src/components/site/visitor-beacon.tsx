"use client";

import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Send, Sparkles, X } from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { navItems, profile } from "@/lib/data";
import { setLiveCount } from "./client-hooks";
import { scrollToId } from "./motion-bits";

type Broadcast = { id: string; title: string; message: string; ctaLabel: string | null; ctaUrl: string | null; personal: boolean };

const SID_KEY = "v_sid";
export const IGNORE_KEY = "v_ignore";
const BEAT_MS = 15_000;

export function getSessionId() {
  let id = localStorage.getItem(SID_KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(SID_KEY, id);
  }
  return id;
}

function currentSection() {
  const mid = window.innerHeight / 2;
  for (const { id } of navItems) {
    const r = document.getElementById(id)?.getBoundingClientRect();
    if (r && r.top <= mid && r.bottom >= mid) return id;
  }
  return null;
}

/**
 * Privacy-friendly analytics: an anonymous random id in localStorage,
 * no cookies, no IP stored. Also receives admin messages ("nudges").
 */
export function VisitorBeacon() {
  const [broadcast, setBroadcast] = useState<Broadcast | null>(null);
  const viewId = useRef<string | null>(null);
  const lastBeat = useRef(0);

  const beat = useCallback(async (keepalive = false) => {
    if (localStorage.getItem(IGNORE_KEY)) return;
    const now = Date.now();
    const elapsedMs = document.visibilityState === "visible" || keepalive ? Math.min(now - lastBeat.current, 120_000) : 0;
    lastBeat.current = now;
    try {
      const res = await fetch("/api/heartbeat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        keepalive,
        body: JSON.stringify({ sessionId: getSessionId(), viewId: viewId.current, elapsedMs, section: currentSection() }),
      });
      if (keepalive) return;
      const data = await res.json();
      if (typeof data.liveCount === "number") setLiveCount(data.liveCount);
      if (data.broadcasts?.[0]) setBroadcast((cur) => cur ?? data.broadcasts[0]);
    } catch {}
  }, []);

  useEffect(() => {
    if (localStorage.getItem(IGNORE_KEY)) return;
    const sessionId = getSessionId();
    lastBeat.current = Date.now();
    fetch("/api/track", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ sessionId, path: location.pathname + location.hash, referrer: document.referrer || null }),
    })
      .then((r) => r.json())
      .then((d) => {
        viewId.current = d.viewId ?? null;
        lastBeat.current = Date.now();
        setTimeout(() => beat(), 3000); // early check so nudges appear quickly
      })
      .catch(() => {});

    const id = setInterval(() => {
      if (document.visibilityState === "visible") beat();
    }, BEAT_MS);
    const onVis = () => {
      if (document.visibilityState === "hidden") beat(true);
      else lastBeat.current = Date.now();
    };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [beat]);

  // mark seen as soon as it is displayed so it never repeats
  useEffect(() => {
    if (!broadcast) return;
    fetch("/api/broadcast/seen", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ sessionId: getSessionId(), broadcastId: broadcast.id }),
    }).catch(() => {});
  }, [broadcast]);

  return (
    <AnimatePresence>
      {broadcast && <AttentionCard key={broadcast.id} b={broadcast} onClose={() => setBroadcast(null)} />}
    </AnimatePresence>
  );
}

function AttentionCard({ b, onClose }: { b: Broadcast; onClose: () => void }) {
  const [replying, setReplying] = useState(false);
  const [sending, setSending] = useState(false);

  const onCta = () => {
    if (!b.ctaUrl) return;
    if (b.ctaUrl.startsWith("#")) scrollToId(b.ctaUrl.slice(1));
    else window.open(b.ctaUrl, b.ctaUrl.startsWith("http") ? "_blank" : "_self", "noopener");
    onClose();
  };

  async function sendReply(form: FormData) {
    setSending(true);
    const res = await fetch("/api/contact", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: String(form.get("name") || "Visitor"),
        email: String(form.get("email") || ""),
        message: `[Re: ${b.title}] ${form.get("message")}`,
        source: "nudge-reply",
        sessionId: getSessionId(),
      }),
    });
    setSending(false);
    if (res.ok) {
      toast.success(`Sent! ${profile.firstName} will get back to you.`);
      onClose();
    } else toast.error((await res.json()).error ?? "Could not send");
  }

  return (
    <motion.div
      role="dialog"
      aria-live="polite"
      aria-label={b.title}
      initial={{ opacity: 0, y: 40, scale: 0.9, filter: "blur(8px)" }}
      animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
      exit={{ opacity: 0, y: 30, scale: 0.95, filter: "blur(6px)" }}
      transition={{ type: "spring", stiffness: 260, damping: 24 }}
      className="fixed bottom-5 left-5 right-5 z-[70] sm:right-auto sm:w-[380px]"
    >
      <div className="relative overflow-hidden rounded-2xl border border-signal/30 bg-popover/95 p-5 shadow-2xl shadow-signal/10 backdrop-blur-xl">
        <div className="pointer-events-none absolute -top-20 -right-20 size-48 rounded-full bg-glow/25 blur-3xl" />
        <button onClick={onClose} aria-label="Dismiss" className="absolute top-3 right-3 rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground">
          <X className="size-4" />
        </button>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Image src="/logo-mark.png" alt="" width={40} height={40} className="size-10 rounded-full border bg-background object-contain p-1.5" />
            <span className="absolute -right-0.5 -bottom-0.5 size-3 rounded-full border-2 border-popover bg-signal" />
          </div>
          <div>
            <p className="text-sm font-semibold">{profile.name}</p>
            <p className="flex items-center gap-1 text-xs text-muted-foreground">
              {b.personal ? (
                <>
                  <Sparkles className="size-3 text-signal" /> A note just for you
                </>
              ) : (
                "is online now"
              )}
            </p>
          </div>
        </div>
        <h3 className="mt-4 text-base font-semibold">{b.title}</h3>
        <p className="mt-1 text-sm text-muted-foreground">{b.message}</p>

        <AnimatePresence initial={false} mode="wait">
          {replying ? (
            <motion.form
              key="form"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              action={sendReply}
              className="mt-4 space-y-2 overflow-hidden"
            >
              <div className="flex gap-2">
                <Input name="name" placeholder="Your name" required maxLength={100} />
                <Input name="email" type="email" placeholder="Email (optional)" maxLength={200} />
              </div>
              <Textarea name="message" placeholder="Say hi…" required minLength={2} maxLength={2000} rows={3} autoFocus />
              <Button type="submit" disabled={sending} className="w-full bg-signal text-signal-foreground hover:bg-signal/90">
                <Send /> {sending ? "Sending…" : "Send reply"}
              </Button>
            </motion.form>
          ) : (
            <motion.div key="actions" className="mt-4 flex gap-2" exit={{ opacity: 0 }}>
              {b.ctaUrl && (
                <Button onClick={onCta} className="flex-1 bg-signal text-signal-foreground hover:bg-signal/90">
                  {b.ctaLabel || "Open"} <ArrowUpRight />
                </Button>
              )}
              <Button variant="outline" onClick={() => setReplying(true)} className="flex-1">
                Reply
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

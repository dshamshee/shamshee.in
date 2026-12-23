"use client";

import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Check, Copy, Mail, MapPin, Phone, Send } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { profile } from "@/lib/data";
import { GithubIcon, LinkedinIcon } from "./brand-icons";
import { Reveal, SectionHeading, SpotlightCard } from "./motion-bits";
import { getSessionId } from "./visitor-beacon";

export function Contact() {
  const [copied, setCopied] = useState(false);
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");

  const copy = () => {
    navigator.clipboard.writeText(profile.email);
    setCopied(true);
    toast.success("Email copied");
    setTimeout(() => setCopied(false), 1800);
  };

  async function submit(form: FormData) {
    setStatus("sending");
    const res = await fetch("/api/contact", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: form.get("name"),
        email: form.get("email"),
        message: form.get("message"),
        website: form.get("website") || undefined,
        source: "contact",
        sessionId: getSessionId(),
      }),
    });
    if (res.ok) {
      setStatus("sent");
    } else {
      setStatus("idle");
      toast.error((await res.json().catch(() => ({}))).error ?? "Something went wrong");
    }
  }

  const links = [
    { icon: Mail, label: "Email", value: profile.email, href: `mailto:${profile.email}` },
    { icon: Phone, label: "Phone", value: profile.phone, href: profile.phoneHref },
    { icon: GithubIcon, label: "GitHub", value: `@${profile.githubUser}`, href: profile.github },
    { icon: LinkedinIcon, label: "LinkedIn", value: profile.linkedinUser, href: profile.linkedin },
  ];

  return (
    <section id="contact" className="relative py-28">
      <div className="mx-auto max-w-6xl px-6">
        <SectionHeading
          index="05"
          kicker="Contact"
          title="Let's build something"
          accent="great together."
          description="I'm open to internships, freelance work and full-time opportunities. Drop a message and I'll reply within 24 hours."
        />

        <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
          <Reveal className="space-y-3">
            <button
              onClick={copy}
              className="group flex w-full items-center justify-between rounded-2xl border bg-signal/10 p-5 text-left transition-colors hover:bg-signal/15"
            >
              <div>
                <p className="text-xs text-muted-foreground">Click to copy</p>
                <p className="text-lg font-semibold break-all sm:text-xl">{profile.email}</p>
              </div>
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-signal text-signal-foreground">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span key={copied ? "y" : "n"} initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}>
                    {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
                  </motion.span>
                </AnimatePresence>
              </span>
            </button>
            {links.map((l) => (
              <a
                key={l.label}
                href={l.href}
                target={l.href.startsWith("http") ? "_blank" : undefined}
                rel="noopener noreferrer"
                className="group flex items-center gap-4 rounded-2xl border bg-card/60 p-4 transition-all hover:translate-x-1 hover:border-signal/40"
              >
                <span className="flex size-10 items-center justify-center rounded-xl border bg-background text-signal">
                  <l.icon className="size-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-muted-foreground">{l.label}</p>
                  <p className="truncate font-medium">{l.value}</p>
                </div>
                <ArrowUpRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-signal" />
              </a>
            ))}
            <p className="flex items-center gap-2 px-1 pt-2 text-sm text-muted-foreground">
              <MapPin className="size-4 text-signal" /> Based in {profile.location} · Open to remote
            </p>
          </Reveal>

          <Reveal delay={0.1}>
            <SpotlightCard className="h-full p-6 sm:p-8">
              <AnimatePresence mode="wait">
                {status === "sent" ? (
                  <motion.div
                    key="sent"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="relative flex h-full min-h-80 flex-col items-center justify-center text-center"
                  >
                    <motion.div
                      initial={{ scale: 0, rotate: -90 }}
                      animate={{ scale: 1, rotate: 0 }}
                      transition={{ type: "spring", stiffness: 200, damping: 12, delay: 0.1 }}
                      className="flex size-16 items-center justify-center rounded-full bg-signal text-signal-foreground"
                    >
                      <Check className="size-8" />
                    </motion.div>
                    <h3 className="mt-6 text-2xl font-semibold">Message received!</h3>
                    <p className="mt-2 text-muted-foreground">Thanks for reaching out — I&apos;ll get back to you within 24 hours.</p>
                    <Button variant="outline" className="mt-6 rounded-full" onClick={() => setStatus("idle")}>Send another</Button>
                  </motion.div>
                ) : (
                  <motion.form key="form" exit={{ opacity: 0, y: -10 }} action={submit} className="relative space-y-5">
                    <div className="grid gap-5 sm:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="name">Name</Label>
                        <Input id="name" name="name" required maxLength={100} placeholder="Jane Doe" className="h-11" />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="email">Email</Label>
                        <Input id="email" name="email" type="email" required maxLength={200} placeholder="jane@company.com" className="h-11" />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="message">Message</Label>
                      <Textarea id="message" name="message" required minLength={2} maxLength={4000} rows={7} placeholder="Tell me about your project, role or idea…" className="min-h-40" />
                    </div>
                    <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
                    <Button type="submit" size="lg" disabled={status === "sending"} className="h-12 w-full rounded-full bg-signal text-signal-foreground hover:bg-signal/90">
                      {status === "sending" ? "Sending…" : <>Send message <Send /></>}
                    </Button>
                  </motion.form>
                )}
              </AnimatePresence>
            </SpotlightCard>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

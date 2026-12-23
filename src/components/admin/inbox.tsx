"use client";

import { AnimatePresence, motion } from "motion/react";
import { BellRing, Check, Inbox as InboxIcon, Mail, MailOpen, Reply, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { ago, api } from "./use-api";

export type Message = { id: string; name: string; email: string | null; message: string; source: string; sessionId: string | null; read: boolean; createdAt: string };

export function Inbox({ messages, reload }: { messages: Message[] | null; reload: () => void }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | "unread">("all");
  const list = (messages ?? []).filter((m) => filter === "all" || !m.read);

  async function setRead(m: Message, read: boolean) {
    await api(`/api/admin/messages/${m.id}`, { method: "PATCH", json: { read } }).catch((e) => toast.error(e.message));
    reload();
  }
  async function remove(m: Message) {
    await api(`/api/admin/messages/${m.id}`, { method: "DELETE" }).catch((e) => toast.error(e.message));
    toast.success("Message deleted");
    reload();
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between gap-4">
        <div>
          <CardTitle className="flex items-center gap-2"><InboxIcon className="size-4 text-signal" /> Inbox</CardTitle>
          <CardDescription>Messages from the contact form and replies to your nudges.</CardDescription>
        </div>
        <div className="flex rounded-lg border p-0.5">
          {(["all", "unread"] as const).map((f) => (
            <button key={f} onClick={() => setFilter(f)} className={cn("rounded-md px-3 py-1 text-xs capitalize", filter === f ? "bg-muted font-medium" : "text-muted-foreground")}>
              {f}
            </button>
          ))}
        </div>
      </CardHeader>
      <CardContent className="space-y-2">
        {list.length === 0 && (
          <div className="flex flex-col items-center py-14 text-center text-muted-foreground">
            <Mail className="mb-3 size-8" />
            <p className="text-sm">{filter === "unread" ? "You're all caught up." : "No messages yet."}</p>
          </div>
        )}
        <AnimatePresence initial={false}>
          {list.map((m) => {
            const open = openId === m.id;
            return (
              <motion.div key={m.id} layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 40 }} className={cn("rounded-xl border transition-colors", !m.read && "border-signal/40 bg-signal/5")}>
                <button
                  className="flex w-full items-start gap-3 p-4 text-left"
                  onClick={() => {
                    setOpenId(open ? null : m.id);
                    if (!m.read) setRead(m, true);
                  }}
                >
                  <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-muted text-sm font-semibold uppercase">{m.name.slice(0, 1)}</div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-medium">{m.name}</span>
                      {m.email && <span className="text-xs text-muted-foreground">{m.email}</span>}
                      {m.source === "nudge-reply" && <Badge variant="outline" className="gap-1 text-[10px]"><BellRing className="size-2.5" /> Nudge reply</Badge>}
                      {!m.read && <span className="size-2 rounded-full bg-signal" />}
                    </div>
                    <p className={cn("text-sm text-muted-foreground", !open && "line-clamp-1")}>{m.message}</p>
                  </div>
                  <span className="shrink-0 text-xs text-muted-foreground">{ago(m.createdAt)}</span>
                </button>
                <AnimatePresence>
                  {open && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                      <div className="flex flex-wrap gap-2 border-t px-4 py-3">
                        {m.email && (
                          <Button size="sm" className="bg-signal text-signal-foreground hover:bg-signal/90" render={<a href={`mailto:${m.email}?subject=${encodeURIComponent("Re: your message on shamshee.in")}`} />}>
                            <Reply /> Reply by email
                          </Button>
                        )}
                        <Button size="sm" variant="outline" onClick={() => setRead(m, !m.read)}>
                          {m.read ? <><MailOpen /> Mark unread</> : <><Check /> Mark read</>}
                        </Button>
                        <Button size="sm" variant="ghost" className="text-destructive" onClick={() => remove(m)}>
                          <Trash2 /> Delete
                        </Button>
                        <span className="ml-auto self-center text-xs text-muted-foreground">{new Date(m.createdAt).toLocaleString("en-IN")}</span>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </CardContent>
    </Card>
  );
}

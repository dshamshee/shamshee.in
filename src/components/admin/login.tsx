"use client";

import { motion } from "motion/react";
import { Lock } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api } from "./use-api";

export function Login({ onSuccess }: { onSuccess: () => void }) {
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function submit(form: FormData) {
    setPending(true);
    setError(null);
    try {
      await api("/api/admin/login", { method: "POST", json: { password: form.get("password") } });
      onSuccess();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="relative flex min-h-svh items-center justify-center overflow-hidden p-6">
      <div className="bg-grid absolute inset-0 [mask-image:radial-gradient(ellipse_50%_50%_at_50%_50%,black,transparent)]" />
      <div className="absolute top-1/3 left-1/2 size-96 -translate-x-1/2 rounded-full bg-signal/15 blur-[120px]" />
      <motion.form
        initial={{ opacity: 0, y: 20, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        action={submit}
        className="relative w-full max-w-sm rounded-3xl border bg-card/80 p-8 shadow-2xl backdrop-blur-xl"
      >
        <Image src="/logo-mark.png" alt="" width={48} height={48} className="mx-auto size-12 object-contain" />
        <h1 className="mt-5 text-center text-2xl font-semibold tracking-tight">Admin console</h1>
        <p className="mt-1 text-center text-sm text-muted-foreground">Visitors, insights & engagement</p>
        <div className="mt-8 space-y-2">
          <Label htmlFor="password">Password</Label>
          <Input id="password" name="password" type="password" required autoFocus autoComplete="current-password" className="h-11" />
        </div>
        {error && (
          <motion.p initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: [0, -6, 6, -3, 0] }} className="mt-3 text-sm text-destructive">
            {error}
          </motion.p>
        )}
        <Button type="submit" disabled={pending} className="mt-6 h-11 w-full bg-signal text-signal-foreground hover:bg-signal/90">
          <Lock /> {pending ? "Checking…" : "Unlock"}
        </Button>
      </motion.form>
    </div>
  );
}

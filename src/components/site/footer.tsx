"use client";

import { ArrowUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { profile } from "@/lib/data";
import { GithubIcon, LinkedinIcon } from "./brand-icons";
import { scrollToId } from "./motion-bits";

export function Footer() {
  return (
    <footer className="relative border-t">
      <div className="mx-auto max-w-6xl overflow-hidden px-6 pt-16">
        <p aria-hidden className="pointer-events-none select-none text-center text-[18vw] leading-none font-semibold tracking-tighter text-foreground/[0.04] lg:text-[200px]">
          SHAMSHEE
        </p>
      </div>
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 py-8 text-sm text-muted-foreground sm:flex-row">
        <p>© {profile.copyrightYear} {profile.name}. Built with Next.js &amp; shadcn/ui.</p>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" render={<a href={profile.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub" />}>
            <GithubIcon className="size-4" />
          </Button>
          <Button variant="ghost" size="icon" render={<a href={profile.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" />}>
            <LinkedinIcon className="size-4" />
          </Button>
          <Button variant="outline" size="sm" className="ml-2 rounded-full" onClick={() => scrollToId("home")}>
            Back to top <ArrowUp />
          </Button>
        </div>
      </div>
    </footer>
  );
}

"use client";

import { ArrowRight, Copy, FileCode2, Mail, Moon, Phone, Sparkles, Sun, TerminalSquare } from "lucide-react";
import { GithubIcon as Github, LinkedinIcon as Linkedin } from "./brand-icons";
import { useTheme } from "next-themes";
import { toast } from "sonner";
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command";
import { clientWork, navItems, profile, projects } from "@/lib/data";
import { openOverlay } from "./client-hooks";
import { scrollToId } from "./motion-bits";

export function CommandMenu({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const { resolvedTheme, setTheme } = useTheme();
  const run = (fn: () => void) => {
    onOpenChange(false);
    setTimeout(fn, 50);
  };

  return (
    <CommandDialog open={open} onOpenChange={onOpenChange} title="Command menu" description="Jump anywhere on the site">
      {/* cmdk needs its <Command> root around the input & list — without it CommandInput crashes */}
      <Command>
        <CommandInput placeholder="Type a command or search…" />
        <CommandList>
          <CommandEmpty>No results found.</CommandEmpty>
          <CommandGroup heading="Discover">
            <CommandItem onSelect={() => run(() => openOverlay("tldr"))}>
              <Sparkles /> Danish in 30 seconds <CommandShortcut>TL;DR</CommandShortcut>
            </CommandItem>
            <CommandItem onSelect={() => run(() => openOverlay("terminal"))}>
              <TerminalSquare /> Open interactive terminal <CommandShortcut>`</CommandShortcut>
            </CommandItem>
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading="Navigate">
            {navItems.map((n) => (
              <CommandItem key={n.id} onSelect={() => run(() => scrollToId(n.id))}>
                <ArrowRight /> {n.label}
              </CommandItem>
            ))}
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading="Projects">
            {[...projects, ...clientWork].map((p) => (
              <CommandItem key={p.slug} value={`${p.name} ${p.subtitle}`} onSelect={() => run(() => scrollToId(`project-${p.slug}`))}>
                <FileCode2 /> {p.name}
                <span className="ml-1 truncate text-muted-foreground">— {p.subtitle}</span>
              </CommandItem>
            ))}
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading="Connect">
            <CommandItem
              onSelect={() =>
                run(() => {
                  navigator.clipboard.writeText(profile.email);
                  toast.success("Email copied to clipboard");
                })
              }
            >
              <Copy /> Copy email <CommandShortcut>{profile.email}</CommandShortcut>
            </CommandItem>
            <CommandItem onSelect={() => run(() => (location.href = `mailto:${profile.email}`))}>
              <Mail /> Send an email
            </CommandItem>
            <CommandItem onSelect={() => run(() => (location.href = profile.phoneHref))}>
              <Phone /> Call {profile.phone}
            </CommandItem>
            <CommandItem onSelect={() => run(() => window.open(profile.github, "_blank", "noopener"))}>
              <Github /> GitHub <CommandShortcut>@{profile.githubUser}</CommandShortcut>
            </CommandItem>
            <CommandItem onSelect={() => run(() => window.open(profile.linkedin, "_blank", "noopener"))}>
              <Linkedin /> LinkedIn
            </CommandItem>
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading="Preferences">
            <CommandItem onSelect={() => run(() => setTheme(resolvedTheme === "light" ? "dark" : "light"))}>
              {resolvedTheme === "light" ? <Moon /> : <Sun />} Toggle theme
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </Command>
    </CommandDialog>
  );
}

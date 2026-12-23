"use client";

import { motion } from "motion/react";
import { ArrowUpRight, Flame, FolderGit2, GitCommitHorizontal, Users } from "lucide-react";
import { useMemo } from "react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { profile } from "@/lib/data";
import { cn } from "@/lib/utils";
import { CountUp, Reveal } from "./motion-bits";

export type Day = { date: string; count: number; level: 0 | 1 | 2 | 3 | 4 };

const LEVEL = ["bg-muted", "bg-signal/25", "bg-signal/50", "bg-signal/75", "bg-signal"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function longestStreak(days: Day[]) {
  let best = 0, cur = 0;
  for (const d of days) {
    cur = d.count > 0 ? cur + 1 : 0;
    best = Math.max(best, cur);
  }
  return best;
}

export function ActivityGraph({ days, total, repos, followers }: { days: Day[]; total: number; repos: number | null; followers: number | null }) {
  const weeks = useMemo(() => {
    if (!days.length) return [];
    const pad = new Date(days[0].date + "T00:00:00Z").getUTCDay();
    const cells: (Day | null)[] = [...Array(pad).fill(null), ...days];
    const out: (Day | null)[][] = [];
    for (let i = 0; i < cells.length; i += 7) out.push(cells.slice(i, i + 7));
    return out;
  }, [days]);

  const streak = useMemo(() => longestStreak(days), [days]);
  const cards = [
    { icon: GitCommitHorizontal, label: "Contributions (1y)", value: total },
    { icon: Flame, label: "Longest streak (days)", value: streak },
    { icon: FolderGit2, label: "Public repos", value: repos },
    { icon: Users, label: "Followers", value: followers },
  ];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {cards.map((c, i) => (
          <Reveal key={c.label} delay={i * 0.06} className="rounded-2xl border bg-card/60 p-5 backdrop-blur">
            <c.icon className="size-5 text-signal" />
            <p className="mt-3 text-3xl font-semibold tracking-tight">
              {c.value === null ? "—" : <CountUp to={c.value} />}
            </p>
            <p className="text-xs text-muted-foreground">{c.label}</p>
          </Reveal>
        ))}
      </div>

      <Reveal className="rounded-2xl border bg-card/60 p-5 backdrop-blur sm:p-6">
        <div className="mb-4 flex items-center justify-between">
          <p className="text-sm font-medium">
            <span className="text-signal">@{profile.githubUser}</span> · last 12 months
          </p>
          <a href={profile.github} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground">
            View profile <ArrowUpRight className="size-3" />
          </a>
        </div>
        {weeks.length ? (
          <div className="overflow-x-auto pb-2">
            <div className="flex w-max gap-[3px]">
              {weeks.map((w, wi) => (
                <div key={wi} className="flex flex-col gap-[3px]">
                  <span className="h-3 font-mono text-[9px] text-muted-foreground">
                    {w[0] && new Date(w[0].date).getUTCDate() <= 7 ? MONTHS[new Date(w[0].date).getUTCMonth()] : ""}
                  </span>
                  {w.map((d, di) =>
                    d ? (
                      <Tooltip key={di}>
                        <TooltipTrigger
                          render={
                            <motion.span
                              initial={{ opacity: 0, scale: 0 }}
                              whileInView={{ opacity: 1, scale: 1 }}
                              viewport={{ once: true }}
                              transition={{ delay: wi * 0.012, duration: 0.3 }}
                              className={cn("block size-[11px] rounded-[3px] transition-transform hover:scale-150", LEVEL[d.level])}
                            />
                          }
                        />
                        <TooltipContent>
                          {d.count} contribution{d.count === 1 ? "" : "s"} on{" "}
                          {new Date(d.date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                        </TooltipContent>
                      </Tooltip>
                    ) : (
                      <span key={di} className="size-[11px]" />
                    ),
                  )}
                </div>
              ))}
            </div>
          </div>
        ) : (
          <p className="py-10 text-center text-sm text-muted-foreground">Contribution data is unavailable right now.</p>
        )}
        <div className="mt-3 flex items-center justify-end gap-1.5 text-[10px] text-muted-foreground">
          Less {LEVEL.map((l) => <span key={l} className={cn("size-[10px] rounded-[2px]", l)} />)} More
        </div>
      </Reveal>
    </div>
  );
}

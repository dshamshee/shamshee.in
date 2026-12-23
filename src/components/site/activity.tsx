import { cacheLife } from "next/cache";
import { profile } from "@/lib/data";
import { ActivityGraph, type Day } from "./activity-graph";
import { SectionHeading } from "./motion-bits";

type GhUser = { public_repos?: number; followers?: number; created_at?: string };

async function getGithub() {
  "use cache";
  cacheLife("hours");
  const [contrib, user] = await Promise.all([
    fetch(`https://github-contributions-api.jogruber.de/v4/${profile.githubUser}?y=last`)
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null) as Promise<{ total?: { lastYear?: number }; contributions?: Day[] } | null>,
    fetch(`https://api.github.com/users/${profile.githubUser}`, { headers: { accept: "application/vnd.github+json" } })
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null) as Promise<GhUser | null>,
  ]);
  const days = contrib?.contributions ?? [];
  return {
    days,
    total: contrib?.total?.lastYear ?? days.reduce((n, d) => n + d.count, 0),
    repos: user?.public_repos ?? null,
    followers: user?.followers ?? null,
  };
}

export async function ActivityData() {
  const data = await getGithub();
  return <ActivityGraph {...data} />;
}

export function ActivityHeading() {
  return (
    <SectionHeading
      index="04"
      kicker="Activity"
      title="Code, commits &"
      accent="consistency."
      description="A live look at my GitHub contributions over the last year."
    />
  );
}

export function ActivitySkeleton() {
  return <div className="h-64 animate-pulse rounded-2xl border bg-card/50" />;
}

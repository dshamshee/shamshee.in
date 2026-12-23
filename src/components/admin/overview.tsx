"use client";

import { motion } from "motion/react";
import { Activity, Clock, Eye, HandHeart, Inbox, MousePointerClick, Repeat, TrendingDown, TrendingUp, Users } from "lucide-react";
import { useState } from "react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartContainer, ChartLegend, ChartLegendContent, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { ago, countryName, flag, fmtDuration } from "./use-api";

type Item = { name: string; value: number };
export type Stats = {
  storage: string;
  range: number;
  kpis: {
    views: number; viewsDelta: number; visitors: number; visitorsDelta: number; live: number;
    avgDurationMs: number; bounceRate: number; returning: number; unreadMessages: number;
    allTimeViews: number; allTimeVisitors: number; kudos: number;
  };
  series: { date: string; views: number; visitors: number }[];
  hours: { hour: number; views: number }[];
  topPages: Item[]; referrers: Item[]; countries: Item[]; devices: Item[]; browsers: Item[]; os: Item[];
  recent: { id: string; path: string; country: string | null; city: string | null; device: string; browser: string; referrer: string | null; createdAt: string }[];
};

const trendConfig = {
  visitors: { label: "Visitors", color: "var(--chart-1)" },
  views: { label: "Page views", color: "var(--chart-2)" },
} satisfies ChartConfig;
const hourConfig = { views: { label: "Views", color: "var(--chart-1)" } } satisfies ChartConfig;

function Kpi({ icon: Icon, label, value, delta, hint, live, i }: { icon: typeof Eye; label: string; value: string | number; delta?: number; hint?: string; live?: boolean; i: number }) {
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
      <Card className="h-full">
        <CardContent className="space-y-2">
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <span>{label}</span>
            {live ? (
              <span className="relative flex size-2.5">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-signal opacity-75" />
                <span className="relative inline-flex size-2.5 rounded-full bg-signal" />
              </span>
            ) : (
              <Icon className="size-4" />
            )}
          </div>
          <p className="text-3xl font-semibold tracking-tight tabular-nums">{value}</p>
          <p className="flex items-center gap-1 text-xs text-muted-foreground">
            {delta !== undefined && (
              <span className={cn("inline-flex items-center gap-0.5 font-medium", delta >= 0 ? "text-signal" : "text-destructive")}>
                {delta >= 0 ? <TrendingUp className="size-3" /> : <TrendingDown className="size-3" />}
                {delta >= 0 ? "+" : ""}
                {delta}%
              </span>
            )}
            {hint}
          </p>
        </CardContent>
      </Card>
    </motion.div>
  );
}

function BarList({ title, items, format = (n) => n, empty = "No data yet" }: { title: string; items: Item[]; format?: (name: string) => React.ReactNode; empty?: string }) {
  const max = Math.max(1, ...items.map((i) => i.value));
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="text-sm">{title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-1.5">
        {items.length === 0 && <p className="py-6 text-center text-sm text-muted-foreground">{empty}</p>}
        {items.map((it, i) => (
          <div key={it.name} className="group relative flex items-center justify-between rounded-md px-2 py-1.5 text-sm" title={`${it.name}: ${it.value}`}>
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${(it.value / max) * 100}%` }}
              transition={{ duration: 0.6, delay: i * 0.04, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-y-0 left-0 rounded-md bg-signal/15 group-hover:bg-signal/25"
            />
            <span className="relative truncate pr-3">{format(it.name)}</span>
            <span className="relative font-medium tabular-nums">{it.value.toLocaleString()}</span>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

export function Overview({ stats }: { stats: Stats | null }) {
  const [tableView, setTableView] = useState(false);
  if (!stats) {
    return (
      <div className="grid gap-4 md:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <Skeleton key={i} className="h-32 rounded-xl" />
        ))}
      </div>
    );
  }
  const k = stats.kpis;
  const fmtDate = (d: string) => new Date(d + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short" });

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Kpi i={0} icon={Users} label="Unique visitors" value={k.visitors.toLocaleString()} delta={k.visitorsDelta} hint="vs previous period" />
        <Kpi i={1} icon={Eye} label="Page views" value={k.views.toLocaleString()} delta={k.viewsDelta} hint="vs previous period" />
        <Kpi i={2} icon={Activity} label="Live right now" value={k.live} live hint="active in the last 45s" />
        <Kpi i={3} icon={Clock} label="Avg. time on site" value={fmtDuration(k.avgDurationMs)} hint="per visit" />
        <Kpi i={4} icon={MousePointerClick} label="Bounce rate" value={`${k.bounceRate}%`} hint="single-view visitors" />
        <Kpi i={5} icon={Repeat} label="Returning visitors" value={k.returning} hint="came back this period" />
        <Kpi i={6} icon={Inbox} label="Unread messages" value={k.unreadMessages} hint="in your inbox" />
        <Kpi i={7} icon={HandHeart} label="Applause received" value={k.kudos.toLocaleString()} hint={`all-time · ${k.allTimeViews.toLocaleString()} views, ${k.allTimeVisitors.toLocaleString()} visitors`} />
      </div>

      <Card>
        <CardHeader className="flex flex-row items-start justify-between">
          <div>
            <CardTitle>Traffic</CardTitle>
            <CardDescription>Unique visitors and page views per day</CardDescription>
          </div>
          <Button variant="outline" size="sm" onClick={() => setTableView((t) => !t)}>
            {tableView ? "Chart view" : "Table view"}
          </Button>
        </CardHeader>
        <CardContent>
          {tableView ? (
            <div className="max-h-72 overflow-auto">
              <Table>
                <TableHeader>
                  <TableRow><TableHead>Date</TableHead><TableHead className="text-right">Visitors</TableHead><TableHead className="text-right">Page views</TableHead></TableRow>
                </TableHeader>
                <TableBody>
                  {[...stats.series].reverse().map((r) => (
                    <TableRow key={r.date}><TableCell>{fmtDate(r.date)}</TableCell><TableCell className="text-right tabular-nums">{r.visitors}</TableCell><TableCell className="text-right tabular-nums">{r.views}</TableCell></TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <ChartContainer config={trendConfig} className="aspect-auto h-72 w-full">
              <AreaChart data={stats.series} margin={{ left: 0, right: 8, top: 8 }}>
                <defs>
                  {(["visitors", "views"] as const).map((key) => (
                    <linearGradient key={key} id={`fill-${key}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={`var(--color-${key})`} stopOpacity={0.35} />
                      <stop offset="95%" stopColor={`var(--color-${key})`} stopOpacity={0.02} />
                    </linearGradient>
                  ))}
                </defs>
                <CartesianGrid vertical={false} strokeOpacity={0.5} />
                <XAxis dataKey="date" tickLine={false} axisLine={false} tickMargin={8} minTickGap={28} tickFormatter={fmtDate} />
                <YAxis tickLine={false} axisLine={false} width={32} allowDecimals={false} />
                <ChartTooltip cursor={{ strokeDasharray: "4 4" }} content={<ChartTooltipContent indicator="line" labelFormatter={(v) => fmtDate(String(v))} />} />
                <Area dataKey="views" type="monotone" stroke="var(--color-views)" strokeWidth={2} fill="url(#fill-views)" activeDot={{ r: 4 }} />
                <Area dataKey="visitors" type="monotone" stroke="var(--color-visitors)" strokeWidth={2} fill="url(#fill-visitors)" activeDot={{ r: 4 }} />
                <ChartLegend content={<ChartLegendContent />} />
              </AreaChart>
            </ChartContainer>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-sm">When people visit</CardTitle>
            <CardDescription>Page views by hour of day (UTC)</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={hourConfig} className="aspect-auto h-52 w-full">
              <BarChart data={stats.hours} margin={{ left: 0, right: 0 }} barCategoryGap={2}>
                <CartesianGrid vertical={false} strokeOpacity={0.5} />
                <XAxis dataKey="hour" tickLine={false} axisLine={false} interval={2} tickFormatter={(h) => `${h}h`} />
                <YAxis tickLine={false} axisLine={false} width={28} allowDecimals={false} />
                <ChartTooltip cursor={{ fillOpacity: 0.1 }} content={<ChartTooltipContent labelFormatter={(h) => `${h}:00 – ${h}:59 UTC`} />} />
                <Bar dataKey="views" fill="var(--color-views)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>
        <BarList title="Top countries" items={stats.countries} format={(c) => <>{flag(c === "Unknown" ? null : c)} {countryName(c)}</>} />
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <BarList title="Traffic sources" items={stats.referrers} />
        <BarList title="Devices" items={stats.devices} />
        <BarList title="Browsers" items={stats.browsers} />
        <BarList title="Operating systems" items={stats.os} />
        <BarList title="Pages" items={stats.topPages} />
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Latest visits</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {stats.recent.length === 0 && <p className="py-6 text-center text-sm text-muted-foreground">No visits yet</p>}
            {stats.recent.slice(0, 8).map((v) => (
              <div key={v.id} className="flex items-center gap-2 text-sm">
                <span className="text-base">{flag(v.country)}</span>
                <span className="min-w-0 flex-1 truncate">
                  {v.city ?? countryName(v.country)} · <span className="text-muted-foreground">{v.device}, {v.browser}</span>
                </span>
                <span className="shrink-0 text-xs text-muted-foreground">{ago(v.createdAt)}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

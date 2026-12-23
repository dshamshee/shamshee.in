import { randomUUID } from "node:crypto";
import { pgRepo } from "./pg-repo";
import type { BroadcastRow, Repo } from "./types";

export const repo: Repo = pgRepo;
export const storageKind = "postgres";

export const LIVE_WINDOW_MS = 45_000;
const BOT_RE = /bot|crawl|spider|slurp|preview|facebookexternalhit|headless|lighthouse|vercel-screenshot|curl|wget|python-requests/i;

export const newId = () => randomUUID();

export function isBot(ua: string) {
  return !ua || BOT_RE.test(ua);
}

export function parseUA(ua: string) {
  const device = /ipad|tablet|kindle|playbook|silk|(android(?!.*mobile))/i.test(ua)
    ? "Tablet"
    : /mobi|iphone|ipod|android.*mobile|windows phone/i.test(ua)
      ? "Mobile"
      : "Desktop";
  const browser = /edg\//i.test(ua)
    ? "Edge"
    : /opr\/|opera/i.test(ua)
      ? "Opera"
      : /samsungbrowser/i.test(ua)
        ? "Samsung Internet"
        : /firefox|fxios/i.test(ua)
          ? "Firefox"
          : /chrome|crios|chromium/i.test(ua)
            ? "Chrome"
            : /safari/i.test(ua)
              ? "Safari"
              : "Other";
  const os = /windows/i.test(ua)
    ? "Windows"
    : /iphone|ipad|ipod/i.test(ua)
      ? "iOS"
      : /android/i.test(ua)
        ? "Android"
        : /mac os x|macintosh/i.test(ua)
          ? "macOS"
          : /cros/i.test(ua)
            ? "ChromeOS"
            : /linux/i.test(ua)
              ? "Linux"
              : "Other";
  return { device, browser, os };
}

export function geoFromHeaders(h: Headers) {
  const country = h.get("x-vercel-ip-country") || h.get("cf-ipcountry") || h.get("x-country") || null;
  const cityRaw = h.get("x-vercel-ip-city");
  const city = cityRaw ? decodeURIComponent(cityRaw) : null;
  return { country: country && country !== "XX" ? country : null, city };
}

export function cleanReferrer(ref: string | null | undefined, host: string | null) {
  if (!ref) return null;
  try {
    const u = new URL(ref);
    if (host && u.host === host) return null; // internal navigation
    return u.hostname.replace(/^www\./, "");
  } catch {
    return null;
  }
}

/** Broadcasts that this session should see now. */
export async function pendingBroadcasts(sessionId: string): Promise<BroadcastRow[]> {
  const [all, seen] = await Promise.all([repo.listBroadcasts(), repo.seenBroadcastIds(sessionId)]);
  const seenSet = new Set(seen);
  return all
    .filter((b) => b.active && (b.target === "all" || b.target === sessionId) && !seenSet.has(b.id))
    .slice(0, 1);
}

function topN<T>(items: T[], key: (t: T) => string | null, n = 6) {
  const map = new Map<string, number>();
  for (const it of items) {
    const k = key(it) ?? "Unknown";
    map.set(k, (map.get(k) ?? 0) + 1);
  }
  return [...map.entries()]
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, n);
}

const dayKey = (d: Date) => d.toISOString().slice(0, 10);

export async function getStats(days: number) {
  const now = Date.now();
  const since = new Date(now - days * 86_400_000);
  const prevSince = new Date(now - 2 * days * 86_400_000);

  const [viewsAll, sessions, liveSessions, totals, messages, kudos] = await Promise.all([
    repo.viewsSince(prevSince),
    repo.sessionsSince(since),
    repo.sessionsSince(new Date(now - LIVE_WINDOW_MS)),
    repo.totals(),
    repo.listMessages(),
    repo.getCounter("kudos"),
  ]);

  const views = viewsAll.filter((v) => v.createdAt >= since);
  const prevViews = viewsAll.filter((v) => v.createdAt < since);
  const uniq = new Set(views.map((v) => v.sessionId)).size;
  const prevUniq = new Set(prevViews.map((v) => v.sessionId)).size;

  const durations = views.map((v) => v.durationMs).filter((d) => d > 0);
  const avgDuration = durations.length ? durations.reduce((a, b) => a + b, 0) / durations.length : 0;
  const perSession = new Map<string, number>();
  for (const v of views) perSession.set(v.sessionId, (perSession.get(v.sessionId) ?? 0) + 1);
  const bounces = [...perSession.values()].filter((c) => c === 1).length;
  const returning = sessions.filter((s) => s.firstSeen < since).length;

  // timeseries
  const series: { date: string; views: number; visitors: number }[] = [];
  const byDay = new Map<string, { views: number; visitors: Set<string> }>();
  for (const v of views) {
    const k = dayKey(v.createdAt);
    const e = byDay.get(k) ?? { views: 0, visitors: new Set() };
    e.views++;
    e.visitors.add(v.sessionId);
    byDay.set(k, e);
  }
  for (let i = days - 1; i >= 0; i--) {
    const k = dayKey(new Date(now - i * 86_400_000));
    const e = byDay.get(k);
    series.push({ date: k, views: e?.views ?? 0, visitors: e?.visitors.size ?? 0 });
  }

  // hour-of-day heat
  const hours = Array.from({ length: 24 }, (_, h) => ({ hour: h, views: 0 }));
  for (const v of views) hours[v.createdAt.getUTCHours()].views++;

  const pct = (a: number, b: number) => (b === 0 ? (a > 0 ? 100 : 0) : Math.round(((a - b) / b) * 100));

  return {
    storage: storageKind,
    range: days,
    kpis: {
      views: views.length,
      viewsDelta: pct(views.length, prevViews.length),
      visitors: uniq,
      visitorsDelta: pct(uniq, prevUniq),
      live: liveSessions.length,
      avgDurationMs: Math.round(avgDuration),
      bounceRate: perSession.size ? Math.round((bounces / perSession.size) * 100) : 0,
      returning,
      unreadMessages: messages.filter((m) => !m.read).length,
      allTimeViews: totals.views,
      allTimeVisitors: totals.sessions,
      kudos,
    },
    series,
    hours,
    topPages: topN(views, (v) => v.path),
    referrers: topN(views, (v) => v.referrer ?? "Direct"),
    countries: topN(views, (v) => v.country),
    devices: topN(views, (v) => v.device),
    browsers: topN(views, (v) => v.browser),
    os: topN(views, (v) => v.os),
    recent: [...views]
      .sort((a, b) => +b.createdAt - +a.createdAt)
      .slice(0, 12)
      .map((v) => ({ ...v, createdAt: v.createdAt.toISOString() })),
  };
}

export async function getLive() {
  const live = await repo.sessionsSince(new Date(Date.now() - LIVE_WINDOW_MS));
  return live
    .sort((a, b) => +b.lastSeen - +a.lastSeen)
    .map((s) => ({
      ...s,
      firstSeen: s.firstSeen.toISOString(),
      lastSeen: s.lastSeen.toISOString(),
    }));
}

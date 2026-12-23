import { z } from "zod";
import { LIVE_WINDOW_MS, pendingBroadcasts, repo } from "@/lib/server/analytics";

const Body = z.object({
  sessionId: z.string().min(8).max(64),
  viewId: z.string().max(64).nullish(),
  elapsedMs: z.number().int().min(0).max(120_000),
  section: z.string().max(40).nullish(),
});

export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "bad request" }, { status: 400 });
  const { sessionId, viewId, elapsedMs, section } = parsed.data;

  // all independent — one parallel round trip instead of four sequential ones
  const [known, , broadcasts, live] = await Promise.all([
    repo.touchSession(sessionId, new Date(), section ?? null),
    viewId && elapsedMs > 0 ? repo.addViewDuration(viewId, sessionId, elapsedMs) : null,
    pendingBroadcasts(sessionId),
    repo.sessionsSince(new Date(Date.now() - LIVE_WINDOW_MS)),
  ]);
  if (!known) return Response.json({ broadcasts: [], liveCount: 1 });
  return Response.json({
    liveCount: Math.max(1, live.length),
    broadcasts: broadcasts.map(({ id, title, message, ctaLabel, ctaUrl, target }) => ({
      id, title, message, ctaLabel, ctaUrl, personal: target !== "all",
    })),
  });
}

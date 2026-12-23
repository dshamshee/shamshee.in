import { z } from "zod";
import { cleanReferrer, geoFromHeaders, isBot, newId, parseUA, repo } from "@/lib/server/analytics";

const Body = z.object({
  sessionId: z.string().min(8).max(64),
  path: z.string().max(300),
  referrer: z.string().max(1000).nullish(),
});

export async function POST(req: Request) {
  const ua = req.headers.get("user-agent") ?? "";
  if (isBot(ua)) return Response.json({ ok: true, ignored: true });
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "bad request" }, { status: 400 });

  const { sessionId, path } = parsed.data;
  const now = new Date();
  const geo = geoFromHeaders(req.headers);
  const meta = parseUA(ua);
  const referrer = cleanReferrer(parsed.data.referrer, req.headers.get("host"));
  const id = newId();

  // independent writes — run them in parallel to save a database round trip
  await Promise.all([
    repo.insertView({ id, sessionId, path, referrer, ...geo, ...meta, durationMs: 0, createdAt: now }),
    repo.upsertSession({
      id: sessionId,
      lastSeen: now,
      currentPath: path,
      currentSection: null,
      referrer,
      ...geo,
      ...meta,
      isNewView: true,
    }),
  ]);
  return Response.json({ viewId: id });
}

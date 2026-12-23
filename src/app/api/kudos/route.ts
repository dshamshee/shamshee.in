import { connection } from "next/server";
import { z } from "zod";
import { isBot, repo } from "@/lib/server/analytics";

const MAX_KUDOS_PER_VISITOR = 16;
const given = new Map<string, number>(); // per-instance cap, backs up the client-side limit

export async function GET() {
  await connection(); // always fresh, never prerendered
  return Response.json({ count: await repo.getCounter("kudos") });
}

const Body = z.object({ sessionId: z.string().min(8).max(64), n: z.number().int().min(1).max(MAX_KUDOS_PER_VISITOR) });

export async function POST(req: Request) {
  if (isBot(req.headers.get("user-agent") ?? "")) return Response.json({ count: await repo.getCounter("kudos") });
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "bad request" }, { status: 400 });
  const { sessionId, n } = parsed.data;
  const already = given.get(sessionId) ?? 0;
  const allowed = Math.max(0, Math.min(n, MAX_KUDOS_PER_VISITOR - already));
  given.set(sessionId, already + allowed);
  const count = allowed ? await repo.incCounter("kudos", allowed) : await repo.getCounter("kudos");
  return Response.json({ count });
}

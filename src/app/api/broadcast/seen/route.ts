import { z } from "zod";
import { repo } from "@/lib/server/analytics";

const Body = z.object({ sessionId: z.string().min(8).max(64), broadcastId: z.string().max(64) });

export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "bad request" }, { status: 400 });
  await repo.markSeen(parsed.data.sessionId, parsed.data.broadcastId);
  return Response.json({ ok: true });
}

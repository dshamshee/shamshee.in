import { z } from "zod";
import { newId, repo } from "@/lib/server/analytics";

const Body = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.union([z.email().max(200), z.literal("")]).nullish(),
  message: z.string().trim().min(2).max(4000),
  source: z.enum(["contact", "nudge-reply"]).default("contact"),
  sessionId: z.string().max(64).nullish(),
  website: z.string().max(0).optional(), // honeypot: must stay empty
});

// naive in-memory rate limit (per instance)
const hits = new Map<string, number[]>();

export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Please check the form fields." }, { status: 400 });

  const key = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || parsed.data.sessionId || "anon";
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < 10 * 60_000);
  if (recent.length >= 5) return Response.json({ error: "Too many messages — try again later." }, { status: 429 });
  hits.set(key, [...recent, now]);

  const { name, email, message, source, sessionId } = parsed.data;
  await repo.insertMessage({
    id: newId(),
    name,
    email: email || null,
    message,
    source,
    sessionId: sessionId ?? null,
    read: false,
    createdAt: new Date(),
  });
  return Response.json({ ok: true });
}

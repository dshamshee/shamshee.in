import { z } from "zod";
import { newId, repo } from "@/lib/server/analytics";
import { isAdmin, unauthorized } from "@/lib/server/auth";

const Body = z.object({
  title: z.string().trim().min(1).max(80),
  message: z.string().trim().min(1).max(400),
  ctaLabel: z.string().trim().max(30).nullish(),
  ctaUrl: z
    .string()
    .trim()
    .max(300)
    .refine((u) => !u || /^(https?:\/\/|mailto:|tel:|#|\/)/.test(u), "Invalid link")
    .nullish(),
  target: z.string().min(1).max(64).default("all"),
});

export async function GET() {
  if (!(await isAdmin())) return unauthorized();
  const list = await repo.listBroadcasts();
  return Response.json({ broadcasts: list.map((b) => ({ ...b, createdAt: b.createdAt.toISOString() })) });
}

export async function POST(req: Request) {
  if (!(await isAdmin())) return unauthorized();
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: parsed.error.issues[0]?.message ?? "Invalid" }, { status: 400 });
  const b = {
    id: newId(),
    ...parsed.data,
    ctaLabel: parsed.data.ctaLabel || null,
    ctaUrl: parsed.data.ctaUrl || null,
    active: true,
    createdAt: new Date(),
  };
  // only one active site-wide broadcast at a time
  if (b.target === "all") {
    for (const old of await repo.listBroadcasts()) {
      if (old.target === "all" && old.active) await repo.updateBroadcast(old.id, { active: false });
    }
  }
  await repo.insertBroadcast(b);
  return Response.json({ ok: true, id: b.id });
}

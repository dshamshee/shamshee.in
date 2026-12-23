import { cookies } from "next/headers";
import { ADMIN_COOKIE, adminConfigured, checkPassword, createToken } from "@/lib/server/auth";

const fails = new Map<string, { n: number; until: number }>();

export async function POST(req: Request) {
  if (!adminConfigured()) {
    return Response.json({ error: "Set ADMIN_PASSWORD in .env.local to enable the admin panel." }, { status: 503 });
  }
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const f = fails.get(ip);
  if (f && f.until > Date.now()) {
    return Response.json({ error: "Too many attempts. Wait a minute." }, { status: 429 });
  }
  const body = await req.json().catch(() => ({}));
  const password = typeof body?.password === "string" ? body.password : "";
  if (!checkPassword(password)) {
    const n = (f?.n ?? 0) + 1;
    fails.set(ip, { n, until: n >= 5 ? Date.now() + 60_000 : 0 });
    await new Promise((r) => setTimeout(r, 400));
    return Response.json({ error: "Wrong password." }, { status: 401 });
  }
  fails.delete(ip);
  const token = createToken();
  (await cookies()).set(ADMIN_COOKIE, token.value, {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: token.maxAge,
  });
  return Response.json({ ok: true });
}

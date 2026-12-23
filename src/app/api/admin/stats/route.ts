import { getStats } from "@/lib/server/analytics";
import { isAdmin, unauthorized } from "@/lib/server/auth";

export async function GET(req: Request) {
  if (!(await isAdmin())) return unauthorized();
  const days = Number(new URL(req.url).searchParams.get("days")) || 7;
  return Response.json(await getStats(Math.min(Math.max(days, 1), 90)));
}

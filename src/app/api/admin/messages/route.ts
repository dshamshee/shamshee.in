import { repo } from "@/lib/server/analytics";
import { isAdmin, unauthorized } from "@/lib/server/auth";

export async function GET() {
  if (!(await isAdmin())) return unauthorized();
  const list = await repo.listMessages();
  return Response.json({ messages: list.map((m) => ({ ...m, createdAt: m.createdAt.toISOString() })) });
}

import { repo } from "@/lib/server/analytics";
import { isAdmin, unauthorized } from "@/lib/server/auth";

export async function PATCH(req: Request, ctx: RouteContext<"/api/admin/messages/[id]">) {
  if (!(await isAdmin())) return unauthorized();
  const { id } = await ctx.params;
  const body = await req.json().catch(() => ({}));
  if (typeof body?.read !== "boolean") return Response.json({ error: "bad request" }, { status: 400 });
  await repo.updateMessage(id, { read: body.read });
  return Response.json({ ok: true });
}

export async function DELETE(_req: Request, ctx: RouteContext<"/api/admin/messages/[id]">) {
  if (!(await isAdmin())) return unauthorized();
  const { id } = await ctx.params;
  await repo.deleteMessage(id);
  return Response.json({ ok: true });
}

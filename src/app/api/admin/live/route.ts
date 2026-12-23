import { getLive } from "@/lib/server/analytics";
import { isAdmin, unauthorized } from "@/lib/server/auth";

export async function GET() {
  if (!(await isAdmin())) return unauthorized();
  return Response.json({ live: await getLive() });
}

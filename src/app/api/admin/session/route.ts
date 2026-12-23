import { adminConfigured, isAdmin } from "@/lib/server/auth";

/** Lets the admin UI ask "am I logged in?" without a 401 showing up in the console. */
export async function GET() {
  return Response.json({ authed: await isAdmin(), configured: adminConfigured() });
}

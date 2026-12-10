import { requireAdmin } from "@/lib/auth";
import { json, unauthorized } from "@/lib/api-helpers";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/** Who is signed in (admin only). Used by the admin page on load. */
export async function GET() {
  const user = await requireAdmin();
  if (!user) return unauthorized();
  return json({ ok: true, username: user });
}

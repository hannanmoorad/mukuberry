import { eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { updates } from "@/lib/db/schema";
import { sameOrigin } from "@/lib/rate-limit";
import {
  adminOr401,
  json,
  serverError,
  unauthorized,
} from "@/lib/api-helpers";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await adminOr401();
  if (typeof user !== "string") return user;
  try {
    if (!sameOrigin(req)) return unauthorized();
    const { id } = await params;
    const db = getDb();
    await db.delete(updates).where(eq(updates.id, id));
    return json({ ok: true });
  } catch {
    return serverError();
  }
}

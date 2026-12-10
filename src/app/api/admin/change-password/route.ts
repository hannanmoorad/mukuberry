import { eq } from "drizzle-orm";
import {
  findAdmin,
  hashPassword,
  verifyPassword,
} from "@/lib/auth";
import { getDb } from "@/lib/db";
import { adminUsers } from "@/lib/db/schema";
import { sameOrigin } from "@/lib/rate-limit";
import { changePasswordSchema } from "@/lib/validate";
import {
  adminOr401,
  badRequest,
  json,
  serverError,
  unauthorized,
} from "@/lib/api-helpers";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/** Change the admin password (signed-in admin only). */
export async function POST(req: Request) {
  try {
    const user = await adminOr401();
    if (typeof user !== "string") return user;
    if (!sameOrigin(req)) return unauthorized();
    const body = await req.json().catch(() => null);
    const parsed = changePasswordSchema.safeParse(body);
    if (!parsed.success) {
      return badRequest("New password must be at least 10 characters.");
    }
    const admin = await findAdmin(user);
    if (!admin) return unauthorized();
    const ok = await verifyPassword(
      parsed.data.currentPassword,
      admin.passwordHash,
    );
    if (!ok) return badRequest("Current password is wrong.");
    const db = getDb();
    await db
      .update(adminUsers)
      .set({ passwordHash: await hashPassword(parsed.data.newPassword) })
      .where(eq(adminUsers.username, user));
    return json({ ok: true });
  } catch {
    return serverError();
  }
}

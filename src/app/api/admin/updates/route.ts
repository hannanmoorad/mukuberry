import { desc, eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { updates } from "@/lib/db/schema";
import { sameOrigin } from "@/lib/rate-limit";
import { updateSchema } from "@/lib/validate";
import {
  adminOr401,
  badRequest,
  json,
  serverError,
  unauthorized,
} from "@/lib/api-helpers";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  const user = await adminOr401();
  if (typeof user !== "string") return user;
  try {
    const db = getDb();
    return json(await db.select().from(updates).orderBy(desc(updates.date)));
  } catch {
    return serverError();
  }
}

export async function POST(req: Request) {
  const user = await adminOr401();
  if (typeof user !== "string") return user;
  try {
    if (!sameOrigin(req)) return unauthorized();
    const body = await req.json().catch(() => null);
    const parsed = updateSchema.safeParse(body);
    if (!parsed.success) {
      return badRequest(parsed.error.issues[0]?.message ?? "Invalid update");
    }
    const db = getDb();
    const id = `u${Date.now()}`;
    await db.insert(updates).values({ id, ...parsed.data });
    return json({ ok: true, id }, 201);
  } catch {
    return serverError();
  }
}

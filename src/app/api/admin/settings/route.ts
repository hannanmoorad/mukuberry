import { getDb } from "@/lib/db";
import { settings } from "@/lib/db/schema";
import { sameOrigin } from "@/lib/rate-limit";
import { settingsSchema } from "@/lib/validate";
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
    const rows = await db.select().from(settings);
    const out: Record<string, string> = {};
    for (const r of rows) out[r.key] = r.value;
    return json(out);
  } catch {
    return serverError();
  }
}

export async function PUT(req: Request) {
  const user = await adminOr401();
  if (typeof user !== "string") return user;
  try {
    if (!sameOrigin(req)) return unauthorized();
    const body = await req.json().catch(() => null);
    const parsed = settingsSchema.safeParse(body);
    if (!parsed.success) {
      return badRequest(parsed.error.issues[0]?.message ?? "Invalid settings");
    }
    const db = getDb();
    for (const [key, value] of Object.entries(parsed.data)) {
      await db
        .insert(settings)
        .values({ key, value })
        .onConflictDoUpdate({ target: settings.key, set: { value } });
    }
    return json({ ok: true });
  } catch {
    return serverError();
  }
}

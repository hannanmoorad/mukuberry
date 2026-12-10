import { asc, eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { banners } from "@/lib/db/schema";
import { sameOrigin } from "@/lib/rate-limit";
import { bannerSchema } from "@/lib/validate";
import {
  adminOr401,
  badRequest,
  json,
  serverError,
  unauthorized,
} from "@/lib/api-helpers";
import { z } from "zod";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  const user = await adminOr401();
  if (typeof user !== "string") return user;
  try {
    const db = getDb();
    return json(await db.select().from(banners).orderBy(asc(banners.sort)));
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
    const parsed = bannerSchema.safeParse(body);
    if (!parsed.success) {
      return badRequest(parsed.error.issues[0]?.message ?? "Invalid banner");
    }
    const db = getDb();
    const count = await db.select({ id: banners.id }).from(banners);
    const id = `b${Date.now()}`;
    await db.insert(banners).values({
      id,
      image: parsed.data.image,
      link: parsed.data.link,
      sort: count.length + 1,
    });
    return json({ ok: true, id }, 201);
  } catch {
    return serverError();
  }
}

/** Reorder banners: { order: [id, id, ...] } */
export async function PATCH(req: Request) {
  const user = await adminOr401();
  if (typeof user !== "string") return user;
  try {
    if (!sameOrigin(req)) return unauthorized();
    const body = await req.json().catch(() => null);
    const parsed = z.object({ order: z.array(z.string()).max(20) }).safeParse(body);
    if (!parsed.success) return badRequest("Invalid banner order.");
    const db = getDb();
    for (let i = 0; i < parsed.data.order.length; i++) {
      await db
        .update(banners)
        .set({ sort: i + 1 })
        .where(eq(banners.id, parsed.data.order[i]));
    }
    return json({ ok: true });
  } catch {
    return serverError();
  }
}

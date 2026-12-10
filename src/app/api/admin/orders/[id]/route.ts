import { eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { orders } from "@/lib/db/schema";
import { sameOrigin } from "@/lib/rate-limit";
import { ORDER_STATUSES } from "@/lib/validate";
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

const statusSchema = z.object({ status: z.enum(ORDER_STATUSES) });

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await adminOr401();
  if (typeof user !== "string") return user;
  try {
    if (!sameOrigin(req)) return unauthorized();
    const { id } = await params;
    const body = await req.json().catch(() => null);
    const parsed = statusSchema.safeParse(body);
    if (!parsed.success) return badRequest("Invalid order status.");
    const db = getDb();
    await db
      .update(orders)
      .set({ status: parsed.data.status })
      .where(eq(orders.id, id));
    return json({ ok: true });
  } catch {
    return serverError();
  }
}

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
    await db.delete(orders).where(eq(orders.id, id));
    return json({ ok: true });
  } catch {
    return serverError();
  }
}

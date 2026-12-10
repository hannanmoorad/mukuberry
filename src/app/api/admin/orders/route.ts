import { desc, eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { orderItems, orders } from "@/lib/db/schema";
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

export async function GET() {
  const user = await adminOr401();
  if (typeof user !== "string") return user;
  try {
    const db = getDb();
    const os = await db.select().from(orders).orderBy(desc(orders.createdAt));
    const items = await db.select().from(orderItems);
    const byOrder = new Map<string, typeof items>();
    for (const it of items) {
      const list = byOrder.get(it.orderId) ?? [];
      list.push(it);
      byOrder.set(it.orderId, list);
    }
    return json(os.map((o) => ({ ...o, items: byOrder.get(o.id) ?? [] })));
  } catch {
    return serverError();
  }
}

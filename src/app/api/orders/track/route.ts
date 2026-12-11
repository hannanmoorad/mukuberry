import { eq } from "drizzle-orm";
import { getDb, hasDb } from "@/lib/db";
import { orderItems, orders } from "@/lib/db/schema";
import { clientIp, rateLimited } from "@/lib/rate-limit";
import { badRequest, json, serverError } from "@/lib/api-helpers";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/**
 * Public order tracking: order ID + the phone number used on the order.
 * Returns status/items/total only — never address or notes.
 */
export async function GET(req: Request) {
  try {
    if (rateLimited(`track:${clientIp(req)}`, 30, 60 * 60 * 1000)) {
      return json({ error: "Too many lookups. Please try again later." }, 429);
    }
    const url = new URL(req.url);
    const id = (url.searchParams.get("id") ?? "").replace(/\D/g, "");
    let phone = (url.searchParams.get("phone") ?? "").replace(/[\s()-]/g, "");
    if (phone.startsWith("0092")) phone = "+92" + phone.slice(4);
    if (phone.startsWith("92") && !phone.startsWith("+")) phone = "+" + phone;
    if (phone.startsWith("+923")) phone = "0" + phone.slice(3);
    if (!id || !/^03\d{9}$/.test(phone)) {
      return badRequest("Enter your order ID and the mobile number used on the order.");
    }
    if (!hasDb()) return json({ error: "Tracking is not available yet." }, 503);
    const db = getDb();
    const rows = await db.select().from(orders).where(eq(orders.id, id)).limit(1);
    const order = rows[0];
    const norm = (v: string) => {
      let p = v.replace(/[\s()-]/g, "");
      if (p.startsWith("0092")) p = "+92" + p.slice(4);
      if (p.startsWith("92") && !p.startsWith("+")) p = "+" + p;
      if (p.startsWith("+923")) p = "0" + p.slice(3);
      return p;
    };
    if (!order || norm(order.phone) !== phone) {
      return json({ error: "No order found with that ID and phone number." }, 404);
    }
    const items = await db.select().from(orderItems).where(eq(orderItems.orderId, id));
    return json({
      id: order.id,
      status: order.status,
      type: order.type,
      neededDate: order.neededDate,
      total: order.total,
      createdAt: order.createdAt,
      items: items.map((i) => ({ name: i.name, price: i.price, qty: i.qty, productId: i.productId })),
    });
  } catch {
    return serverError();
  }
}

import { eq, inArray } from "drizzle-orm";
import { getDb, hasDb } from "@/lib/db";
import { orderItems, orders, products, settings } from "@/lib/db/schema";
import { sendOrderEmail } from "@/lib/email";
import { clientIp, rateLimited } from "@/lib/rate-limit";
import { orderSchema } from "@/lib/validate";
import { badRequest, json, serverError } from "@/lib/api-helpers";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/**
 * Create an order. Prices, minimums and the cake to advance-booking rule
 * are enforced from the DATABASE — client-supplied prices are ignored.
 */
export async function POST(req: Request) {
  try {
    if (rateLimited(`order:${clientIp(req)}`, 10, 60 * 60 * 1000)) {
      return json({ error: "Too many orders. Please try again later." }, 429);
    }
    const body = await req.json().catch(() => null);
    const parsed = orderSchema.safeParse(body);
    if (!parsed.success) {
      return badRequest(parsed.error.issues[0]?.message ?? "Invalid order");
    }
    const input = parsed.data;

    if (!hasDb()) {
      return json(
        { error: "Orders are not available yet — the shop database is not set up." },
        503,
      );
    }
    const db = getDb();

    // Re-read every product from the DB. Unknown / hidden products rejected.
    const ids = [...new Set(input.items.map((i) => i.productId))];
    const rows = await db
      .select()
      .from(products)
      .where(inArray(products.id, ids));
    const byId = new Map(rows.map((p) => [p.id, p]));

    const lines: { productId: string; name: string; price: number; qty: number }[] = [];
    let total = 0;
    let hasCake = false;
    for (const item of input.items) {
      const p = byId.get(item.productId);
      if (!p || !p.visible) return badRequest("One of the items is not available.");
      if (item.qty < p.minQty) {
        return badRequest(
          `${p.name} needs a minimum of ${p.minQty} ${p.unit}.`,
        );
      }
      if (p.category === "cake") hasCake = true;
      lines.push({ productId: p.id, name: p.name, price: p.price, qty: item.qty });
      total += p.price * item.qty;
    }
    if (hasCake && input.type !== "adv") {
      return badRequest("Cakes need Advance Booking – please choose it.");
    }

    // Advance booking: date required and at least leadDays ahead.
    const sRows = await db.select().from(settings);
    const sMap = new Map(sRows.map((r) => [r.key, r.value]));
    const leadDays = Math.max(0, parseInt(sMap.get("leadDays") ?? "2", 10) || 0);
    let neededDate: string | null = null;
    if (input.type === "adv") {
      if (!input.neededDate) return badRequest("Pick a booking date.");
      const min = new Date();
      min.setDate(min.getDate() + leadDays);
      const minStr = min.toISOString().slice(0, 10);
      if (input.neededDate < minStr) {
        return badRequest(`Please book at least ${leadDays} days ahead.`);
      }
      neededDate = input.neededDate;
    }

    const orderId = String(Date.now()).slice(-6);
    await db.insert(orders).values({
      id: orderId,
      customerName: input.name,
      phone: input.phone,
      address: input.address,
      type: input.type,
      neededDate,
      notes: input.notes ?? "",
      total,
      status: "New",
      mailSent: false,
    });
    await db.insert(orderItems).values(
      lines.map((l) => ({
        orderId,
        productId: l.productId,
        name: l.name,
        price: l.price,
        qty: l.qty,
      })),
    );

    // Order email (best-effort — a mail failure never loses the order).
    const orderEmail = "dumbmuku@gmail.com";
    const ownerEmail = "haanmoorad@gmail.com";
    let mailSent = false;
    if (orderEmail) {
      const orderEmailData = {
        orderId,
        name: input.name,
        phone: input.phone,
        address: input.address,
        type: input.type,
        neededDate,
        items: lines,
        total,
        notes: input.notes ?? "",
      };
      const ownerMailSent = await sendOrderEmail(ownerEmail, orderEmailData);
      const orderMailSent = await sendOrderEmail(orderEmail, orderEmailData);
      mailSent = ownerMailSent || orderMailSent;
      if (input.email) { const { sendCustomerEmail } = await import("@/lib/email"); await sendCustomerEmail(input.email, { orderId, name: input.name, phone: input.phone, address: input.address, type: input.type, neededDate, items: lines, total, notes: input.notes ?? "" }); }
      if (mailSent) {
        await db
          .update(orders)
          .set({ mailSent: true })
          .where(eq(orders.id, orderId));
      }
    }

    return json({ ok: true, orderId, total, mailSent }, 201);
  } catch {
    return serverError();
  }
}

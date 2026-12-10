import { Resend } from "resend";

export type OrderMailInput = {
  orderId: string;
  name: string;
  phone: string;
  address: string;
  type: "cod" | "adv";
  neededDate?: string | null;
  items: { name: string; qty: number; price: number }[];
  total: number;
  notes?: string;
};

/**
 * Sends the new-order email to the store owner's order email.
 * Returns true only when the provider accepted it.
 * - If RESEND_API_KEY or ORDER_EMAIL is not configured, returns false
 *   WITHOUT failing the order (the order is still saved in the admin panel).
 * - Never logs customer data; only the order id + provider result.
 */
export async function sendOrderEmail(
  to: string,
  order: OrderMailInput,
): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey || !to) return false;
  const from =
    process.env.EMAIL_FROM ?? "Mukuberry <orders@mukuberry.cv>";
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? "https://mukuberry.cv";
  const itemsHtml = order.items
    .map(
      (i) =>
        `<tr><td>${escapeHtml(i.name)}</td><td>${i.qty}</td><td>Rs. ${i.price}</td><td>Rs. ${i.qty * i.price}</td></tr>`,
    )
    .join("");
  const typeText =
    order.type === "cod"
      ? "Cash on Delivery"
      : `Advance booking${order.neededDate ? ` for ${escapeHtml(order.neededDate)}` : ""}`;
  try {
    const resend = new Resend(apiKey);
    const { error } = await resend.emails.send({
      from,
      to: [to],
      subject: `New Mukuberry order #${order.orderId} — Rs. ${order.total}`,
      html: `<h2>New Mukuberry order #${escapeHtml(order.orderId)}</h2>
<p><b>Name:</b> ${escapeHtml(order.name)}<br>
<b>Phone:</b> ${escapeHtml(order.phone)}<br>
<b>Address:</b> ${escapeHtml(order.address)}<br>
<b>Type:</b> ${typeText}<br>
<b>Notes:</b> ${escapeHtml(order.notes ?? "-")}</p>
<table border="1" cellpadding="6" cellspacing="0"><tr><th>Item</th><th>Qty</th><th>Price</th><th>Total</th></tr>${itemsHtml}</table>
<p><b>Total: Rs. ${order.total}</b></p>
<p>View it in the admin panel: ${escapeHtml(site)}/admin</p>`,
    });
    if (error) {
      console.error("order email failed for order", order.orderId, error.name);
      return false;
    }
    return true;
  } catch (err) {
    console.error("order email error for order", order.orderId);
    return false;
  }
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

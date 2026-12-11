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
    process.env.EMAIL_FROM ?? "Mukuberry <onboarding@resend.dev>";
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

function cuteWrap(title: string, body: string): string {
  return `<div style="background:#eef7ff;padding:24px;font-family:Arial,sans-serif;color:#23405a">
  <div style="max-width:520px;margin:auto;background:#ffffff;border-radius:24px;padding:28px;border:2px solid #cfe8f8">
    <div style="text-align:center"><img src="https://mukuberry.cv/logo-circle.png" width="84" height="84" style="border-radius:50%" alt="Mukuberry">
    <h1 style="color:#1d8fd1;margin:8px 0 2px;font-size:26px">Mukuberry</h1>
    <p style="color:#e56aa0;margin:0;font-weight:bold">Homemade · Freshly Baked · Made with Love</p></div>
    <h2 style="text-align:center;color:#23405a">${title}</h2>${body}
    <p style="text-align:center;color:#5b84a0;font-size:13px;margin-top:22px">Good Food, Good Mood<br><a href="https://mukuberry.cv" style="color:#1d8fd1">mukuberry.cv</a> · <a href="https://instagram.com/mukuberry" style="color:#e56aa0">@mukuberry</a></p>
  </div></div>`;
}

export async function sendCustomerEmail(to: string, order: OrderMailInput): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey || !to) return false;
  const rows = order.items.map((i) => `<tr><td style="padding:8px;border-bottom:1px solid #e3f2fd">${escapeHtml(i.name)}</td><td style="padding:8px;border-bottom:1px solid #e3f2fd">x${i.qty}</td><td style="padding:8px;border-bottom:1px solid #e3f2fd;text-align:right">Rs. ${i.qty * i.price}</td></tr>`).join("");
  try {
    const resend = new Resend(apiKey);
    const { error } = await resend.emails.send({
      from: process.env.EMAIL_FROM ?? "Mukuberry <onboarding@resend.dev>",
      replyTo: "mukuberry01@gmail.com",
      to: [to],
      subject: `Your Mukuberry order #${order.orderId} is received`,
      html: cuteWrap("Thank you, your order is received!", `
        <p>Hi ${escapeHtml(order.name)}, something sweet is coming your way. We will contact you on <b>${escapeHtml(order.phone)}</b> to confirm.</p>
        <table style="width:100%;border-collapse:collapse;background:#f4faff;border-radius:14px">${rows}
        <tr><td colspan="2" style="padding:10px;font-weight:bold">Total</td><td style="padding:10px;text-align:right;font-weight:bold;color:#1d8fd1">Rs. ${order.total}</td></tr></table>
        <p style="background:#fff0f7;border-radius:14px;padding:12px;text-align:center">Order <b>#${escapeHtml(order.orderId)}</b> · ${order.type === "cod" ? "Cash on Delivery" : "Advance Booking"}</p>
        <p style="text-align:center">Track your order: <a href="https://mukuberry.cv/track" style="color:#1d8fd1;font-weight:bold">mukuberry.cv/track</a></p>`),
    });
    return !error;
  } catch { return false; }
}

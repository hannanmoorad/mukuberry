import { asc } from "drizzle-orm";
import { getDb, hasDb } from "@/lib/db";
import { banners, products, settings, updates } from "@/lib/db/schema";
import { seedPublicPayload } from "@/lib/seed-data";
import { stripEmoji } from "@/lib/strip-emoji";
import { json, serverError } from "@/lib/api-helpers";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/** Public storefront data. No secrets, no admin data, no order data. */
export async function GET() {
  try {
    if (!hasDb()) return json(seedPublicPayload());
    const db = getDb();
    const [sRows, pRows, bRows, uRows] = await Promise.all([
      db.select().from(settings),
      db.select().from(products).orderBy(asc(products.sort)),
      db.select().from(banners).orderBy(asc(banners.sort)),
      db.select().from(updates).orderBy(asc(updates.date)),
    ]);
    // Allowlist only: private settings (e.g. orderEmail) must never leak.
    const PUBLIC_KEYS = new Set(["brand","tagline","heroTitle","heroText","note","about","phone","footerText","instagram","facebook","tiktok","youtube","guide","leadDays","whatsapp","links","address"]);
    const settingsObj: Record<string, string> = {};
    for (const r of sRows) if (PUBLIC_KEYS.has(r.key)) settingsObj[r.key] = stripEmoji(r.value);
    return json({
      settings: settingsObj,
      // Strip emojis server-side too, so a stored emoji in the live DB
      // (e.g. the old sparkle in the note setting) can never reach the storefront.
      products: pRows.map((p) => ({
        ...p,
        name: stripEmoji(p.name),
        description: stripEmoji(p.description),
      })),
      banners: bRows,
      updates: [...uRows].reverse().map((u) => ({
        ...u,
        kind: stripEmoji(u.kind),
        title: stripEmoji(u.title),
        text: stripEmoji(u.text),
      })),
    });
  } catch {
    return serverError();
  }
}

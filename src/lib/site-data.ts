import { asc } from "drizzle-orm";
import { getDb, hasDb } from "@/lib/db";
import { banners, products, settings, updates } from "@/lib/db/schema";
import { seedPublicPayload } from "@/lib/seed-data";
import { stripEmoji } from "@/lib/strip-emoji";

const PUBLIC_KEYS = new Set(["brand","tagline","heroTitle","heroText","note","about","phone","footerText","instagram","facebook","tiktok","youtube","guide","leadDays","whatsapp","links","address"]);

/** Server-only storefront data. No public API endpoint exposes this. */
export async function getSiteData() {
  if (!hasDb()) return seedPublicPayload();
  const db = getDb();
  const [sRows, pRows, bRows, uRows] = await Promise.all([
    db.select().from(settings),
    db.select().from(products).orderBy(asc(products.sort)),
    db.select().from(banners).orderBy(asc(banners.sort)),
    db.select().from(updates).orderBy(asc(updates.date)),
  ]);
  const settingsObj: Record<string, string> = {};
  for (const r of sRows) if (PUBLIC_KEYS.has(r.key)) settingsObj[r.key] = stripEmoji(r.value);
  return {
    settings: settingsObj,
    products: pRows.map((p) => ({ ...p, name: stripEmoji(p.name), description: stripEmoji(p.description) })),
    banners: bRows,
    updates: [...uRows].reverse().map((u) => ({ ...u, kind: stripEmoji(u.kind), title: stripEmoji(u.title), text: stripEmoji(u.text) })),
  };
}

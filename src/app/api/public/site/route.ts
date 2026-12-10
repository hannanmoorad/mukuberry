import { asc } from "drizzle-orm";
import { getDb, hasDb } from "@/lib/db";
import { banners, products, settings, updates } from "@/lib/db/schema";
import { seedPublicPayload } from "@/lib/seed-data";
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
    const settingsObj: Record<string, string> = {};
    for (const r of sRows) settingsObj[r.key] = r.value;
    return json({
      settings: settingsObj,
      products: pRows,
      banners: bRows,
      updates: [...uRows].reverse(),
    });
  } catch {
    return serverError();
  }
}

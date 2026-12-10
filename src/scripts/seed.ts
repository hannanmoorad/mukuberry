/**
 * Seed script — run once after `npm run db:push`:
 *   ADMIN_USERNAME=admin ADMIN_PASSWORD=<strong password> npm run seed
 *
 * - Inserts the original Mukuberry settings, 7 products and 1 update
 *   (only if the tables are empty — safe to re-run).
 * - Creates/updates the admin user with a BCRYPT-HASHED password.
 *   The plain password is read from the environment and never written
 *   to any file. If ADMIN_PASSWORD is missing, seeding stops.
 */
import "dotenv/config";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { getDb } from "../lib/db";
import { adminUsers, products, settings, updates } from "../lib/db/schema";
import { SEED_PRODUCTS, SEED_SETTINGS, SEED_UPDATES } from "../lib/seed-data";

async function main() {
  const username = process.env.ADMIN_USERNAME?.trim();
  const password = process.env.ADMIN_PASSWORD;
  if (!username || !password || password.length < 10) {
    console.error(
      "Set ADMIN_USERNAME and ADMIN_PASSWORD (min 10 chars) in .env.local before seeding.",
    );
    process.exit(1);
  }
  const db = getDb();

  const existingSettings = await db.select().from(settings).limit(1);
  if (existingSettings.length === 0) {
    await db.insert(settings).values(
      Object.entries(SEED_SETTINGS).map(([key, value]) => ({ key, value })),
    );
    console.log(`Seeded ${Object.keys(SEED_SETTINGS).length} settings`);
  } else {
    console.log("Settings already present — skipped");
  }

  const existingProducts = await db.select().from(products).limit(1);
  if (existingProducts.length === 0) {
    await db.insert(products).values(SEED_PRODUCTS);
    console.log(`Seeded ${SEED_PRODUCTS.length} products`);
  } else {
    console.log("Products already present — skipped");
  }

  const existingUpdates = await db.select().from(updates).limit(1);
  if (existingUpdates.length === 0) {
    await db.insert(updates).values(SEED_UPDATES);
    console.log(`Seeded ${SEED_UPDATES.length} update(s)`);
  } else {
    console.log("Updates already present — skipped");
  }

  const hash = await bcrypt.hash(password, 12);
  const existing = await db
    .select()
    .from(adminUsers)
    .where(eq(adminUsers.username, username))
    .limit(1);
  if (existing.length) {
    await db
      .update(adminUsers)
      .set({ passwordHash: hash })
      .where(eq(adminUsers.username, username));
    console.log(`Updated admin user "${username}" (password re-hashed)`);
  } else {
    await db.insert(adminUsers).values({ username, passwordHash: hash });
    console.log(`Created admin user "${username}"`);
  }
  console.log("Seed done. The plain password was NOT stored anywhere.");
}

main().catch((err) => {
  console.error("Seed failed:", err instanceof Error ? err.message : err);
  process.exit(1);
});

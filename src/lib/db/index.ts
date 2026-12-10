import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

let db: ReturnType<typeof drizzle<typeof schema>> | null = null;

/** Lazily create the Drizzle client so `next build` works without a DB. */
export function getDb() {
  if (!db) {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error("DATABASE_URL is not set");
    db = drizzle(neon(url), { schema });
  }
  return db;
}

/** True when the app is configured with a database (used by public API). */
export function hasDb(): boolean {
  return Boolean(process.env.DATABASE_URL);
}

import { asc, eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { products } from "@/lib/db/schema";
import { sameOrigin } from "@/lib/rate-limit";
import { productSchema } from "@/lib/validate";
import {
  adminOr401,
  badRequest,
  json,
  serverError,
  unauthorized,
} from "@/lib/api-helpers";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  const user = await adminOr401();
  if (typeof user !== "string") return user;
  try {
    const db = getDb();
    const rows = await db.select().from(products).orderBy(asc(products.sort));
    return json(rows);
  } catch {
    return serverError();
  }
}

export async function POST(req: Request) {
  const user = await adminOr401();
  if (typeof user !== "string") return user;
  try {
    if (!sameOrigin(req)) return unauthorized();
    const body = await req.json().catch(() => null);
    const parsed = productSchema.safeParse(body);
    if (!parsed.success) {
      return badRequest(parsed.error.issues[0]?.message ?? "Invalid product");
    }
    const db = getDb();
    const count = await db.select({ id: products.id }).from(products);
    const id = `p${Date.now()}`;
    const p = parsed.data;
    await db.insert(products).values({
      id,
      name: p.name,
      category: p.category,
      price: p.price,
      minQty: p.minQty,
      unit: p.unit,
      description: p.description,
      visible: p.visible,
      image: p.image ?? null,
      sort: count.length + 1,
    });
    return json({ ok: true, id }, 201);
  } catch {
    return serverError();
  }
}

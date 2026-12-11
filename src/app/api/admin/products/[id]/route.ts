import { eq } from "drizzle-orm";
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

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await adminOr401();
  if (typeof user !== "string") return user;
  try {
    if (!sameOrigin(req)) return unauthorized();
    const { id } = await params;
    const body = await req.json().catch(() => null);
    const parsed = productSchema.safeParse(body);
    if (!parsed.success) {
      return badRequest(parsed.error.issues[0]?.message ?? "Invalid product");
    }
    const p = parsed.data;
    const db = getDb();
    await db
      .update(products)
      .set({
        name: p.name,
        category: p.category,
        price: p.price,
        minQty: p.minQty,
        unit: p.unit,
        description: p.description,
        visible: p.visible,
        image: p.image ?? null,
        ...(p.sort !== undefined ? { sort: p.sort } : {}),
        updatedAt: new Date(),
      })
      .where(eq(products.id, id));
    return json({ ok: true });
  } catch {
    return serverError();
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await adminOr401();
  if (typeof user !== "string") return user;
  try {
    if (!sameOrigin(req)) return unauthorized();
    const { id } = await params;
    const db = getDb();
    await db.delete(products).where(eq(products.id, id));
    return json({ ok: true });
  } catch {
    return serverError();
  }
}

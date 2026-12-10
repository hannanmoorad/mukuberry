import { z } from "zod";
import {
  createSession,
  findAdmin,
  sessionCookieOptions,
  SESSION_TTL_SECONDS,
  verifyPassword,
} from "@/lib/auth";
import { clientIp, rateLimited, sameOrigin } from "@/lib/rate-limit";
import { badRequest, json, serverError, unauthorized } from "@/lib/api-helpers";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const loginSchema = z.object({
  username: z.string().trim().min(1).max(80),
  password: z.string().min(1).max(200),
});

/** Admin login. 5 attempts / 15 min per IP. Sets an httpOnly session cookie. */
export async function POST(req: Request) {
  try {
    const ip = clientIp(req);
    if (rateLimited(`login:${ip}`, 5, 15 * 60 * 1000)) {
      return json(
        { error: "Too many login attempts. Wait 15 minutes and try again." },
        429,
      );
    }
    if (!sameOrigin(req)) return unauthorized();
    const body = await req.json().catch(() => null);
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) return badRequest("Enter username and password.");

    const admin = await findAdmin(parsed.data.username);
    // Same generic error whether the user or the password is wrong.
    if (!admin) return unauthorized();
    const ok = await verifyPassword(parsed.data.password, admin.passwordHash);
    if (!ok) return unauthorized();

    const token = await createSession(admin.username);
    const res = json({ ok: true, username: admin.username });
    res.cookies.set("muku_session", token, sessionCookieOptions(SESSION_TTL_SECONDS));
    return res;
  } catch {
    return serverError();
  }
}

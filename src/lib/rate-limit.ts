/**
 * Tiny in-memory rate limiter (per key, sliding window).
 * Good enough for a small bakery on one Vercel region; for multi-instance
 * scale this would move to Upstash/Redis — see README.
 */
const hits = new Map<string, number[]>();

export function rateLimited(
  key: string,
  limit: number,
  windowMs: number,
): boolean {
  const now = Date.now();
  const list = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  list.push(now);
  hits.set(key, list);
  return list.length > limit;
}

export function clientIp(req: Request): string {
  const h = req.headers;
  const fwd = h.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return h.get("x-real-ip") ?? "unknown";
}

/**
 * CSRF guard for cookie-authenticated mutating requests: the request must
 * come from our own origin. Browser fetches from the site always send an
 * Origin header; cross-site forms do not match.
 */
export function sameOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  const host = req.headers.get("host");
  if (!origin || !host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

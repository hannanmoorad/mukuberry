# Mukuberry — Build Report (10 Dec 2026)

Built from `~/workspace/user/files/Mukuberry_kawaii.html` (single-file HTML,
74 KB). Read fully first; all data below was extracted from that file.

## Original file — what was in it (verified)

- Pastel lavender/sky bakery, Baloo 2 + Quicksand, logo as embedded base64 PNG
  (extracted to `public/logo.png`).
- 7 products, exact prices/minimums kept: Classic Brownie Rs 120 (min 6),
  Oreo Brownie Rs 150 (min 6), Nutella X Double Chocolate Brownie Rs 150
  (min 6), Brownie Pops Rs 150 (min 6), Brownie Bites Box Rs 300 (min 5),
  Chocolate Truffle Cake Rs 1200 (min 1), Choco Chip Cookies Rs 80 (min 4).
- COD + Advance Booking (cakes force advance, min 2 days lead, 50% advance),
  cart, favourites, banners, updates, How-it-works (4 steps), WhatsApp float.
- Settings: brand/tagline/hero/note/about/phone/footer, Instagram
  `instagram.com/mukuberry`, TikTok `@mukuberry01`, orderEmail **empty**,
  links Shop/Cart/Contact.
- **Security leak found: admin password hardcoded in the JS (`pw` field,
  1 occurrence). REMOVED — zero occurrences of it anywhere in the new
  source (verified by grep).** Orders went via FormSubmit only if an email
  was set (it was not). All data was in browser localStorage only.

## Stack chosen + why

**Next.js 16 + React 19 + TypeScript + Tailwind 4 + Drizzle ORM + Neon
Postgres + Resend, deployed on Vercel.**

- Same stack as KaseloPK, so Hannan's existing workflow applies.
- Vercel deploys Next.js with zero config and handles the custom domain
  + HTTPS automatically.
- Neon is free serverless Postgres that works from Vercel with one
  connection string.
- Resend sends order emails with one API key (free tier: 100/day).
- Cloudflare Workers + D1 was considered and rejected: it would need
  adapter changes for Next.js and has no simple email story.

## Files (in `~/workspace/mukuberry/`)

- `package.json`, `tsconfig.json`, `next.config.ts`, `postcss.config.mjs`,
  `drizzle.config.ts`, `.env.example`, `.gitignore`, `README.md`
- `public/logo.png` — logo extracted from the original HTML
- `src/app/layout.tsx`, `src/app/globals.css` — original CSS verbatim
  (same look), Google Fonts links
- `src/app/page.tsx` — storefront: home / shop / cart, hash routing,
  banner slider, favourites, theme toggle, checkout form
- `src/app/admin/page.tsx` — admin panel: login + Products / Banners /
  Site / Updates / Orders tabs + change password
- `src/app/api/public/site/route.ts` — public shop data (no secrets)
- `src/app/api/orders/route.ts` — checkout, server-validated
- `src/app/api/auth/{login,logout,me}/route.ts`
- `src/app/api/admin/{products,banners,updates,orders,settings,change-password}/route.ts`
- `src/lib/db/schema.ts` — settings, products, banners, updates, orders,
  order_items, admin_users
- `src/lib/db/index.ts`, `src/lib/seed-data.ts` (exact original seed),
  `src/lib/auth.ts`, `src/lib/email.ts`, `src/lib/validate.ts`,
  `src/lib/rate-limit.ts`, `src/lib/api-helpers.ts`
- `src/scripts/seed.ts` — seeds DB + creates admin user

## How admin login works

1. Seed once: `ADMIN_USERNAME=admin ADMIN_PASSWORD=<strong, min 10 chars>
   npm run seed` — the password is bcrypt-hashed (cost 12) into
   `admin_users`. The plain password is never stored in any file.
2. Admin opens `/admin`, logs in. On success the server sets an
   **httpOnly, SameSite=Lax session cookie** with a signed JWT (HS256,
   12-hour expiry). The password/token never appear in client JS, the
   console, or network responses.
3. Every admin API checks the session server-side (401 if missing).
4. Login is rate-limited: 5 attempts / 15 min per IP. Password can be
   changed from inside the admin panel (Site tab).
5. The old hardcoded password is gone and must NOT be reused.

## How order emails work

- New order → server validates + saves it → reads the order email from
  Site settings (admin-editable) or the `ORDER_EMAIL` env fallback →
  sends via Resend (`RESEND_API_KEY`, sender `EMAIL_FROM`).
- If email is not configured or sending fails, the order is still saved
  and shown in Admin → Orders with "Order email not sent" — nothing is
  lost. No customer data is written to logs.

## Checkout validation (server-side, never trusts the client)

- Product IDs re-read from the DB; unknown/hidden products rejected.
- Prices and total recomputed from DB prices; client prices ignored.
- Minimum quantity enforced per product (e.g. brownies min 6).
- Cake in cart forces Advance Booking; advance date must be ≥ lead days
  (default 2) ahead. Phone/name/address validated with Zod.

## Env vars needed

`DATABASE_URL`, `ADMIN_USERNAME` + `ADMIN_PASSWORD` (seed only),
`ADMIN_SESSION_SECRET` (min 32 chars), `RESEND_API_KEY`, `ORDER_EMAIL`,
`EMAIL_FROM`, `NEXT_PUBLIC_SITE_URL` — see `.env.example` (placeholders
only, never commit a filled `.env`).

## Deployment steps (exact — see README for detail)

1. On Hannan's PC: `git init` → commit → push to a new GitHub repo.
2. Vercel → import repo → add env vars → deploy.
3. `npm run db:push` (create tables) → seed admin user.
4. Vercel → Domains → add the domain → add Vercel's DNS records at the
   registrar → wait for propagation → open https://mukuberry.cv.

## Verification done here (10 Dec 2026)

- `npx tsc --noEmit` — clean, 0 errors.
- `npm run build` — passes; routes: `/` + `/admin` static, 17 API
  routes dynamic.
- Live smoke test (`next start`, no DB configured): `/api/public/site`
  returned the exact seed settings/products; `/` 200; `/admin` 200;
  `POST /api/orders` → clean 503 "database is not set up"; login
  without DB → generic 500 with no leak; `/api/admin/products`
  without login → 401.
- Grep: 0 occurrences of the old hardcoded password in source.
- **NOT tested here (needs Hannan's accounts):** real Neon DB checkout
  end-to-end, Resend email delivery, Vercel deploy, domain/DNS. These
  are the first checks after deploy.

## What still needs Hannan

1. **Order email address** — which inbox gets new orders.
2. **New admin password** — strong, min 10 chars, for the seed step.
3. **Resend API key** — free account at resend.com.
4. **Neon database** — free project at neon.tech, connection string.
5. **Domain spelling + registrar/DNS access** — ⚠️ **FLAGGED, NOT
   ASSUMED:** Hannan said `mukuberi.cv` in voice, but the brand/file
   spelling is `mukuberry` (double-r, double-y). The project defaults
   to **mukuberry.cv** (EMAIL_FROM, NEXT_PUBLIC_SITE_URL, Vercel
   domain). Confirm which spelling was actually bought before adding
   it in Vercel; if it is `mukuberi.cv`, use that everywhere instead.
6. **GitHub repo** — create + push from his PC. NOT pushed/deployed by
   me — build only, as instructed.

## Notes / limits

- Product/banner images are stored as data URLs in the DB (same as the
  original file's approach, resized client-side: 480px products,
  1400px banners). Fine for a small bakery; move to object storage
  (e.g. Cloudflare R2) if images grow large.
- Rate limiting is in-memory (single instance). Fine on Vercel for
  this size; move to Upstash Redis if traffic grows.
- Cart + favourites stay in the browser's localStorage (as before) —
  only the order itself is server-side, which is the correct split.

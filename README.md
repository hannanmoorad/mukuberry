# Mukuberry — Homemade Brownies, Cakes & Cookies

A proper full-stack bakery store. Same pastel lavender/pink/sky look, same
products and prices as the original single-file HTML — but with a real
backend: database, server-validated checkout, order emails, and a secure
admin panel.

**Stack: Next.js 16 + React 19 + TypeScript + Tailwind 4 + Drizzle ORM +
Neon Postgres + Resend (email). Deployed on Vercel.**
Why this stack: it is the same stack as KaseloPK (so Hannan's existing
workflow applies), Vercel deploys Next.js with zero config, Neon is a free
serverless Postgres that works from Vercel, and Resend sends the order
emails with one API key. Cloudflare Workers + D1 was considered, but it
would need adapter changes for Next.js and D1 has no free email story —
Vercel + Neon is the simpler, proven path here.

## What the old file did wrong (fixed here)

- Admin password was **hardcoded in the JavaScript** (`pw: 'muku123'`) —
  anyone opening View Source / DevTools could see it. **Removed.**
  The admin password is now a bcrypt hash in the database only.
- All data lived in `localStorage` — orders on one phone were invisible
  everywhere else, and a cleared browser wiped the shop. Now everything
  lives in Postgres.
- Checkout trusted the browser's prices — anyone could change a price in
  DevTools and order at Rs. 1. Now the server re-reads prices from the
  database and recomputes the total.
- Order email only worked if an email was pasted into the code (it was
  empty). Now the order email is a setting in the admin panel, sent via
  Resend on every new order.

## Features

- Storefront: home (banner slider or hero), Shop by category, favourites,
  cart, COD + Advance Booking (cakes force advance, min 2 days lead),
  How-it-works modal, updates, WhatsApp float, light/dark theme.
- Checkout (server-side): min-quantity enforced, cake → advance only,
  date ≥ lead days, total recomputed from DB prices.
- Order email on every new order (Resend) to the admin-set order email.
- Admin (`/admin`): login, products CRUD, banners CRUD + reorder, site
  settings (all text/links + order email), updates CRUD, orders
  (New/Confirmed/Delivered/Cancelled) + delete, change password.
- Security: bcrypt-hashed admin password, JWT session in an httpOnly
  cookie (12 h), login rate limit (5 tries / 15 min), order rate limit,
  same-origin CSRF check on mutating requests, Zod validation everywhere,
  no secrets in client code, no customer data in console logs.

## Quick start (local)

```bash
cd mukuberry
cp .env.example .env.local   # fill in DATABASE_URL + secrets (see below)
npm install
npm run db:push              # create tables in Neon
ADMIN_USERNAME=admin ADMIN_PASSWORD=<strong password, min 10 chars> npm run seed
npm run dev                  # http://localhost:3000
```

Admin: http://localhost:3000/admin — log in with the username/password
you seeded with. Then go to **Site settings → Order email** and set the
email that should receive new orders.

## Environment variables

| Variable | Where | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | Neon → Connection string | Postgres connection (required) |
| `ADMIN_USERNAME` / `ADMIN_PASSWORD` | you choose | Seed script only — creates the admin user (hashed) |
| `ADMIN_SESSION_SECRET` | random, min 32 chars | Signs admin session JWTs |
| `RESEND_API_KEY` | resend.com → API Keys | Sends order emails (free tier OK) |
| `ORDER_EMAIL` | the bakery's inbox | Fallback order email; admin can change it in Site settings |
| `EMAIL_FROM` | e.g. `Mukuberry <orders@mukuberry.cv>` | Sender shown on order emails |
| `NEXT_PUBLIC_SITE_URL` | e.g. `https://mukuberry.cv` | Used in order email links |

## Push to GitHub (on Hannan's PC)

```bash
cd mukuberry
git init
git add .
git commit -m "Mukuberry bakery — full backend (Next.js + Neon + Resend)"
git branch -M main
git remote add origin https://github.com/<owner>/mukuberry.git
git push -u origin main
```

> `.env` / `.env.local` are git-ignored — secrets never go to GitHub.

## Deploy on Vercel + connect the domain

1. Vercel → **Add New → Project** → Import the `mukuberry` GitHub repo.
2. Framework: Next.js (auto-detected). No build changes needed.
3. **Settings → Environment Variables** — add every variable from
   `.env.example` (DATABASE_URL, ADMIN_SESSION_SECRET, RESEND_API_KEY,
   ORDER_EMAIL, EMAIL_FROM, NEXT_PUBLIC_SITE_URL). Deploy.
4. In the live Vercel project: `npm run db:push` against the Neon DB
   (or run it once locally with the same DATABASE_URL), then seed the
   admin user (see Quick start).
5. **Vercel → Settings → Domains → Add** `mukuberry.cv` (see note below
   on the spelling). Vercel shows the DNS records to add.
6. At the domain registrar (where the domain was bought): add the A
   record `76.76.21.21` and the CNAME `www → cname.vercel-dns.com`
   (or the exact records Vercel shows). Wait for DNS to propagate
   (minutes to a few hours), then open https://mukuberry.cv.

> **Domain spelling — NOT assumed:** Hannan said the domain is
> `mukuberi.cv` in voice, but the file/brand spelling is `mukuberry`
> (double-r, double-y). The project defaults to **mukuberry.cv**.
> Confirm which spelling was actually bought before adding it in
> Vercel — if it is `mukuberi.cv`, use that everywhere instead
> (EMAIL_FROM, NEXT_PUBLIC_SITE_URL, Vercel domain).

## Order emails

- Set the inbox in Admin → Site settings → **Order email** (or
  `ORDER_EMAIL` env as fallback).
- Resend free tier: 100 emails/day, 3,000/month — plenty for a bakery.
  Verify the sender domain in Resend (or use Resend's onboarding
  sender while testing; unverified senders can only mail the account
  owner).
- If email is not configured, orders still save and appear in
  Admin → Orders with "Order email not sent" — nothing is lost.

## Project structure

```
src/app/page.tsx            Storefront (home / shop / cart, hash routing)
src/app/admin/page.tsx      Admin panel (login + 5 tabs + change password)
src/app/layout.tsx          Fonts (Baloo 2 + Quicksand), metadata
src/app/globals.css         Original Mukuberry CSS, unchanged look
src/app/api/public/site/    Public shop data (settings/products/banners/updates)
src/app/api/orders/         Checkout — server-validated, sends order email
src/app/api/auth/           login / logout / me
src/app/api/admin/          products, banners, updates, orders, settings, change-password
src/lib/db/schema.ts        Drizzle tables (settings/products/banners/updates/orders/...)
src/lib/db/index.ts         Neon/Drizzle client (lazy, build-safe)
src/lib/seed-data.ts        Exact seed data from the original HTML
src/lib/auth.ts             bcrypt + JWT session (httpOnly cookie, 12 h)
src/lib/email.ts            Resend order email
src/lib/validate.ts         Zod schemas for every input
src/lib/rate-limit.ts       In-memory rate limit + same-origin CSRF check
src/scripts/seed.ts         Seeds DB + creates admin user (hashed password)
public/logo.png             Bakery logo (extracted from the original HTML)
```

## Still needs Hannan (before go-live)

1. **Order email address** — which inbox gets new orders.
2. **New admin password** — pick a strong one for the seed step (the
   old hardcoded password is gone and must NOT be reused).
3. **Resend API key** — free account at resend.com.
4. **Neon database** — free project at neon.tech, connection string.
5. **Domain spelling + registrar/DNS access** — `mukuberry.cv` or
   `mukuberi.cv`? Add Vercel's DNS records at the registrar.
6. **GitHub repo** — create it and push from his PC (see above).

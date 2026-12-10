# Mukuberry — Emoji / Icon / Landing Fix Report (11 Dec 2026)

Fixes Hannan's three complaints, verified live at https://mukuberry.cv.
Build only — NOT pushed to GitHub, NOT deployed. The browser task on
Hannan's PC does the push/deploy next.

## 1. Emojis removed — ZERO left

Verified with a Python scan over all of `src/` for the emoji ranges
(U+1F000–U+1FFFF, U+2600–U+27BF, U+2B00–U+2BFF, U+FE0F, U+200D):
**0 hits after the fix** (was 17). `npx tsc --noEmit` clean, `npm run build`
passes (17 API routes, `/` + `/admin`).

Every emoji removed (file:line = line in the file BEFORE the fix):

| File | Line | Emoji | Replaced with |
| --- | --- | --- | --- |
| `src/app/page.tsx` | 291 | 🛍️ in "Our Shop 🛍️" | removed — bag SVG icon was already there |
| `src/app/page.tsx` | 333 | 🎀 in "Shop now 🎀" | removed — bag SVG icon was already there |
| `src/app/page.tsx` | 364 | → in "View rules →" | chevron-right SVG icon (new `chev` icon) |
| `src/app/page.tsx` | 401 | 📞 before phone number | removed — phone SVG icon was already there |
| `src/app/admin/page.tsx` | 167, 186 | ✓ in "Saved ✓" (×2) | plain "Saved" |
| `src/app/admin/page.tsx` | 197 | ✓ in "Banner added ✓" | plain "Banner added" |
| `src/app/admin/page.tsx` | 214 | ✓ in "Added ✓" | plain "Added" |
| `src/app/admin/page.tsx` | 230 | ✓ in "Password changed ✓" | plain "Password changed" |
| `src/app/admin/page.tsx` | 242 | 🔒 "Admin login" | lock SVG icon (new) |
| `src/app/admin/page.tsx` | 252 | ← "Back to shop" | chevron-left SVG icon (new) |
| `src/app/admin/page.tsx` | 261 | ⚙️ "Admin panel" | sliders SVG icon (new) |
| `src/app/admin/page.tsx` | 304 | 🚫 hidden product | ban SVG icon (new) |
| `src/app/admin/page.tsx` | 333–334 | ↑ ↓ banner move buttons | chevron-up / chevron-down SVG icons (new) |
| `src/app/admin/page.tsx` | 405 | 📝 order notes | note SVG icon |
| `src/app/admin/page.tsx` | 407 | ✓ in "Order email sent ✓" | plain "Order email sent" |
| `src/lib/seed-data.ts` | 15 | ✨ in note "✨ Something new is baking…" | removed from seed |
| `src/app/globals.css` | 62 | ✿ (U+273F dingbat) in `h2::before` | rule deleted entirely |

Kept deliberately (not emojis): `©` in the footer copyright line
("© 2026 Mukuberry") — a plain text copyright symbol, not an emoji.

### So a stored emoji can never come back

New shared helper `src/lib/strip-emoji.ts` (`stripEmoji()`) strips the
emoji ranges from any text at render time. It is applied in three places:

1. **Server, public API** (`src/app/api/public/site/route.ts`) — settings,
   product names/descriptions and updates are stripped before the JSON is
   sent. This fixes the live DB, which still holds the old "✨" note —
   no DB change needed, nothing is written to the DB.
2. **Client storefront** (`src/app/page.tsx`) — `esc()` now runs
   `stripEmoji()` on every rendered string.
3. **Admin panel** (`src/app/admin/page.tsx`) — product names, update
   titles, customer names/addresses, order notes and item names are
   stripped when displayed.
4. **Seed fallback** (`src/lib/seed-data.ts` `seedPublicPayload()`) —
   strips seed values too, so a fresh seed is emoji-free.

## 2. Icon alignment fix (desktop header / buttons)

Root cause: inline SVGs sat on the text baseline (`vertical-align:
-.18em`), so the Cart / bag icon floated ABOVE its label.
Fix in `src/app/globals.css`:

- `nav a` and `.b` (buttons) are now `display: inline-flex;
  align-items: center; gap: 6px` with `svg { flex: none;
  vertical-align: middle }` — icon and label share one centred row.
- Same treatment for `h2` headings with icons, `footer p` (phone line),
  `.sc .more` ("View rules" + chevron), `.hp` pills, sheet list rows
  and the heart button.
- `.ic` changed to `vertical-align: middle; flex: none`.

This fixes the Cart icon in the header, the bag icon on "Shop now",
and every other icon+text pair the same way — no emoji used as a
workaround anywhere.

## 3. Faster load + better landing page

- **Loading skeleton** (`src/app/page.tsx`): while `/api/public/site`
  fetches, the page now renders the real shell immediately — header with
  logo/nav, shimmer hero, category tiles and product-card skeletons —
  instead of a blank "Loading Mukuberry…" box. The skeleton is also in
  the prerendered HTML, so first paint is instant.
- **Fonts** (`src/app/layout.tsx`): added `preconnect` to
  `fonts.googleapis.com` and `fonts.gstatic.com` (display=swap was
  already in the font URL).
- **Animations — pure CSS only, no JS libs, no layout shift**
  (`src/app/globals.css`): hero fade/slide-in, gentle hero-image float,
  staggered product-card entrance (0–0.35s delays), tile/step entrance,
  banner crossfade on images, button hover lift. `animation-fill-mode:
  backwards` on cards/tiles so the hover lift still works after the
  entrance ends. Everything is disabled under
  `prefers-reduced-motion: reduce`.
- Same pastel lavender/pink/sky colours and Baloo 2 / Quicksand fonts —
  nothing about the look changed except the fixes above.
- Checkout and admin APIs untouched.

## Verification done here (11 Dec 2026)

- Python emoji scan of `src/`: **0 hits**.
- `npx tsc --noEmit`: clean, 0 errors.
- `npm run build`: passes (routes `/`, `/admin`, 17 API routes).
- Smoke test (`next start`, no DB): prerendered homepage contains the
  skeleton (`skel-hero`, "Loading Mukuberry…"); `/api/public/site`
  returns the note as "Something new is baking – Brownie Pops are
  here!" with no emoji; rendered HTML + API JSON both scan 0 emojis.
- Product names/prices unchanged (7 products, same Rs. 80–1200).
- No secrets, env vars or live DB touched.

## How to verify live (after push/deploy)

1. Open https://mukuberry.cv — hero, cards and header appear at once
   (skeleton first, then content); no blank wait.
2. Desktop header: Cart icon sits BESIDE "Cart", not above it; "Shop
   now" bag icon sits beside the text.
3. Search the page (View Source / DevTools) for any emoji — none.
   Top strip reads "Something new is baking – Brownie Pops are here!"
   with no sparkle.
4. Admin at https://www.mukuberry.cv/admin — login heading shows a
   lock icon, panel heading a sliders icon, hidden products a ban icon,
   order notes a note icon; no emojis anywhere.
5. Animations: hero slides in, cards stagger in, buttons lift on hover;
   turn on "Reduce motion" in the OS and they stop.

## Push/deploy (browser task on Hannan's PC)

Local commit: "Remove all emojis, fix icon alignment, faster landing
with animations". Push this repo to
https://github.com/hannanmoorad/mukuberry (main) and let Vercel deploy.
No env changes needed. Note: this local repo's history is at 2dcc590 —
the earlier bed0888 commit lives in the cloud Codespace, not here; the
push should reconcile with the remote main before deploying.

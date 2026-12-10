# Mukuberry — Admin Panel Rebuild Report (11 Dec 2026)

Rebuilt `/admin` to the ZZ Accessories admin **layout/structure**, in
Mukuberry's own pastel theme. Build only — NOT pushed, NOT deployed.
The browser task on Hannan's PC does the push/deploy next.

## What changed

Files: `src/app/admin/page.tsx` (full rewrite), `src/app/globals.css`
(new `.adm` section appended, ~160 lines). No API route, schema, seed
or storefront file was touched.

### ZZ elements copied (layout/structure only)
- Fixed white left sidebar (~260px, rounded, soft shadow) on a pale
  page background. Brand mark + name + "ADMIN STUDIO" small grey
  letterspaced text underneath.
- Sidebar menu grouped with tiny grey uppercase group labels:
  Overview (Dashboard), Sales (Orders), Catalogue (Products),
  Online store (Banners, Updates), Operations (Settings, Change
  password). Active item = coloured text on pale tint + left-edge bar.
  Sidebar footer = green dot + "API connected" + collapse button
  (collapses to a slim icon rail on desktop; hamburger + slide-in
  drawer on mobile).
- Top bar = separate white rounded pill bar: hamburger, breadcrumb
  "MUKUBERRY / [current page]", "View store" link, avatar circle "A"
  with "Admin" bold / username grey, logout button.
- Page headers: small grey uppercase eyebrow, big bold H1, grey
  subtitle, action button top-right.
- Cards: white, rounded ~22px, soft shadow, generous padding.
  Stat cards with a faint oversized quarter-circle outline
  bottom-right; first stat card (Orders) solid accent with white text.
- Buttons: primary = accent, white bold text, rounded ~12px;
  secondary = white with light-grey border.
- Tables: inside a white rounded card, small grey uppercase header
  row, thin row dividers, checkbox first column, bold main value +
  smaller grey text beneath, coloured status pills (green Delivered,
  blue Confirmed, amber New, grey Cancelled; green Active / amber
  Hidden for products).
- Forms: white inputs, light-grey borders, rounded corners, grey
  helper text under fields.

### Adapted to Mukuberry (NOT ZZ)
- Theme: pastel lavender/pink/sky, Baloo 2 + Quicksand, accent =
  existing `--pri2` lavender-purple (`#6c5ce0`) and `--pri`
  (`#a79af3`). No ZZ red `#d71920`, no yellow, no "ZZ" anywhere
  visible (the only "ZZ" strings are code comments documenting
  provenance). No emojis anywhere — SVG line icons only (new icons:
  grid, cart, box, image, megaphone, key, logout, menu, x, eye,
  eyeOff, external, brownie, cake, cookie; existing lock/sliders/ban/
  note/chev icons kept).
- All admin CSS is scoped under `.adm` — the storefront is untouched.

## Sections — real data only
- **Dashboard** (new, default tab): stat cards computed live from
  real orders/products — total orders, new orders, gross sales Rs
  (excl. cancelled), average order value — plus a Today strip (orders
  + sales today), order pipeline counts by status
  (New/Confirmed/Delivered/Cancelled) with bars, and the 5 most
  recent orders with a "View all orders" link.
- **Orders**: table (order id, customer name+phone, placed date,
  payment type, status dropdown, total) + expandable Details
  (address, items, notes, email-sent state, delete). Status change
  uses the existing PATCH `/api/admin/orders/[id]`.
- **Products**: add/edit form (same fields as before) + table
  (thumbnail or category icon, name+description, category, price,
  min qty, status pill). New: per-row eye icon toggles visibility
  (PUT with `visible` flipped), Edit, two-step Delete. Row
  checkboxes select rows (count shown); no bulk action is faked.
- **Banners**: add form (same image resize + link) + list with
  move up/down + delete. Same POST/PATCH/DELETE calls.
- **Updates**: add form + list with delete. Same calls.
- **Settings**: every existing settings field (brand, tagline, hero,
  note, about, phone, footer, order email, Instagram/Facebook/
  TikTok/WhatsApp/YouTube, guide, lead days, footer links). Same PUT.
- **Change password**: now its own menu item (was inside Settings).
  Same POST `/api/admin/change-password`, min 10 chars.
- **Login**: same behaviour (username admin, bcrypt, 12h session,
  5-try lock) — restyled card with logo, lock icon, "ADMIN STUDIO".
- NOT included (no Mukuberry data behind them): Customers,
  Discounts, Reviews, Analytics, Courier, Media library, Users &
  roles. No fake stats, reviews or notifications anywhere.

## Verification done here (11 Dec 2026)
- `npx tsc --noEmit`: clean, 0 errors.
- `npm run build`: passes (routes `/`, `/admin`, 17 API routes).
- Smoke test (`next start`, no DB): `/admin` prerendered HTML
  contains the new login shell (`adm-login-card`, "Loading…"
  checking state); homepage still renders with skeleton
  (`skel-hero`) — storefront unaffected. Logged-in layout verified
  in the built client bundle: it contains "ADMIN STUDIO",
  "Order pipeline", "Gross sales", "Change password",
  "API connected", "View store", "Recent orders", and the
  `.adm-side` / `.adm-stat` CSS is in the built stylesheet.
  Full logged-in screens need a real admin session, so verify live
  after deploy (see below).
- Emoji scan of the new admin page: 0 hits. No secrets, env vars
  or live DB touched.

## How to verify live (after push/deploy)
1. Open https://www.mukuberry.cv/admin — login card with logo +
   "ADMIN STUDIO" + lock icon; log in as admin.
2. Sidebar on the left with the 5 groups; Dashboard shows real
   numbers (3 test orders in the DB: #137185/#208325/#413895).
3. Orders table: status dropdown changes status; Details expands.
4. Products table: eye icon hides/shows a product; Edit/Delete work.
5. Banners / Updates / Settings / Change password all work as before.
6. Mobile (~390px): hamburger opens the sidebar drawer; top bar
   stays a pill; tables scroll sideways.

## Push/deploy (browser task on Hannan's PC)
Local commits on master: `05c774b` (emoji/icon/loading fix) →
`22a4e6a` (Facebook link) → `e41f556` (Facebook handle) → this
commit "Rebuild admin panel ZZ-style in Mukuberry theme". Reconcile
local master with remote main (bed0888-based, merged as 116aea6 last
time) before pushing — same merge-via-PR approach as the emoji fix,
fix files win. No env changes needed.

## Sidebar layout defect — fixed 11 Dec 2026 (02:50 PKT)

Defect (verified live on https://mukuberry.cv/admin, desktop 1341x794): with the sidebar expanded (default on load), its navigation groups rendered as a HORIZONTAL ROW instead of a vertical stack — Catalogue / Online store / Operations spilled out of the sidebar and covered the first stat-card row (Orders / New orders). Collapsing the sidebar gave a clean dashboard; re-opening left stray nav icons over the Orders card. Root cause: the global storefront rule `nav{display:flex}` (flex row) leaked into the admin sidebar's <nav class="adm-nav">, because `.adm-nav` never set `display` — so the nav groups laid out side-by-side horizontally. Fix (globals.css only, no markup/API/theme change): `.adm .adm-nav` is now explicitly `display:flex;flex-direction:column;width:100%;align-items:stretch` with `margin:0` (overriding the global nav rule), `.adm .adm-group` is `display:flex;flex-direction:column;width:100%;align-items:stretch`, nav-item labels get ellipsis overflow, and `.adm-side` gets `overflow-x:hidden`. Collapse/expand toggle and mobile slide-in drawer logic are untouched and still work (collapsed = slim icon rail, mobile = drawer). Verified: `npx tsc --noEmit` clean, `npm run build` passes, and the built stylesheet contains `.adm .adm-nav{...display:flex;flex-direction:column...}` and `.adm .adm-group{...display:flex;flex-direction:column...}`; `/admin` smoke test serves the login card and `/` serves 200. Logged-in sidebar stacking must still be confirmed live after deploy.

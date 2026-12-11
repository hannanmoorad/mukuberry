import { stripEmoji } from "@/lib/strip-emoji";

/**
 * Seed data — copied EXACTLY from the original single-file Mukuberry HTML
 * (seed() function). Prices, minimums, descriptions and settings are
 * unchanged, so the new app looks and sells identically to the old one.
 * The old hardcoded admin password is deliberately NOT here — the admin
 * password now lives only as a bcrypt hash in the database (see seed.ts).
 * Emojis were removed from the seed (11 Dec 2026) — the site is emoji-free.
 */

export const SEED_SETTINGS: Record<string, string> = {
  brand: "Mukuberry",
  tagline: "Homemade · Freshly Baked · Made with Love",
  heroTitle: "Sweet Treats, Happier Days",
  heroText:
    "Fudgy brownies, dreamy cakes & cosy cookies, baked fresh at home just for you.",
  note: "Something new is baking – Brownie Pops are here!",
  about:
    "Mukuberry is a small homemade bakery. Every order is baked fresh with real ingredients and a lot of love. Perfect for gifting, birthdays and mood boosters.",
  phone: "",
  footerText: "© 2026 Mukuberry · Good Food, Good Mood",
  instagram: "https://instagram.com/mukuberry",
  facebook: "https://facebook.com/people/Mukuberry/61597137553644/",
  tiktok: "https://www.tiktok.com/@mukuberry01",
  orderEmail: "",
  guide: [
    "Pick your treats|Open the Shop and add the brownies, cakes or cookies you love.|Every item has a minimum quantity, shown on its card.|Your cart starts from that minimum. Going below it removes the item.|Tap the heart to mark your favourites.|Check the cart total before you order.",
    "Choose how to order|Cash on Delivery for ready items, Advance Booking for cakes and special orders.|Cakes are made to order, so Advance Booking is compulsory.|Book at least 2 days before the date you need.|A 50% advance confirms your slot. The rest is paid on delivery.|First come, first served: slots are given in the order advances are received.|Brownies and cookies can be ordered on Cash on Delivery.",
    "Place your order|Fill in your details in the cart and tap Place order.|Give your correct name, phone number and full address.|Write the cake message, flavour wishes or allergies in Notes.|Your order is confirmed only after we contact you.|For changes or cancellation, contact us before baking starts.",
    "We bake fresh and deliver|Your treats are baked after confirmation and delivered to you.|Everything is baked fresh, nothing is pre-packed for days.|Please keep your phone on during delivery.|Check your order when it arrives.|Keep cakes in the fridge and enjoy them fresh.",
  ].join("\n"),
  leadDays: "2",
  whatsapp: "",
  youtube: "",
  links: "Shop|#shop\nCart|#cart\nContact us|#home",
};

export const SEED_PRODUCTS = [
  { id: "p1", name: "Classic Brownie", category: "brownie", price: 120, minQty: 6, unit: "pcs", description: "Rich & fudgy", visible: true, sort: 1 },
  { id: "p2", name: "Oreo Brownie", category: "brownie", price: 150, minQty: 6, unit: "pcs", description: "For Oreo lovers", visible: true, sort: 2 },
  { id: "p3", name: "Nutella X Double Chocolate Brownie", category: "brownie", price: 150, minQty: 6, unit: "pcs", description: "Double chocolate", visible: true, sort: 3 },
  { id: "p4", name: "Brownie Pops", category: "brownie", price: 150, minQty: 6, unit: "pcs", description: "Little bites of happiness", visible: true, sort: 4 },
  { id: "p5", name: "Brownie Bites Box", category: "brownie", price: 300, minQty: 5, unit: "boxes", description: "With white & chocolate dip", visible: true, sort: 5 },
  { id: "p6", name: "Chocolate Truffle Cake", category: "cake", price: 1200, minQty: 1, unit: "pc", description: "Sample – edit in admin", visible: true, sort: 6 },
  { id: "p7", name: "Choco Chip Cookies", category: "cookie", price: 80, minQty: 4, unit: "pcs", description: "Sample – edit in admin", visible: true, sort: 7 },
];

export const SEED_UPDATES = [
  {
    id: "u1",
    kind: "Update",
    title: "Brownie Pops launched",
    text: "Cutest fudgy brownies on a stick, min. 6 pcs.",
    date: "2026-10-07",
  },
];

/** Public fallback used ONLY when no DATABASE_URL is configured (dev preview). */
export function seedPublicPayload() {
  const settings: Record<string, string> = {};
  for (const [k, v] of Object.entries(SEED_SETTINGS)) if (k !== "orderEmail") settings[k] = stripEmoji(v);
  return {
    settings,
    products: SEED_PRODUCTS.map((p) => ({
      ...p,
      name: stripEmoji(p.name),
      description: stripEmoji(p.description),
      image: null as string | null,
    })),
    banners: [] as { id: string; image: string; link: string; sort: number }[],
    updates: SEED_UPDATES.map((u) => ({
      ...u,
      kind: stripEmoji(u.kind),
      title: stripEmoji(u.title),
      text: stripEmoji(u.text),
    })),
  };
}

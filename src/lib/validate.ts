import { z } from "zod";

export const CATEGORIES = ["brownie", "cake", "cookie"] as const;
export const ORDER_STATUSES = [
  "New",
  "Confirmed",
  "Delivered",
  "Cancelled",
] as const;

const safeText = (max: number) =>
  z.string().trim().min(1).max(max);

export const productSchema = z.object({
  name: safeText(120),
  category: z.enum(CATEGORIES),
  price: z.number().int().min(1).max(100000),
  minQty: z.number().int().min(1).max(100),
  unit: safeText(20),
  description: z.string().trim().max(300),
  visible: z.boolean(),
  image: z
    .string()
    .max(2_000_000)
    .optional()
    .nullable()
    .refine(
      (v) => !v || v.startsWith("data:image/"),
      "image must be a data URL",
    ),
  sort: z.number().int().min(0).max(10000).optional(),
});

export const bannerSchema = z.object({
  image: z
    .string()
    .max(2_000_000)
    .refine((v) => v.startsWith("data:image/"), "image must be a data URL"),
  link: z.string().trim().max(500),
});

export const updateSchema = z.object({
  kind: z.enum(["Update", "Event"]),
  title: safeText(200),
  text: z.string().trim().max(1000),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "date must be YYYY-MM-DD"),
});

export const settingsSchema = z.object({
  brand: safeText(80),
  tagline: z.string().trim().max(200),
  heroTitle: z.string().trim().max(200),
  heroText: z.string().trim().max(500),
  note: z.string().trim().max(300),
  about: z.string().trim().max(2000),
  phone: z.string().trim().max(40),
  footerText: z.string().trim().max(300),
  orderEmail: z
    .string()
    .trim()
    .max(120)
    .refine((v) => v === "" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), "invalid email"),
  instagram: z.string().trim().max(300),
  facebook: z.string().trim().max(300),
  tiktok: z.string().trim().max(300),
  whatsapp: z.string().trim().max(40),
  youtube: z.string().trim().max(300),
  guide: z.string().trim().max(8000),
  leadDays: z.string().regex(/^\d{1,2}$/, "leadDays must be a number"),
  links: z.string().trim().max(2000),
});

/** Checkout — prices are NEVER taken from the client; they are re-read
 *  from the database and the total is recomputed server-side. */
export const orderSchema = z.object({
  name: safeText(80),
  phone: z
    .string()
    .trim()
    .min(10)
    .max(15)
    .refine((v) => /^\+?\d[\d\s-]{8,}$/.test(v), "invalid phone number"),
  address: safeText(300),
  type: z.enum(["cod", "adv"]),
  neededDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional()
    .nullable(),
  notes: z.string().trim().max(500).optional().default(""),
  email: z.string().trim().email().max(120).optional().or(z.literal("")),
  items: z
    .array(
      z.object({
        productId: z.string().trim().min(1).max(40),
        qty: z.number().int().min(1).max(100),
      }),
    )
    .min(1)
    .max(20),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(10).max(128),
});

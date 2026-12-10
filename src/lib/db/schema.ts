import {
  boolean,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

/** Site settings — one row per key (mirrors the old single-file FLD list). */
export const settings = pgTable("settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull().default(""),
});

export const products = pgTable("products", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  category: text("category").notNull(), // brownie | cake | cookie
  price: integer("price").notNull(), // Rs, whole rupees
  minQty: integer("min_qty").notNull().default(1),
  unit: text("unit").notNull().default("pcs"),
  description: text("description").notNull().default(""),
  visible: boolean("visible").notNull().default(true),
  image: text("image"), // data URL (JPEG, resized client-side before upload)
  sort: integer("sort").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const banners = pgTable("banners", {
  id: text("id").primaryKey(),
  image: text("image").notNull(), // data URL
  link: text("link").notNull().default(""),
  sort: integer("sort").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const updates = pgTable("updates", {
  id: text("id").primaryKey(),
  kind: text("kind").notNull().default("Update"), // Update | Event
  title: text("title").notNull(),
  text: text("text").notNull().default(""),
  date: text("date").notNull(), // YYYY-MM-DD
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const orders = pgTable("orders", {
  id: text("id").primaryKey(), // 6-digit, e.g. "482913"
  customerName: text("customer_name").notNull(),
  phone: text("phone").notNull(),
  address: text("address").notNull(),
  type: text("type").notNull(), // cod | adv
  neededDate: text("needed_date"), // YYYY-MM-DD, advance bookings only
  notes: text("notes").notNull().default(""),
  total: integer("total").notNull(), // Rs, computed server-side
  status: text("status").notNull().default("New"), // New | Confirmed | Delivered | Cancelled
  mailSent: boolean("mail_sent").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const orderItems = pgTable("order_items", {
  id: serial("id").primaryKey(),
  orderId: text("order_id")
    .notNull()
    .references(() => orders.id, { onDelete: "cascade" }),
  productId: text("product_id").notNull(),
  name: text("name").notNull(), // snapshot at order time
  price: integer("price").notNull(), // snapshot at order time
  qty: integer("qty").notNull(),
});

export const adminUsers = pgTable("admin_users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  passwordHash: text("password_hash").notNull(), // bcrypt hash — never a plain password
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

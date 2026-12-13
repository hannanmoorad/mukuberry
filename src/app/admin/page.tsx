"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { stripEmoji } from "@/lib/strip-emoji";

/* ── Icons (line SVG only — the admin panel is emoji-free) ────────── */
const IC: Record<string, string> = {
  lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  sliders: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
  ban: '<circle cx="12" cy="12" r="10"/><path d="m4.9 4.9 14.2 14.2"/>',
  note: '<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  chevUp: '<path d="m18 15-6-6-6 6"/>',
  chevDown: '<path d="m6 9 6 6 6-6"/>',
  chevLeft: '<path d="m15 18-6-6 6-6"/>',
  chevRight: '<path d="m9 18 6-6-6-6"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  cart: '<circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2 2h2l2.7 12.4a2 2 0 0 0 2 1.6h9.8a2 2 0 0 0 2-1.6L22 7H5"/>',
  box: '<path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><path d="m3.3 7 8.7 5 8.7-5M12 22V12"/>',
  image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21"/>',
  mega: '<path d="m3 11 18-5v12L3 14v-3z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/>',
  key: '<circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6M15.5 7.5l3 3L22 7l-3-3"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>',
  eyeOff: '<path d="M9.9 4.24A9.5 9.5 0 0 1 12 4c6.5 0 10 8 10 8a18 18 0 0 1-2.16 3.19M6.61 6.61A18 18 0 0 0 2 12s3.5 8 10 8a9.7 9.7 0 0 0 5.39-1.61M2 2l20 20"/><path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/>',
  pencil: '<path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5z"/>',
  trash: '<path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
  external: '<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14 21 3"/>',
  brownie: '<rect x="3" y="7" width="18" height="12" rx="2"/><path d="M3 13h18M9 7v12M15 7v12M7 4h.01M12 4h.01M17 4h.01"/>',
  cake: '<path d="M20 21v-8a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8"/><path d="M4 16s.5-1 2-1 2.5 2 4 2 2.5-2 4-2 2.5 2 4 2 2-1 2-1M2 21h20M7 8v3M12 8v3M17 8v3M7 4h.01M12 4h.01M17 4h.01"/>',
  cookie: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5h.01M14 9.5h.01M9.5 14h.01M14.5 14.5h.01"/>',
};
function Icon({ n }: { n: string }) {
  return <svg className="ic" viewBox="0 0 24 24" dangerouslySetInnerHTML={{ __html: IC[n] ?? "" }} />;
}

/* ── Types ─────────────────────────────────────────────────────────── */
type Product = {
  id: string; name: string; category: "brownie" | "cake" | "cookie";
  price: number; minQty: number; unit: string; description: string;
  visible: boolean; image: string | null; sort: number;
};
type Banner = { id: string; image: string; link: string; sort: number };
type UpdateItem = { id: string; kind: "Update" | "Event"; title: string; text: string; date: string };
type OrderItem = { name: string; price: number; qty: number };
type Order = {
  id: string; customerName: string; phone: string; address: string;
  type: "cod" | "adv"; neededDate: string | null; notes: string;
  total: number; status: string; mailSent: boolean; createdAt: string;
  items: OrderItem[];
};

const CATN = { brownie: "Brownies", cake: "Cakes", cookie: "Cookies" } as const;
const STATUSES = ["New", "Confirmed", "Delivered", "Cancelled"];
const SITE_FIELDS: [string, string, boolean][] = [
  ["brand", "Brand name", false],
  ["tagline", "Tagline", false],
  ["heroTitle", "Hero title", false],
  ["heroText", "Hero text", true],
  ["note", "Top banner strip", false],
  ["about", "About us", true],
  ["phone", "Phone", false],
  ["footerText", "Footer text", false],
  ["orderEmail", "Order email (every new order is sent here)", false],
  ["instagram", "Instagram URL", false],
  ["facebook", "Facebook page URL (leave empty to hide)", false],
  ["tiktok", "TikTok URL", false],
  ["whatsapp", "WhatsApp number (e.g. 923001234567)", false],
  ["youtube", "YouTube URL", false],
  ["guide", "How it works: one step per line (Title|Summary|Rule 1|Rule 2 ...)", true],
  ["leadDays", "Advance booking: minimum days before", false],
  ["links", "Footer links (one per line: Label|url)", true],
];

/* Sidebar menu — grouped exactly like the ZZ admin structure, but only
   with sections Mukuberry really has (real data, real APIs). */
type NavItem = { id: string; label: string; icon: string; badge?: number };
const NAV: { group: string; items: NavItem[] }[] = [
  { group: "Overview", items: [{ id: "dashboard", label: "Dashboard", icon: "grid" }] },
  { group: "Sales", items: [{ id: "orders", label: "Orders", icon: "cart" }] },
  { group: "Operations", items: [
    { id: "kitchen", label: "Kitchen", icon: "box" },
    { id: "money", label: "Money", icon: "grid" },
    { id: "customers", label: "Customers", icon: "cart" },
  ] },
  { group: "Catalogue", items: [{ id: "products", label: "Products", icon: "box" }] },
  { group: "Online store", items: [
    { id: "banners", label: "Banners", icon: "image" },
    { id: "updates", label: "Updates", icon: "mega" },
  ] },
  { group: "Operations", items: [
    { id: "site", label: "Settings", icon: "sliders" },
    { id: "password", label: "Change password", icon: "key" },
  ] },
];
const PAGE_META: Record<string, { eyebrow: string; title: string; sub: string }> = {
  dashboard: { eyebrow: "Overview", title: "Dashboard", sub: "Your bakery at a glance — all numbers are live from real orders and products." },
  orders: { eyebrow: "Sales", title: "Orders", sub: "Every order placed on the shop, newest first. Change status or view details." },
  products: { eyebrow: "Catalogue", title: "Products", sub: "What the shop sells — add, edit, hide or delete products." },
  banners: { eyebrow: "Online store", title: "Banners", sub: "Homepage slider banners. 3–4 banners look best; they slide automatically." },
  updates: { eyebrow: "Online store", title: "Updates", sub: "News and events shown on the homepage." },
  site: { eyebrow: "Operations", title: "Settings", sub: "Store name, hero, contact and social links shown on the shop." },
  kitchen: { eyebrow: "Operations", title: "Kitchen", sub: "Today's baking list, item totals and booking calendar from real orders." },
  money: { eyebrow: "Operations", title: "Money", sub: "Order value from real orders. Expenses are device-only owner entries." },
  customers: { eyebrow: "Operations", title: "Customers", sub: "Customers grouped by phone from real orders." },
  password: { eyebrow: "Operations", title: "Change password", sub: "Set a new admin password. Minimum 10 characters." },
};

async function api(path: string, opts?: RequestInit) {
  const res = await fetch(path, { ...opts, headers: { "Content-Type": "application/json", ...(opts?.headers ?? {}) } });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ?? "Request failed");
  return data;
}

/** Resize an uploaded image client-side (same as the original file). */
function resizeImage(file: File, max: number, quality: number): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const k = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement("canvas");
        c.width = img.width * k;
        c.height = img.height * k;
        const x = c.getContext("2d")!;
        x.fillStyle = "#fff";
        x.fillRect(0, 0, c.width, c.height);
        x.drawImage(img, 0, 0, c.width, c.height);
        resolve(c.toDataURL("image/jpeg", quality));
      };
      img.onerror = reject;
      img.src = String(reader.result);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

const fmtDate = (iso: string) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
};
const fmtDateTime = (iso: string) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
};
const statusClass = (s: string) =>
  s === "Delivered" ? "ok" : s === "Confirmed" ? "info" : s === "Cancelled" ? "off" : "warn";

export default function AdminPage() {
  const [user, setUser] = useState<string | null>(null);
  const [checking, setChecking] = useState(true);
  const [login, setLogin] = useState({ username: "", password: "" });
  const [loginError, setLoginError] = useState("");
  const [tab, setTab] = useState("dashboard");
  const [msg, setMsg] = useState("");
  const [products, setProducts] = useState<Product[]>([]);
  const [banners, setBanners] = useState<Banner[]>([]);
  const [updates, setUpdates] = useState<UpdateItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [site, setSite] = useState<Record<string, string>>({});
  const [edit, setEdit] = useState<Product | null>(null);
  const [pForm, setPForm] = useState({ name: "", category: "brownie", price: "", minQty: "1", unit: "pcs", description: "", visible: true, image: "" as string | null });
  const [confirmDelete, setConfirmDelete] = useState("");  const [showForm, setShowForm] = useState(false); const [showBannerForm, setShowBannerForm] = useState(false); const [showUpdateForm, setShowUpdateForm] = useState(false);
  const [bannerImg, setBannerImg] = useState("");
  const [bannerLink, setBannerLink] = useState("");
  const [uForm, setUForm] = useState({ kind: "Update", title: "", text: "", date: new Date().toISOString().slice(0, 10) });
  const [pw, setPw] = useState({ current: "", next: "", again: "" });
  const [collapsed, setCollapsed] = useState(false);
  const [sideOpen, setSideOpen] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  const [openOrder, setOpenOrder] = useState<string | null>(null);
  const [oSearch, setOSearch] = useState("");
  const [oStatus, setOStatus] = useState("all");
  const [oDate, setODate] = useState("all");
  const [pSearch, setPSearch] = useState("");
  const [pCat, setPCat] = useState("all");
  const [bulk, setBulk] = useState({ mode: "increase", amount: "", running: false, done: 0 });
  const [undoStack, setUndoStack] = useState<Product[]>([]);
  const [soundOn, setSoundOn] = useState(false);
  const [paidMark, setPaidMark] = useState<Record<string, boolean>>({});
  const [innerNote, setInnerNote] = useState<Record<string, string>>({});
  const [archiveOld, setArchiveOld] = useState(false);
  const [readyMark, setReadyMark] = useState<Record<string, boolean>>({});
  const [expenses, setExpenses] = useState<{ id: string; date: string; label: string; amount: number }[]>([]);
  const [expForm, setExpForm] = useState({ date: new Date().toISOString().slice(0, 10), label: "", amount: "" });
  const [custSearch, setCustSearch] = useState("");

  const loadAll = async () => {
    const [p, b, u, o, s] = await Promise.all([
      api("/api/admin/products"),
      api("/api/admin/banners"),
      api("/api/admin/updates"),
      api("/api/admin/orders"),
      api("/api/admin/settings"),
    ]);
    setProducts(p); setBanners(b); setUpdates(u); setOrders(o); setSite(s);
  };

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.username) {
          setUser(d.username);
          loadAll().catch(() => setMsg("Could not load admin data."));
        }
      })
      .finally(() => setChecking(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  /* Section switch must start at the top of the page. Without this,
     the main scroll position carries over between sections, so the new
     section's heading lands hidden under the sticky top bar (live bug
     found 11 Dec 2026 on Products / Settings / Change password). */
  useEffect(() => { window.scrollTo(0, 0); }, [tab]);

  const flash = (m: string) => {
    setMsg(m);
    setTimeout(() => setMsg(""), 3000);
  };

  async function doLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoginError("");
    try {
      const d = await api("/api/auth/login", {
        method: "POST",
        body: JSON.stringify(login),
      });
      setUser(d.username);
      await loadAll();
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : "Login failed");
    }
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
  }

  function startEdit(p: Product | null) { setShowForm(true);
    setEdit(p);
    setPForm(p ? {
      name: p.name, category: p.category, price: String(p.price),
      minQty: String(p.minQty), unit: p.unit, description: p.description,
      visible: p.visible, image: p.image,
    } : { name: "", category: "brownie", price: "", minQty: "1", unit: "pcs", description: "", visible: true, image: null });
    window.scrollTo(0, 0);
  }

  async function saveProduct() {
    if (!pForm.name.trim() || !(+pForm.price > 0)) return flash("Name & price needed");
    const body = {
      name: pForm.name.trim(), category: pForm.category,
      price: +pForm.price, minQty: Math.max(1, +pForm.minQty || 1),
      unit: pForm.unit || "pcs", description: pForm.description,
      visible: pForm.visible, image: pForm.image,
    };
    try {
      if (edit) await api(`/api/admin/products/${edit.id}`, { method: "PUT", body: JSON.stringify(body) });
      else await api("/api/admin/products", { method: "POST", body: JSON.stringify(body) });
      setEdit(null); setShowForm(false); await loadAll(); flash("Saved");
    } catch (err) {
      flash(err instanceof Error ? err.message : "Save failed");
    }
  }

  async function toggleVisible(p: Product) {
    try {
      await api(`/api/admin/products/${p.id}`, {
        method: "PUT",
        body: JSON.stringify({
          name: p.name, category: p.category, price: p.price,
          minQty: p.minQty, unit: p.unit, description: p.description,
          visible: !p.visible, image: p.image,
        }),
      });
      await loadAll();
      flash(p.visible ? "Product hidden from shop" : "Product visible in shop");
    } catch (err) {
      flash(err instanceof Error ? err.message : "Update failed");
    }
  }

  async function del(kind: "p" | "b" | "u" | "o", id: string) {
    const key = kind + id;
    if (confirmDelete !== key) { setConfirmDelete(key); flash("Delete confirm karne ke liye dobara tap karo"); return; }
    setConfirmDelete("");
    const path = { p: `/api/admin/products/${id}`, b: `/api/admin/banners/${id}`, u: `/api/admin/updates/${id}`, o: `/api/admin/orders/${id}` }[kind];
    try { await api(path, { method: "DELETE" }); } catch (err) { flash(err instanceof Error ? err.message : "Delete failed"); return; }
    await loadAll();
    flash("Deleted");
  }

  async function saveSite() {
    try {
      await api("/api/admin/settings", { method: "PUT", body: JSON.stringify(site) });
      flash("Saved");
    } catch (err) {
      flash(err instanceof Error ? err.message : "Save failed");
    }
  }

  async function addBanner() {
    if (!bannerImg) return flash("Choose a picture first");
    await api("/api/admin/banners", { method: "POST", body: JSON.stringify({ image: bannerImg, link: bannerLink.trim() }) });
    setBannerImg(""); setBannerLink(""); setShowBannerForm(false);
    await loadAll();
    flash("Banner added");
  }

  async function moveBanner(i: number, d: number) {
    const order = banners.map((b) => b.id);
    const j = i + d;
    if (j < 0 || j >= order.length) return;
    [order[i], order[j]] = [order[j], order[i]];
    await api("/api/admin/banners", { method: "PATCH", body: JSON.stringify({ order }) });
    await loadAll();
  }

  async function addUpdate() {
    if (!uForm.title.trim()) return flash("Add a title");
    await api("/api/admin/updates", { method: "POST", body: JSON.stringify(uForm) });
    setUForm({ kind: "Update", title: "", text: "", date: new Date().toISOString().slice(0, 10) }); setShowUpdateForm(false);
    await loadAll();
    flash("Added");
  }

  async function setOrderStatus(id: string, status: string) {
    await api(`/api/admin/orders/${id}`, { method: "PATCH", body: JSON.stringify({ status }) });
    setOrders((os) => os.map((o) => (o.id === id ? { ...o, status } : o)));
  }

  async function changePassword() {
    if (pw.next !== pw.again) return flash("New passwords do not match");
    try {
      await api("/api/admin/change-password", {
        method: "POST",
        body: JSON.stringify({ currentPassword: pw.current, newPassword: pw.next }),
      });
      setPw({ current: "", next: "", again: "" });
      flash("Password changed");
    } catch (err) {
      flash(err instanceof Error ? err.message : "Change failed");
    }
  }

  /* ── Dashboard numbers — computed live from real orders/products ── */
  const stats = useMemo(() => {
    const paid = orders.filter((o) => o.status !== "Cancelled");
    const gross = paid.reduce((s, o) => s + o.total, 0);
    const today = new Date().toDateString();
    const todayOrders = orders.filter((o) => new Date(o.createdAt).toDateString() === today);
    return {
      totalOrders: orders.length,
      newOrders: orders.filter((o) => o.status === "New").length,
      gross,
      avg: orders.length ? Math.round(gross / orders.length) : 0,
      todayCount: todayOrders.length,
      todaySales: todayOrders.filter((o) => o.status !== "Cancelled").reduce((s, o) => s + o.total, 0),
      pipeline: STATUSES.map((s) => ({ status: s, count: orders.filter((o) => o.status === s).length })),
    };
  }, [orders]);
  const recentOrders = useMemo(() => orders.slice(0, 5), [orders]);
  const newCount = orders.filter((o) => o.status === "New").length;
  /* 1000-ideas 521-540 admin extras — all computed from real orders */
  const advanceOrders = orders.filter((o) => o.type === "adv" && o.status !== "Cancelled").sort((a, b) => (a.neededDate ?? "9999").localeCompare(b.neededDate ?? "9999"));
  const todayStr = new Date().toISOString().slice(0, 10);
  const overdue = advanceOrders.filter((o) => o.neededDate && o.neededDate < todayStr && o.status !== "Delivered");
  const topProducts = (() => { const m = new Map<string, number>(); orders.filter((o) => o.status !== "Cancelled").forEach((o) => o.items.forEach((i) => m.set(i.name, (m.get(i.name) ?? 0) + i.qty))); return [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5); })();
  const weekSales = Array.from({ length: 7 }, (_, ix) => { const d = new Date(); d.setDate(d.getDate() - (6 - ix)); const key = d.toDateString(); const os = orders.filter((o) => new Date(o.createdAt).toDateString() === key && o.status !== "Cancelled"); return { label: d.toLocaleDateString("en", { weekday: "short" }), sales: os.reduce((s, o) => s + o.total, 0), count: os.length }; });
  const weekMax = Math.max(1, ...weekSales.map((d) => d.sales));
  const filteredOrders = orders.filter((o) => {
    const q = oSearch.trim().toLowerCase();
    const okQ = !q || o.id.includes(q) || o.customerName.toLowerCase().includes(q) || o.phone.includes(q);
    const okS = oStatus === "all" || o.status === oStatus;
    const age = Date.now() - new Date(o.createdAt).getTime();
    const okD = oDate === "all" || (oDate === "today" && new Date(o.createdAt).toDateString() === new Date().toDateString()) || (oDate === "week" && age < 7 * 864e5);
    const okA = !archiveOld || !((o.status === "Delivered" || o.status === "Cancelled") && age > 30 * 864e5);
    return okQ && okS && okD && okA;
  });
  /* 545-578 admin products/orders extras */
  const prevOrderCount = useRef<number | null>(null);
  useEffect(() => {
    try {
      setPaidMark(JSON.parse(localStorage.getItem("mukuberry_admin_paid") || "{}"));
      setInnerNote(JSON.parse(localStorage.getItem("mukuberry_admin_notes") || "{}"));
      setArchiveOld(localStorage.getItem("mukuberry_admin_archive") === "1");
      setReadyMark(JSON.parse(localStorage.getItem("mukuberry_admin_ready") || "{}"));
      setExpenses(JSON.parse(localStorage.getItem("mukuberry_admin_expenses") || "[]"));
    } catch { /* device-only extras */ }
  }, []);
  useEffect(() => {
    if (prevOrderCount.current !== null && orders.length > prevOrderCount.current && soundOn) {
      try {
        const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        const ctx = new AC(); const o = ctx.createOscillator(); const g = ctx.createGain();
        o.frequency.value = 880; g.gain.value = 0.08; o.connect(g); g.connect(ctx.destination);
        o.start(); o.stop(ctx.currentTime + 0.25);
      } catch { /* sound optional */ }
    }
    prevOrderCount.current = orders.length;
  }, [orders.length, soundOn]);
  const putProduct = (p: Product, patch: Partial<Product>) => api(`/api/admin/products/${p.id}`, { method: "PUT", body: JSON.stringify({ name: p.name, category: p.category, price: p.price, minQty: p.minQty, unit: p.unit, description: p.description, visible: p.visible, image: p.image, sort: p.sort, ...patch }) });
  const duplicateProduct = (p: Product) => { setEdit(null); setShowForm(true); setPForm({ name: `${p.name} (Copy)`, category: p.category, price: String(p.price), minQty: String(p.minQty), unit: p.unit, description: p.description, visible: p.visible, image: p.image }); window.scrollTo(0, 0); flash("Copied — review and Save to create"); };
  const moveProduct = async (p: Product, dir: -1 | 1) => {
    const sorted = [...products].sort((a, b) => a.sort - b.sort);
    const i = sorted.findIndex((x) => x.id === p.id); const j = i + dir;
    if (i < 0 || j < 0 || j >= sorted.length) return;
    const other = sorted[j];
    try { setUndoStack([p, other]); await putProduct(p, { sort: other.sort === p.sort ? p.sort + dir : other.sort }); await putProduct(other, { sort: p.sort }); await loadAll(); flash("Order updated"); }
    catch { flash("Reorder failed"); }
  };
  const runBulk = async () => {
    const amt = Math.round(+bulk.amount); const sel = products.filter((p) => selected.includes(p.id));
    if (!sel.length || !(amt >= 0)) return flash("Select products and enter amount");
    const previews = sel.map((p) => ({ p, price: bulk.mode === "increase" ? p.price + amt : bulk.mode === "decrease" ? p.price - amt : amt }));
    if (previews.some((x) => x.price < 1)) return flash("Price would go below Rs. 1");
    if (!window.confirm(`Update ${sel.length} product prices?`)) return;
    setBulk({ ...bulk, running: true, done: 0 }); setUndoStack(sel);
    let done = 0;
    try { for (const x of previews) { await putProduct(x.p, { price: x.price }); done++; setBulk((b) => ({ ...b, done })); } await loadAll(); setSelected([]); flash(`Updated ${done} prices`); }
    catch { flash(`Stopped after ${done} updates — Undo available`); }
    setBulk((b) => ({ ...b, running: false }));
  };
  const undoLast = async () => {
    if (!undoStack.length) return;
    try { for (const p of undoStack) await putProduct(p, {}); setUndoStack([]); await loadAll(); flash("Undone"); }
    catch { flash("Undo failed — refresh and check"); }
  };
  const shownProducts = products.filter((p) => (pCat === "all" || p.category === pCat) && (!pSearch.trim() || p.name.toLowerCase().includes(pSearch.trim().toLowerCase())));
  const phoneCounts = orders.reduce<Record<string, number>>((m, o) => { const k = o.phone.replace(/\D/g, ""); m[k] = (m[k] ?? 0) + 1; return m; }, {});
  const waNum = (phone: string) => { const d = phone.replace(/\D/g, ""); return d.startsWith("0") ? "92" + d.slice(1) : d; };
  /* 581-640 Kitchen / Money / Customers — real orders only */
  const liveOrders = orders.filter((o) => o.status !== "Cancelled");
  const tomorrowStr = new Date(Date.now() + 864e5).toISOString().slice(0, 10);
  const bakingToday = liveOrders.filter((o) => o.status !== "Delivered" && (o.neededDate === todayStr || o.createdAt.slice(0, 10) === todayStr)).sort((a, b) => (a.neededDate ?? "9999").localeCompare(b.neededDate ?? "9999") || a.createdAt.localeCompare(b.createdAt));
  const bakingTomorrow = liveOrders.filter((o) => o.type === "adv" && o.neededDate === tomorrowStr && o.status !== "Delivered");
  const itemTotals = (os: Order[]) => { const m = new Map<string, number>(); os.forEach((o) => o.items.forEach((i) => m.set(i.name, (m.get(i.name) ?? 0) + i.qty))); return [...m.entries()].sort((a, b) => b[1] - a[1]); };
  const calDays = Array.from({ length: 14 }, (_, i) => { const d = new Date(Date.now() + i * 864e5); const k = d.toISOString().slice(0, 10); return { k, label: d.toLocaleDateString("en", { weekday: "short" }), day: d.getDate(), os: liveOrders.filter((o) => o.type === "adv" && o.neededDate === k) }; });
  const monthKey = todayStr.slice(0, 7);
  const lastMonthKey = new Date(new Date().getFullYear(), new Date().getMonth() - 1, 1).toISOString().slice(0, 7);
  const monthOrders = liveOrders.filter((o) => o.createdAt.slice(0, 7) === monthKey);
  const lastMonthOrders = liveOrders.filter((o) => o.createdAt.slice(0, 7) === lastMonthKey);
  const monthExpenses = expenses.filter((e) => e.date.slice(0, 7) === monthKey);
  const earning = (() => { const m = new Map<string, number>(); liveOrders.forEach((o) => o.items.forEach((i) => m.set(i.name, (m.get(i.name) ?? 0) + i.price * i.qty))); return [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10); })();
  const soldQty = (() => { const m = new Map<string, number>(); liveOrders.forEach((o) => o.items.forEach((i) => m.set(i.name.toLowerCase(), (m.get(i.name.toLowerCase()) ?? 0) + i.qty))); return m; })();
  const customers = (() => { const m = new Map<string, { name: string; phone: string; count: number; spent: number; last: string; delivered: number }>(); liveOrders.forEach((o) => { const c = m.get(o.phone) ?? { name: o.customerName, phone: o.phone, count: 0, spent: 0, last: "", delivered: 0 }; c.count++; c.spent += o.total; if (o.createdAt > c.last) { c.last = o.createdAt; c.name = o.customerName; } if (o.status === "Delivered") c.delivered++; m.set(o.phone, c); }); return [...m.values()].sort((a, b) => b.last.localeCompare(a.last)); })();
  const shownCustomers = customers.filter((c) => !custSearch.trim() || c.name.toLowerCase().includes(custSearch.trim().toLowerCase()) || c.phone.includes(custSearch.trim()));
  const downloadCsv = (name: string, rows: unknown[][]) => { const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`; const blob = new Blob(["\uFEFF" + rows.map((r) => r.map(esc).join(",")).join("\r\n")], { type: "text/csv;charset=utf-8" }); const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; a.click(); URL.revokeObjectURL(a.href); };
  const exportCSV = () => {
    const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const rows = [["Order ID", "Customer", "Phone", "Address", "Type", "Needed", "Notes", "Total", "Status", "Placed"], ...filteredOrders.map((o) => [o.id, o.customerName, o.phone, o.address, o.type, o.neededDate ?? "", o.notes, o.total, o.status, o.createdAt])];
    const blob = new Blob(["\uFEFF" + rows.map((r) => r.map(esc).join(",")).join("\r\n")], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `mukuberry-orders-${todayStr}.csv`; a.click(); URL.revokeObjectURL(a.href);
  };

  if (checking) {
    return (
      <div className="adm adm-login-page">
        <div className="adm-login-card"><p className="adm-muted">Loading…</p></div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="adm adm-login-page">
        <div className="adm-login-card">
          <img className="adm-login-logo" src="/logo.png" alt="Mukuberry" />
          <h1 className="adm-login-title">Mukuberry</h1>
          <p className="adm-login-sub">ADMIN STUDIO</p>
          <h2><Icon n="lock" /> Admin login</h2>
          <form onSubmit={doLogin}>
            <label>Username</label>
            <input value={login.username} onChange={(e) => setLogin({ ...login, username: e.target.value })} autoComplete="username" />
            <label>Password</label>
            <input type="password" value={login.password} onChange={(e) => setLogin({ ...login, password: e.target.value })} autoComplete="current-password" />
            {loginError ? <p className="err">{loginError}</p> : null}
            <button className="b adm-login-btn" type="submit">Login</button>
          </form>
          <p className="adm-muted">Signed in for 12 hours. 5 wrong attempts lock login for 15 minutes.</p>
          <p><a href="/"><Icon n="chevLeft" /> Back to shop</a></p>
        </div>
      </div>
    );
  }

  const meta = PAGE_META[tab] ?? PAGE_META.dashboard;
  const toggleSelect = (id: string) =>
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  return (
    <div className="adm">
      {/* ── Sidebar ─────────────────────────────────────────────── */}
      <aside className={`adm-side ${collapsed ? "collapsed" : ""} ${sideOpen ? "open" : ""}`}>
        <div className="adm-brand">
          <img src="/logo.png" alt="" />
          <span className="adm-brand-text">
            <b>Mukuberry</b>
            <small>ADMIN STUDIO</small>
          </span>
          <button className="adm-icon-btn adm-side-close" onClick={() => setSideOpen(false)} aria-label="Close menu"><Icon n="x" /></button>
        </div>
        <nav className="adm-nav">
          {NAV.map((g) => (
            <div className="adm-group" key={g.group}>
              <p className="adm-group-label">{g.group}</p>
              {g.items.map((it) => (
                <button
                  key={it.id}
                  className={`adm-nav-item ${tab === it.id ? "on" : ""}`}
                  onClick={() => { setTab(it.id); setSideOpen(false); }}
                >
                  <Icon n={it.icon} />
                  <span>{it.label}</span>
                  {it.id === "orders" && newCount > 0 ? <em className="adm-badge">{newCount}</em> : null}
                </button>
              ))}
            </div>
          ))}
        </nav>
        <div className="adm-side-foot">
          <span className="adm-conn"><i className="adm-dot" /> API connected</span>
          <button className="adm-icon-btn" onClick={() => setCollapsed((c) => !c)} aria-label="Collapse sidebar">
            <Icon n={collapsed ? "chevRight" : "chevLeft"} />
          </button>
        </div>
      </aside>
      {sideOpen ? <div className="adm-scrim" onClick={() => setSideOpen(false)} /> : null}

      {/* ── Main column ─────────────────────────────────────────── */}
      <div className="adm-body">
        <div className="adm-top">
          <button className="adm-icon-btn" onClick={() => setSideOpen(true)} aria-label="Open menu"><Icon n="menu" /></button>
          <p className="adm-crumb">MUKUBERRY <span>/</span> {meta.title.toUpperCase()}</p>
          <a className="adm-view" href="/" target="_blank" rel="noreferrer"><Icon n="external" /> View store</a>
          <span className="adm-user">
            <i className="adm-avatar">A</i>
            <span className="adm-user-text"><b>Admin</b><small>{user}</small></span>
          </span>
          <button className="adm-icon-btn" onClick={logout} aria-label="Logout" title="Logout"><Icon n="logout" /></button>
        </div>

        <div className="adm-content">
          <div className="adm-head">
            <div>
              <p className="adm-eyebrow">{meta.eyebrow}</p>
              <h1>{meta.title}</h1>
              <p className="adm-sub">{meta.sub}</p>
            </div>
            {tab === "products" ? (
              <button className="b" onClick={() => { startEdit(null); setTab("products"); }}>Add product</button>
            ) : tab === "orders" ? (
              <span className="adm-pill-count">{orders.length} orders</span>
            ) : null}
          </div>
          {msg ? <div className="adm-toast">{msg}</div> : null}

          {/* ── Dashboard ─────────────────────────────────────── */}
          {tab === "dashboard" && (
            <>
              <div className="adm-stats">
                <div className="adm-stat accent">
                  <p>Orders</p>
                  <b>{stats.totalOrders}</b>
                  <small>{stats.newOrders} new waiting</small>
                </div>
                <div className="adm-stat">
                  <p>New orders</p>
                  <b>{stats.newOrders}</b>
                  <small>Need confirmation</small>
                </div>
                <div className="adm-stat">
                  <p>Gross sales</p>
                  <b>Rs. {stats.gross.toLocaleString()}</b>
                  <small>All orders, excl. cancelled</small>
                </div>
                <div className="adm-stat">
                  <p>Average order</p>
                  <b>Rs. {stats.avg.toLocaleString()}</b>
                  <small>{products.filter((p) => p.visible).length} of {products.length} products live</small>
                </div>
              </div>
              <div className="adm-today">
                <span><b>Today</b> · {stats.todayCount} order{stats.todayCount === 1 ? "" : "s"} · Rs. {stats.todaySales.toLocaleString()} sales</span>
                <span><b>Tomorrow bookings</b> · {advanceOrders.filter((o) => o.neededDate === new Date(Date.now() + 864e5).toISOString().slice(0, 10)).length} · <b>This month</b> · Rs. {orders.filter((o) => o.status !== "Cancelled" && new Date(o.createdAt).getMonth() === new Date().getMonth() && new Date(o.createdAt).getFullYear() === new Date().getFullYear()).reduce((s, o) => s + o.total, 0).toLocaleString()} sales</span>
                <span className="adm-muted">{new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</span>
              </div>
              <div className="adm-grid2">
                <div className="adm-card">
                  <h3>Order pipeline</h3>
                  {stats.pipeline.map((p) => (
                    <div className="adm-pipe-row" key={p.status}>
                      <span className={`adm-pill ${statusClass(p.status)}`}>{p.status}</span>
                      <span className="adm-pipe-bar"><i style={{ width: `${stats.totalOrders ? (p.count / stats.totalOrders) * 100 : 0}%` }} /></span>
                      <b>{p.count}</b>
                    </div>
                  ))}
                </div>
                <div className="adm-card">
                  <h3>Recent orders</h3>
                  {recentOrders.length ? recentOrders.map((o) => (
                    <div className="adm-recent-row" key={o.id}>
                      <span><b>#{o.id}</b><small>{stripEmoji(o.customerName)}</small></span>
                      <span className={`adm-pill ${statusClass(o.status)}`}>{o.status}</span>
                      <b>Rs. {o.total}</b>
                    </div>
                  )) : <p className="adm-muted">No orders yet.</p>}
                  <button className="b o adm-link-btn" onClick={() => setTab("orders")}>View all orders</button>
                </div>
              </div>
              {overdue.length ? <div className="adm-card adm-warn"><h3>Overdue advance orders</h3>{overdue.map((o) => <div className="adm-recent-row" key={o.id}><span><b>#{o.id}</b><small>{stripEmoji(o.customerName)} · needed {o.neededDate}</small></span><span className={`adm-pill ${statusClass(o.status)}`}>{o.status}</span></div>)}</div> : null}
              <div className="adm-grid2">
                <div className="adm-card"><h3>Weekly sales</h3>
                  <div className="adm-chart">{weekSales.map((d) => <span key={d.label + d.sales} className="adm-chart-col"><small>Rs. {d.sales}</small><span className="adm-chart-track"><i style={{ height: `${Math.max(3, (d.sales / weekMax) * 100)}%` }} /></span><b>{d.label}</b><small>{d.count} orders</small></span>)}</div>
                </div>
                <div className="adm-card"><h3>Top products</h3>
                  {topProducts.length ? topProducts.map(([n, q], i) => <div className="adm-recent-row" key={n}><span><b>{i + 1}. {stripEmoji(n)}</b></span><b>{q} sold</b></div>) : <p className="adm-muted">No sales yet.</p>}
                </div>
              </div>
              <div className="adm-grid2">
                <div className="adm-card"><h3>Analytics (real orders)</h3>
                  <div className="adm-recent-row"><span>Average order value</span><b>Rs. {liveOrders.length ? Math.round(liveOrders.reduce((s, o) => s + o.total, 0) / liveOrders.length).toLocaleString() : 0}</b></div>
                  <div className="adm-recent-row"><span>Repeat rate</span><b>{customers.length ? Math.round((customers.filter((c) => c.count >= 2).length / customers.length) * 100) : 0}%</b></div>
                  <div className="adm-recent-row"><span>Cancelled orders</span><b>{orders.filter((o) => o.status === "Cancelled").length}</b></div>
                  <div className="adm-recent-row"><span>Busiest hour</span><b>{(() => { const h = new Array(24).fill(0); liveOrders.forEach((o) => { h[new Date(o.createdAt).getHours()]++; }); const best = h.indexOf(Math.max(...h)); return liveOrders.length ? `${best}:00 (${h[best]} orders)` : "—"; })()}</b></div>
                  <div className="adm-recent-row"><span>Last 7 days</span><b>{liveOrders.filter((o) => Date.now() - new Date(o.createdAt).getTime() < 7 * 864e5).length} orders · Rs. {liveOrders.filter((o) => Date.now() - new Date(o.createdAt).getTime() < 7 * 864e5).reduce((s, o) => s + o.total, 0).toLocaleString()}</b></div>
                  <p className="adm-muted">Visitor/page tracking is not added — it needs an analytics service and customer consent.</p>
                  <button className="b o adm-small" onClick={async () => { if (!("Notification" in window)) return flash("Notifications not supported here"); const r = await Notification.requestPermission(); flash(r === "granted" ? "Browser notifications on" : "Notifications not allowed"); if (r === "granted") new Notification("Mukuberry admin", { body: "New order alerts are on for this device." }); }}>Enable new-order notifications</button>
                </div>
                <div className="adm-card"><h3>Launch checklist (device only)</h3>
                  {["Test order placed and email received", "WhatsApp number set in Settings", "Instagram / TikTok / Facebook links set", "Menu prices and minimums checked", "Delivery areas and charges decided", "Bank / Easypaisa / JazzCash details decided", "Product photos added", "Domain mukuberry.cv opening"].map((item) => (
                    <label className="adm-check" key={item} style={{ display: "flex", padding: "6px 0" }}><input type="checkbox" checked={!!readyMark["launch:" + item]} onChange={(e) => { const n = { ...readyMark, ["launch:" + item]: e.target.checked }; setReadyMark(n); localStorage.setItem("mukuberry_admin_ready", JSON.stringify(n)); }} /> {item}</label>
                  ))}
                </div>
              </div>
              <div className="adm-card"><h3>Advance bookings</h3>
                {advanceOrders.length ? advanceOrders.slice(0, 8).map((o) => (
                  <div className="adm-recent-row" key={o.id}>
                    <span><b>#{o.id}</b><small>{stripEmoji(o.customerName)} · needed {o.neededDate ?? "—"}</small></span>
                    <span className={`adm-pill ${statusClass(o.status)}`}>{o.status}</span><b>Rs. {o.total}</b>
                    {o.status === "New" ? <button className="b o adm-small" onClick={() => setOrderStatus(o.id, "Confirmed")}>Confirm</button> : null}
                    {o.status === "Confirmed" ? <button className="b o adm-small" onClick={() => setOrderStatus(o.id, "Delivered")}>Delivered</button> : null}
                  </div>
                )) : <p className="adm-muted">No advance bookings.</p>}
              </div>
            </>
          )}

          {/* ── Products ──────────────────────────────────────── */}
          {tab === "products" && (<> {!showForm ? <button className="b" onClick={() => startEdit(null)}>+ Add product</button> : null} {showForm ? <div className="adm-card">
                <h3>{edit ? "Edit" : "Add"} product</h3>
                <label>Name</label>
                <input value={pForm.name} onChange={(e) => setPForm({ ...pForm, name: e.target.value })} />
                <label>Category</label>
                <select value={pForm.category} onChange={(e) => setPForm({ ...pForm, category: e.target.value })}>
                  {Object.entries(CATN).map(([c, n]) => <option key={c} value={c}>{n}</option>)}
                </select>
                <label>Price (Rs.)</label>
                <input type="number" value={pForm.price} onChange={(e) => setPForm({ ...pForm, price: e.target.value })} />
                <label>Minimum quantity</label>
                <input type="number" value={pForm.minQty} onChange={(e) => setPForm({ ...pForm, minQty: e.target.value })} />
                <label>Unit (pcs / boxes)</label>
                <input value={pForm.unit} onChange={(e) => setPForm({ ...pForm, unit: e.target.value })} />
                <label>Description</label>
                <input value={pForm.description} onChange={(e) => setPForm({ ...pForm, description: e.target.value })} />
                <label>Photo</label>
                <input type="file" accept="image/*" onChange={async (e) => {
                  const f = e.target.files?.[0];
                  if (f) setPForm({ ...pForm, image: await resizeImage(f, 480, 0.8) });
                }} />
                {pForm.image ? <img src={pForm.image} alt="" className="adm-form-img" /> : null}
                <label className="adm-check"><input type="checkbox" checked={pForm.visible} onChange={(e) => setPForm({ ...pForm, visible: e.target.checked })} /> Visible in shop</label>
                <div className="adm-actions">
                  <button className="b" onClick={saveProduct}>Save</button>
                  <button className="b o" onClick={() => { startEdit(null); setShowForm(false); }}>Cancel</button> </div> </div> : null} <div className="adm-card adm-table-card"> <div className="adm-table-head"> <h3>Products · {shownProducts.length} of {products.length}</h3>
                  {selected.length ? <span className="adm-muted">{selected.length} selected</span> : null}
                  {undoStack.length ? <button className="b o adm-small" onClick={undoLast}>Undo last change</button> : null}
                </div>
                <div className="adm-filters">
                  <input type="search" placeholder="Search products" value={pSearch} onChange={(e) => setPSearch(e.target.value)} />
                  <select value={pCat} onChange={(e) => setPCat(e.target.value)}><option value="all">All categories</option>{Object.entries(CATN).map(([c, n]) => <option key={c} value={c}>{n}</option>)}</select>
                  <select value={bulk.mode} onChange={(e) => setBulk({ ...bulk, mode: e.target.value })}><option value="increase">Increase by Rs.</option><option value="decrease">Decrease by Rs.</option><option value="set">Set price Rs.</option></select>
                  <input type="number" min="0" placeholder="Amount" value={bulk.amount} onChange={(e) => setBulk({ ...bulk, amount: e.target.value })} />
                  <button className="b adm-small" onClick={runBulk} disabled={bulk.running || !selected.length}>{bulk.running ? `Updating ${bulk.done}…` : "Apply to selected"}</button>
                </div>
                {products.length ? (
                  <div className="adm-table-wrap">
                    <table className="adm-table">
                      <thead>
                        <tr><th></th><th>Product</th><th>Category</th><th>Price</th><th>Min qty</th><th>Status</th><th></th></tr>
                      </thead>
                      <tbody>
                        {shownProducts.map((p) => (
                          <tr key={p.id}>
                            <td><input type="checkbox" checked={selected.includes(p.id)} onChange={() => toggleSelect(p.id)} aria-label={`Select ${p.name}`} /></td>
                            <td>
                              <span className="adm-cell-main">
                                <span className="adm-thumb">
                                  {p.image ? <img src={p.image} alt="" /> : <Icon n={p.category} />}
                                </span>
                                <span><b>{stripEmoji(p.name)}</b><small>{stripEmoji(p.description) || "—"}</small></span>
                              </span>
                            </td>
                            <td>{CATN[p.category]}</td>
                            <td className="adm-num"><b>Rs. {p.price}</b></td>
                            <td>{p.minQty} {p.unit}</td>
                            <td>{p.visible ? <span className="adm-pill ok">Active</span> : <span className="adm-pill warn"><Icon n="ban" /> Hidden</span>}</td>
                            <td>
                              <span className="adm-row-actions">
                                <button className="adm-icon-btn" onClick={() => moveProduct(p, -1)} aria-label="Move up" title="Move up"><Icon n="chevUp" /></button>
                                <button className="adm-icon-btn" onClick={() => moveProduct(p, 1)} aria-label="Move down" title="Move down"><Icon n="chevDown" /></button>
                                <button className="b o adm-small" onClick={() => duplicateProduct(p)}>Duplicate</button>
                                <button className="adm-icon-btn" onClick={() => toggleVisible(p)} aria-label={p.visible ? "Hide product" : "Show product"} title={p.visible ? "Hide from shop" : "Show in shop"}><Icon n={p.visible ? "eyeOff" : "eye"} /></button>
                                <button className="adm-icon-btn" onClick={() => startEdit(p)} aria-label="Edit product" title="Edit"><Icon n="pencil" /></button>
                                <button className="adm-icon-btn" style={confirmDelete === "p" + p.id ? { background: "#d9534f", color: "#fff", borderColor: "#d9534f" } : undefined} onClick={() => del("p", p.id)} aria-label="Delete product" title={confirmDelete === "p" + p.id ? "Tap again to confirm delete" : "Delete"}>{confirmDelete === "p" + p.id ? "Sure?" : <Icon n="trash" />}</button>
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : <p className="adm-muted">No products yet.</p>}
              </div>
            </>
          )}

          {/* ── Orders ────────────────────────────────────────── */}
          {tab === "orders" && (
            <div className="adm-card adm-table-card">
              <div className="adm-table-head"><h3>Orders · {filteredOrders.length} of {orders.length}</h3>
                <button className="b o adm-small" onClick={exportCSV} disabled={!filteredOrders.length}>Export CSV</button>
              </div>
              <div className="adm-filters">
                <input type="search" placeholder="Search ID, customer or phone" value={oSearch} onChange={(e) => setOSearch(e.target.value)} />
                <select value={oStatus} onChange={(e) => setOStatus(e.target.value)}><option value="all">All statuses</option>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
                <select value={oDate} onChange={(e) => setODate(e.target.value)}><option value="all">All dates</option><option value="today">Today</option><option value="week">Last 7 days</option></select>
                <label className="adm-check"><input type="checkbox" checked={soundOn} onChange={(e) => setSoundOn(e.target.checked)} /> New order sound</label>
                <label className="adm-check"><input type="checkbox" checked={archiveOld} onChange={(e) => { setArchiveOld(e.target.checked); localStorage.setItem("mukuberry_admin_archive", e.target.checked ? "1" : "0"); }} /> Hide old done orders (device only)</label>
              </div>
              {filteredOrders.length ? (
                <div className="adm-table-wrap">
                  <table className="adm-table">
                    <thead>
                      <tr><th>Order</th><th>Customer</th><th>Placed</th><th>Payment</th><th>Status</th><th>Total</th><th></th></tr>
                    </thead>
                    <tbody>
                      {filteredOrders.map((o) => (
                        <tr key={o.id}>
                          <td><b>#{o.id}</b></td>
                          <td>
                            <span className="adm-cell-main"><span><b>{stripEmoji(o.customerName)}</b><small>{o.phone}</small></span></span>
                          </td>
                          <td className="adm-num">{fmtDateTime(o.createdAt)}</td>
                          <td>{o.type === "cod" ? "COD" : `Advance · ${o.neededDate ?? ""}`}</td>
                          <td>
                            <select className="adm-status-select" value={o.status} onChange={(e) => setOrderStatus(o.id, e.target.value)}>
                              {STATUSES.map((s) => <option key={s}>{s}</option>)}
                            </select>
                          </td>
                          <td className="adm-num"><b>Rs. {o.total}</b></td>
                          <td>
                            <button className="b o adm-small" onClick={() => setOpenOrder(openOrder === o.id ? null : o.id)}>
                              {openOrder === o.id ? "Hide" : "Details"}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : <p className="adm-muted">No orders yet.</p>}
              {orders.filter((o) => o.id === openOrder).map((o) => (
                <div className="adm-order-detail" key={o.id}>
                  <p><b>Deliver to:</b> {stripEmoji(o.address)}</p>
                  <p><b>Items:</b> {o.items.map((i) => `${stripEmoji(i.name)} × ${i.qty}`).join(", ")}</p>
                  {o.notes ? <p><Icon n="note" /> {stripEmoji(o.notes)}</p> : null}
                  <p className="adm-muted">{o.mailSent ? "Order email sent" : "Order email not sent (check order email setting)"} · {fmtDateTime(o.createdAt)}</p>
                  <label>Internal note (device only)</label>
                  <input value={innerNote[o.id] ?? ""} placeholder="Private note…" onChange={(e) => { const n = { ...innerNote, [o.id]: e.target.value }; setInnerNote(n); localStorage.setItem("mukuberry_admin_notes", JSON.stringify(n)); }} />
                  <div className="adm-actions">
                    {phoneCounts[o.phone.replace(/\D/g, "")] > 1 ? <span className="adm-pill ok">Returning customer</span> : null}
                    <button className="b o adm-small" onClick={() => { const n = { ...paidMark, [o.id]: !paidMark[o.id] }; setPaidMark(n); localStorage.setItem("mukuberry_admin_paid", JSON.stringify(n)); }}>{paidMark[o.id] ? "Paid (device mark)" : "Mark paid"}</button>
                    <a className="b o adm-small" href={`tel:${o.phone.replace(/[^\d+]/g, "")}`}>Call customer</a>
                    <select className="adm-status-select" defaultValue="" onChange={(e) => { const v = e.target.value; e.target.value = ""; if (!v) return; const N = o.customerName, I = o.id, T = o.total; const msgs: Record<string, string> = {
                      received: `Hello ${N}, we have received your Mukuberry order #${I}. We will confirm shortly. Thank you!`,
                      confirmed: `Hello ${N}, your Mukuberry order #${I} is confirmed. Thank you!`,
                      advance: `Hello ${N}, your Mukuberry order #${I} total is Rs. ${T}. Please share advance payment to confirm booking.`,
                      advReceived: `Hello ${N}, we have received your advance payment for order #${I}. Thank you!`,
                      baking: `Hello ${N}, baking for your Mukuberry order #${I} has started. We will update you when it is ready.`,
                      ready: `Hello ${N}, your Mukuberry order #${I} is ready. Please contact us for pickup or delivery.`,
                      delivery: `Hello ${N}, your Mukuberry order #${I} is out for delivery. Please keep your phone nearby.`,
                      thanks: `Hello ${N}, thank you for choosing Mukuberry! We hope you enjoy your treats.`,
                      review: `Hello ${N}, we hope you enjoyed your Mukuberry order #${I}. We would love your feedback!`,
                      delay: `Hello ${N}, sorry for the delay with your Mukuberry order #${I}. We will update you shortly. Thank you for understanding.`,
                      cancel: `Hello ${N}, regarding your Mukuberry order #${I} cancellation, please contact us so we can help.`,
                      refund: `Hello ${N}, we received your refund request for order #${I}. We will review and update you.`,
                      fullDate: `Hello ${N}, sorry, that date is fully booked. Please share another date and we will check.`,
                      outArea: `Hello ${N}, your area may be outside our delivery range. Please contact us to discuss options.`,
                      price: `Hello ${N}, thank you for asking. Please share which item and quantity, and we will confirm the price.`,
                      customCake: `Hello ${N}, thank you for the custom cake enquiry. Please share design, size and date; we will confirm availability and quotation.`,
                      allergy: `Hello ${N}, please tell us the exact allergens so we can check what we can safely make before confirming.`,
                      pickup: `Hello ${N}, reminder for your Mukuberry order #${I} pickup. Please contact us to coordinate.`,
                      deliveryRemind: `Hello ${N}, reminder for your Mukuberry order #${I} delivery. Please keep your phone nearby.`,
                      closed: `Hello ${N}, thank you for contacting Mukuberry. We are closed today and will reply when we reopen.`,
                    }; window.open(`https://wa.me/${waNum(o.phone)}?text=${encodeURIComponent(msgs[v])}`, "_blank", "noopener"); }}>
                      <option value="" disabled>Reply template…</option><option value="received">Order received</option><option value="confirmed">Order confirmed</option><option value="advance">Advance request</option><option value="advReceived">Advance received</option><option value="baking">Baking started</option><option value="ready">Order ready</option><option value="delivery">Out for delivery</option><option value="thanks">Delivered thank-you</option><option value="review">Review request</option><option value="delay">Delay notice</option><option value="cancel">Cancel notice</option><option value="refund">Refund reply</option><option value="fullDate">Full date reply</option><option value="outArea">Out of area reply</option><option value="price">Price reply</option><option value="customCake">Custom cake reply</option><option value="allergy">Allergy reply</option><option value="pickup">Pickup reminder</option><option value="deliveryRemind">Delivery reminder</option><option value="closed">Closed today</option>
                    </select>
                    <a className="b o adm-small" target="_blank" rel="noopener" href={`https://wa.me/${o.phone.replace(/\D/g, "").startsWith("0") ? "92" + o.phone.replace(/\D/g, "").slice(1) : o.phone.replace(/\D/g, "")}?text=${encodeURIComponent(`Hello ${o.customerName}, regarding your Mukuberry order #${o.id}.`)}`}>WhatsApp customer</a>
                    <button className="b o adm-small" onClick={() => { navigator.clipboard?.writeText(o.address).catch(() => {}); setMsg("Address copied"); }}>Copy address</button>
                    <button className="b o adm-small" onClick={() => window.print()}>Print slip</button>
                    <button className="b d adm-small" onClick={() => del("o", o.id)}>{confirmDelete === "o" + o.id ? "Sure?" : "Delete order"}</button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === "kitchen" && (
            <>
              <div className="adm-card"><h3>Today&apos;s baking list · {bakingToday.length} orders</h3>
                {bakingToday.length ? bakingToday.map((o) => (
                  <div className="adm-order-detail" key={o.id}>
                    <p><b>#{o.id} {stripEmoji(o.customerName)}</b> · {o.type === "adv" ? `Advance · needed ${o.neededDate ?? ""}` : "COD"} · {o.status}
                      <label className="adm-check" style={{ marginLeft: 10 }}><input type="checkbox" checked={!!readyMark[o.id]} onChange={(e) => { const n = { ...readyMark, [o.id]: e.target.checked }; setReadyMark(n); localStorage.setItem("mukuberry_admin_ready", JSON.stringify(n)); }} /> Ready</label></p>
                    <p>{o.items.map((i) => `${stripEmoji(i.name)} × ${i.qty}`).join(", ")}</p>
                    {o.notes && /allerg|peanut|walnut|almond|egg|milk|dairy/i.test(o.notes) ? <p className="adm-alert">Allergy note — check before baking: {stripEmoji(o.notes)}</p> : o.notes ? <p><Icon n="note" /> {stripEmoji(o.notes)}</p> : null}
                  </div>
                )) : <p className="adm-muted">No baking orders for today.</p>}
              </div>
              <div className="adm-grid2">
                <div className="adm-card"><h3>Today&apos;s item totals</h3>{itemTotals(bakingToday).map(([n, q]) => <div className="adm-recent-row" key={n}><span>{stripEmoji(n)}</span><b>{q}</b></div>)}</div>
                <div className="adm-card"><h3>Tomorrow preview · {bakingTomorrow.length} advance orders</h3>{itemTotals(bakingTomorrow).map(([n, q]) => <div className="adm-recent-row" key={n}><span>{stripEmoji(n)}</span><b>{q}</b></div>)}</div>
              </div>
              <div className="adm-card"><h3>Booking calendar · next 14 days</h3>
                <div className="adm-cal">{calDays.map((d) => <span key={d.k} className="adm-cal-day"><small>{d.label}</small><b>{d.day}</b><small>{d.os.length} bookings</small>{d.os.slice(0, 3).map((o) => <em key={o.id}>{stripEmoji(o.customerName)}</em>)}</span>)}</div>
              </div>
            </>
          )}

          {tab === "money" && (
            <>
              <div className="adm-stats">
                <div className="adm-stat"><p>Today order value</p><b>Rs. {liveOrders.filter((o) => o.createdAt.slice(0, 10) === todayStr).reduce((s, o) => s + o.total, 0).toLocaleString()}</b><small>Non-cancelled orders</small></div>
                <div className="adm-stat"><p>This month</p><b>Rs. {monthOrders.reduce((s, o) => s + o.total, 0).toLocaleString()}</b><small>{monthOrders.length} orders · last month Rs. {lastMonthOrders.reduce((s, o) => s + o.total, 0).toLocaleString()} ({lastMonthOrders.length})</small></div>
                <div className="adm-stat"><p>Month expenses</p><b>Rs. {monthExpenses.reduce((s, e) => s + e.amount, 0).toLocaleString()}</b><small>Device-only entries</small></div>
                <div className="adm-stat"><p>Paid marks</p><b>{liveOrders.filter((o) => paidMark[o.id]).length} / {liveOrders.length}</b><small>Device-only marks, not proof of payment</small></div>
              </div>
              <div className="adm-grid2">
                <div className="adm-card"><h3>Expense entry (device only)</h3>
                  <label>Date</label><input type="date" value={expForm.date} onChange={(e) => setExpForm({ ...expForm, date: e.target.value })} />
                  <label>Label</label><input value={expForm.label} onChange={(e) => setExpForm({ ...expForm, label: e.target.value })} placeholder="e.g. Baking supplies" />
                  <label>Amount (Rs.)</label><input type="number" min="1" value={expForm.amount} onChange={(e) => setExpForm({ ...expForm, amount: e.target.value })} />
                  <div className="adm-actions"><button className="b" onClick={() => { const amt = Math.round(+expForm.amount); if (!expForm.label.trim() || !(amt > 0)) return flash("Label and amount needed"); const n = [...expenses, { id: String(Date.now()), date: expForm.date, label: expForm.label.trim(), amount: amt }]; setExpenses(n); localStorage.setItem("mukuberry_admin_expenses", JSON.stringify(n)); setExpForm({ ...expForm, label: "", amount: "" }); flash("Expense added (device only)"); }}>Add expense</button>
                  <button className="b o" onClick={() => downloadCsv(`mukuberry-monthly-${monthKey}.csv`, [["Month", monthKey], ["Orders", monthOrders.length], ["Order value", monthOrders.reduce((s, o) => s + o.total, 0)], ["Expenses (device)", monthExpenses.reduce((s, e) => s + e.amount, 0)], [], ["Item", "Qty", "Value"], ...itemTotals(monthOrders).map(([n, q]) => [n, q, earning.find((e) => e[0] === n)?.[1] ?? 0])])}>Download monthly report</button></div>
                  {monthExpenses.map((e) => <div className="adm-recent-row" key={e.id}><span><b>{e.label}</b><small>{e.date}</small></span><b>Rs. {e.amount}</b><button className="b d adm-small" onClick={() => { const n = expenses.filter((x) => x.id !== e.id); setExpenses(n); localStorage.setItem("mukuberry_admin_expenses", JSON.stringify(n)); }}>Delete</button></div>)}
                </div>
                <div className="adm-card"><h3>Best earning items</h3>
                  {earning.length ? earning.map(([n, v], i) => <div className="adm-recent-row" key={n}><span>{i + 1}. {stripEmoji(n)}</span><b>Rs. {v.toLocaleString()}</b></div>) : <p className="adm-muted">No sales yet.</p>}
                  <h3 style={{ marginTop: 16 }}>Slow items</h3>
                  {products.filter((p) => p.visible && (soldQty.get(p.name.toLowerCase()) ?? 0) <= 2).map((p) => <div className="adm-recent-row" key={p.id}><span>{stripEmoji(p.name)}</span><small>{soldQty.get(p.name.toLowerCase()) ?? 0} sold</small></div>)}
                </div>
              </div>
            </>
          )}

          {tab === "customers" && (
            <div className="adm-card adm-table-card">
              <div className="adm-table-head"><h3>Customers · {customers.length}</h3>
                <span className="adm-muted">{customers.filter((c) => c.count >= 2).length} repeat · {customers.filter((c) => Date.now() - new Date(c.last).getTime() > 30 * 864e5).length} inactive 30+ days</span>
                <button className="b o adm-small" onClick={() => downloadCsv("mukuberry-customers.csv", [["Name", "Phone", "Orders", "Total spent", "Last order"], ...shownCustomers.map((c) => [c.name, c.phone, c.count, c.spent, c.last.slice(0, 10)])])}>Export CSV</button>
              </div>
              <div className="adm-filters"><input type="search" placeholder="Search name or phone" value={custSearch} onChange={(e) => setCustSearch(e.target.value)} /></div>
              {shownCustomers.length ? shownCustomers.map((c) => (
                <div className="adm-recent-row" key={c.phone}>
                  <span><b>{stripEmoji(c.name)}</b><small>{c.phone} · last {c.last.slice(0, 10)}{c.count >= 2 ? " · repeat buyer" : ""}</small></span>
                  <span>{c.count} orders</span><b>Rs. {c.spent.toLocaleString()}</b>
                  {c.delivered ? <a className="b o adm-small" target="_blank" rel="noopener" href={`https://wa.me/${waNum(c.phone)}?text=${encodeURIComponent(`Thank you, ${c.name}, for choosing Mukuberry! We hope you enjoyed your treats.`)}`}>Thank-you</a> : null}
                </div>
              )) : <p className="adm-muted">No customers yet.</p>}
            </div>
          )}

          {/* ── Banners ───────────────────────────────────────── */}
          {tab === "banners" && ( <> {!showBannerForm ? <button className="b" onClick={() => setShowBannerForm(true)}>+ Add banner</button> : null} {showBannerForm ? <div className="adm-card"><h3>Add banner</h3>
                <p className="adm-muted">Best size: <b>1600 × 900 px</b> (16:9, landscape). Keep the important part in the centre. 3–4 banners look best; they slide automatically.</p>
                <label>Banner picture</label>
                <input type="file" accept="image/*" onChange={async (e) => {
                  const f = e.target.files?.[0];
                  if (f) setBannerImg(await resizeImage(f, 1400, 0.78));
                }} />
                {bannerImg ? <img src={bannerImg} alt="" className="adm-banner-preview" /> : null}
                <label>Opens when tapped (optional, e.g. #shop or a link)</label>
                <input value={bannerLink} onChange={(e) => setBannerLink(e.target.value)} placeholder="#shop" />
                <div className="adm-actions"><button className="b" onClick={addBanner}>Add banner</button><button className="b o" onClick={() => setShowBannerForm(false)}>Cancel</button></div></div> : null}
              <div className="adm-card adm-table-card">
                <div className="adm-table-head"><h3>Banners · {banners.length}</h3></div>
                {banners.length ? banners.map((x, i) => (
                  <div className="adm-list-row" key={x.id}>
                    <img src={x.image} alt="" className="adm-banner-thumb" />
                    <span className="adm-muted">{x.link || "No link"}</span>
                    <span className="adm-row-actions">
                      <button className="adm-icon-btn" onClick={() => moveBanner(i, -1)} aria-label="Move up"><Icon n="chevUp" /></button>
                      <button className="adm-icon-btn" onClick={() => moveBanner(i, 1)} aria-label="Move down"><Icon n="chevDown" /></button>
                      <button className="b d adm-small" onClick={() => del("b", x.id)}>{confirmDelete === "b" + x.id ? "Sure?" : "Delete"}</button>
                    </span>
                  </div>
                )) : <p className="adm-muted adm-empty">No banners yet – the welcome card is showing on Home.</p>}
              </div>
            </>
          )}

          {/* ── Updates ───────────────────────────────────────── */}
          {tab === "updates" && ( <> {!showUpdateForm ? <button className="b" onClick={() => setShowUpdateForm(true)}>+ Add update</button> : null} {showUpdateForm ? <div className="adm-card"><h3>Add update / event</h3>
                <label>Type</label>
                <select value={uForm.kind} onChange={(e) => setUForm({ ...uForm, kind: e.target.value })}>
                  <option>Update</option><option>Event</option>
                </select>
                <label>Title</label>
                <input value={uForm.title} onChange={(e) => setUForm({ ...uForm, title: e.target.value })} />
                <label>Details</label>
                <textarea rows={2} value={uForm.text} onChange={(e) => setUForm({ ...uForm, text: e.target.value })} />
                <label>Date</label>
                <input type="date" value={uForm.date} onChange={(e) => setUForm({ ...uForm, date: e.target.value })} />
                <div className="adm-actions"><button className="b" onClick={addUpdate}>Add</button><button className="b o" onClick={() => setShowUpdateForm(false)}>Cancel</button></div></div> : null}
              <div className="adm-card adm-table-card">
                <div className="adm-table-head"><h3>Updates · {updates.length}</h3></div>
                {updates.length ? updates.map((u) => (
                  <div className="adm-list-row" key={u.id}>
                    <span><b>{stripEmoji(u.kind)}:</b> {stripEmoji(u.title)}<br /><small className="adm-muted">{fmtDate(u.date)}</small></span>
                    <button className="b d adm-small" onClick={() => del("u", u.id)}>{confirmDelete === "u" + u.id ? "Sure?" : "Delete"}</button>
                  </div>
                )) : <p className="adm-muted">No updates yet.</p>}
              </div>
            </>
          )}

          {/* ── Settings ──────────────────────────────────────── */}
          {tab === "site" && (
            <div className="adm-card">
              <h3>Site settings</h3>
              {SITE_FIELDS.map(([k, l, t]) => (
                <div key={k}>
                  <label>{l}</label>
                  {t ? (
                    <textarea rows={3} value={site[k] ?? ""} onChange={(e) => setSite({ ...site, [k]: e.target.value })} />
                  ) : (
                    <input value={site[k] ?? ""} onChange={(e) => setSite({ ...site, [k]: e.target.value })} />
                  )}
                </div>
              ))}
              <button className="b" onClick={saveSite}>Save changes</button>
            </div>
          )}

          {/* ── Change password ───────────────────────────────── */}
          {tab === "password" && (
            <div className="adm-card">
              <h3>Change admin password</h3>
              <p className="adm-muted">You will stay signed in after changing it. Minimum 10 characters.</p>
              <label>Current password</label>
              <input type="password" value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} />
              <label>New password (min 10 characters)</label>
              <input type="password" value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} />
              <label>New password again</label>
              <input type="password" value={pw.again} onChange={(e) => setPw({ ...pw, again: e.target.value })} />
              <button className="b" onClick={changePassword}>Change password</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

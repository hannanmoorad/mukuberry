"use client";

import { useEffect, useMemo, useState } from "react";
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
  const [confirmDelete, setConfirmDelete] = useState("");
  const [bannerImg, setBannerImg] = useState("");
  const [bannerLink, setBannerLink] = useState("");
  const [uForm, setUForm] = useState({ kind: "Update", title: "", text: "", date: new Date().toISOString().slice(0, 10) });
  const [pw, setPw] = useState({ current: "", next: "", again: "" });
  const [collapsed, setCollapsed] = useState(false);
  const [sideOpen, setSideOpen] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  const [openOrder, setOpenOrder] = useState<string | null>(null);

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

  function startEdit(p: Product | null) {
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
      setEdit(null);
      await loadAll();
      flash("Saved");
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
    if (confirmDelete !== key) { setConfirmDelete(key); return; }
    setConfirmDelete("");
    const path = { p: `/api/admin/products/${id}`, b: `/api/admin/banners/${id}`, u: `/api/admin/updates/${id}`, o: `/api/admin/orders/${id}` }[kind];
    await api(path, { method: "DELETE" });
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
    setBannerImg(""); setBannerLink("");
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
    setUForm({ kind: "Update", title: "", text: "", date: new Date().toISOString().slice(0, 10) });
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
            </>
          )}

          {/* ── Products ──────────────────────────────────────── */}
          {tab === "products" && (
            <>
              <div className="adm-card">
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
                  {edit ? <button className="b o" onClick={() => startEdit(null)}>Cancel</button> : null}
                </div>
              </div>

              <div className="adm-card adm-table-card">
                <div className="adm-table-head">
                  <h3>Products · {products.length}</h3>
                  {selected.length ? <span className="adm-muted">{selected.length} selected</span> : null}
                </div>
                {products.length ? (
                  <div className="adm-table-wrap">
                    <table className="adm-table">
                      <thead>
                        <tr><th></th><th>Product</th><th>Category</th><th>Price</th><th>Min qty</th><th>Status</th><th></th></tr>
                      </thead>
                      <tbody>
                        {products.map((p) => (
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
                                <button className="adm-icon-btn" onClick={() => toggleVisible(p)} aria-label={p.visible ? "Hide product" : "Show product"} title={p.visible ? "Hide from shop" : "Show in shop"}><Icon n={p.visible ? "eyeOff" : "eye"} /></button>
                                <button className="adm-icon-btn" onClick={() => startEdit(p)} aria-label="Edit product" title="Edit"><Icon n="pencil" /></button>
                                <button className="adm-icon-btn" style={confirmDelete === "p" + p.id ? { background: "#d9534f", color: "#fff", borderColor: "#d9534f" } : undefined} onClick={() => del("p", p.id)} aria-label="Delete product" title={confirmDelete === "p" + p.id ? "Tap again to confirm delete" : "Delete"}><Icon n="trash" /></button>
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
              <div className="adm-table-head"><h3>Orders · {orders.length}</h3></div>
              {orders.length ? (
                <div className="adm-table-wrap">
                  <table className="adm-table">
                    <thead>
                      <tr><th>Order</th><th>Customer</th><th>Placed</th><th>Payment</th><th>Status</th><th>Total</th><th></th></tr>
                    </thead>
                    <tbody>
                      {orders.map((o) => (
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
                  <button className="b d adm-small" onClick={() => del("o", o.id)}>{confirmDelete === "o" + o.id ? "Sure?" : "Delete order"}</button>
                </div>
              ))}
            </div>
          )}

          {/* ── Banners ───────────────────────────────────────── */}
          {tab === "banners" && (
            <>
              <div className="adm-card">
                <h3>Add banner</h3>
                <p className="adm-muted">Best size: <b>1600 × 900 px</b> (16:9, landscape). Keep the important part in the centre. 3–4 banners look best; they slide automatically.</p>
                <label>Banner picture</label>
                <input type="file" accept="image/*" onChange={async (e) => {
                  const f = e.target.files?.[0];
                  if (f) setBannerImg(await resizeImage(f, 1400, 0.78));
                }} />
                {bannerImg ? <img src={bannerImg} alt="" className="adm-banner-preview" /> : null}
                <label>Opens when tapped (optional, e.g. #shop or a link)</label>
                <input value={bannerLink} onChange={(e) => setBannerLink(e.target.value)} placeholder="#shop" />
                <button className="b" onClick={addBanner}>Add banner</button>
              </div>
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
          {tab === "updates" && (
            <>
              <div className="adm-card">
                <h3>Add update / event</h3>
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
                <button className="b" onClick={addUpdate}>Add</button>
              </div>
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

"use client";

import { useEffect, useState } from "react";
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

export default function AdminPage() {
  const [user, setUser] = useState<string | null>(null);
  const [checking, setChecking] = useState(true);
  const [login, setLogin] = useState({ username: "", password: "" });
  const [loginError, setLoginError] = useState("");
  const [tab, setTab] = useState("products");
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

  if (checking) return <main><div className="box">Loading…</div></main>;

  if (!user) {
    return (
      <main>
        <div className="box admin-login">
          <h2><Icon n="lock" /> Admin login</h2>
          <form onSubmit={doLogin}>
            <label>Username</label>
            <input value={login.username} onChange={(e) => setLogin({ ...login, username: e.target.value })} autoComplete="username" />
            <label>Password</label>
            <input type="password" value={login.password} onChange={(e) => setLogin({ ...login, password: e.target.value })} autoComplete="current-password" />
            {loginError ? <p className="err">{loginError}</p> : null}
            <button className="b" type="submit">Login</button>
          </form>
          <p className="muted">Signed in for 12 hours. 5 wrong attempts lock login for 15 minutes.</p>
          <p><a href="/"><Icon n="chevLeft" /> Back to shop</a></p>
        </div>
      </main>
    );
  }

  const tabs = ["products", "banners", "site", "updates", "orders"];
  return (
    <main className="admin-wrap">
      <h2><Icon n="sliders" /> Admin panel</h2>
      <p className="muted">Signed in as <b>{user}</b> · <a href="/">View shop</a></p>
      <div className="tabs">
        {tabs.map((x) => (
          <button key={x} className={`chip ${tab === x ? "on" : ""}`} onClick={() => setTab(x)}>
            {x[0].toUpperCase() + x.slice(1)}{x === "orders" ? ` (${orders.length})` : ""}
          </button>
        ))}
        <button className="chip" onClick={logout}>Logout</button>
      </div>
      {msg ? <div className="box">{msg}</div> : null}

      {tab === "products" && (
        <>
          <div className="box">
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
            {pForm.image ? <img src={pForm.image} alt="" style={{ width: 120, borderRadius: 12 }} /> : null}
            <label><input type="checkbox" checked={pForm.visible} onChange={(e) => setPForm({ ...pForm, visible: e.target.checked })} /> Visible in shop</label>
            <br />
            <button className="b" onClick={saveProduct}>Save</button>{" "}
            {edit ? <button className="b o" onClick={() => startEdit(null)}>Cancel</button> : null}
          </div>
          {products.map((p) => (
            <div className="box row" key={p.id}>
              <span>{p.visible ? "" : <><Icon n="ban" /> </>}<b>{stripEmoji(p.name)}</b> · Rs. {p.price} · Min {p.minQty} {p.unit}</span>
              <span>
                <button className="b o" onClick={() => startEdit(p)}>Edit</button>{" "}
                <button className="b d" onClick={() => del("p", p.id)}>{confirmDelete === "p" + p.id ? "Sure?" : "Delete"}</button>
              </span>
            </div>
          ))}
        </>
      )}

      {tab === "banners" && (
        <>
          <div className="box">
            <h3>Add banner</h3>
            <p><small>Best size: <b>1600 × 900 px</b> (16:9, landscape). Keep the important part in the centre. 3–4 banners look best; they slide automatically.</small></p>
            <label>Banner picture</label>
            <input type="file" accept="image/*" onChange={async (e) => {
              const f = e.target.files?.[0];
              if (f) setBannerImg(await resizeImage(f, 1400, 0.78));
            }} />
            {bannerImg ? <img src={bannerImg} alt="" style={{ width: "100%", borderRadius: 14, margin: "4px 0 8px" }} /> : null}
            <label>Opens when tapped (optional, e.g. #shop or a link)</label>
            <input value={bannerLink} onChange={(e) => setBannerLink(e.target.value)} placeholder="#shop" />
            <button className="b" onClick={addBanner}>Add banner</button>
          </div>
          {banners.map((x, i) => (
            <div className="box row" key={x.id}>
              <img src={x.image} alt="" style={{ width: 120, height: 68, objectFit: "cover", borderRadius: 12 }} />
              <span>
                <button className="b o" onClick={() => moveBanner(i, -1)} aria-label="Move up"><Icon n="chevUp" /></button>{" "}
                <button className="b o" onClick={() => moveBanner(i, 1)} aria-label="Move down"><Icon n="chevDown" /></button>{" "}
                <button className="b d" onClick={() => del("b", x.id)}>{confirmDelete === "b" + x.id ? "Sure?" : "Delete"}</button>
              </span>
            </div>
          ))}
          {!banners.length && <div className="box">No banners yet – the welcome card is showing on Home.</div>}
        </>
      )}

      {tab === "site" && (
        <div className="box">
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
          <h3 style={{ marginTop: 24 }}>Change admin password</h3>
          <label>Current password</label>
          <input type="password" value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} />
          <label>New password (min 10 characters)</label>
          <input type="password" value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} />
          <label>New password again</label>
          <input type="password" value={pw.again} onChange={(e) => setPw({ ...pw, again: e.target.value })} />
          <button className="b o" onClick={changePassword}>Change password</button>
        </div>
      )}

      {tab === "updates" && (
        <>
          <div className="box">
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
          {updates.map((u) => (
            <div className="box row" key={u.id}>
              <span><b>{stripEmoji(u.kind)}:</b> {stripEmoji(u.title)}</span>
              <button className="b d" onClick={() => del("u", u.id)}>{confirmDelete === "u" + u.id ? "Sure?" : "Delete"}</button>
            </div>
          ))}
        </>
      )}

      {tab === "orders" && (
        orders.length ? orders.map((o) => (
          <div className="box" key={o.id}>
            <div className="row">
              <b>#{o.id} · Rs. {o.total}</b>
              <select style={{ width: "auto" }} value={o.status} onChange={(e) => setOrderStatus(o.id, e.target.value)}>
                {STATUSES.map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
            {stripEmoji(o.customerName)} · {o.phone}<br />
            {stripEmoji(o.address)}<br />
            <b>{o.type === "cod" ? "COD" : "Advance booking for " + (o.neededDate ?? "")}</b><br />
            {o.items.map((i) => `${stripEmoji(i.name)} × ${i.qty}`).join(", ")}
            {o.notes ? <><br /><Icon n="note" /> {stripEmoji(o.notes)}</> : null}
            <br />
            <small className="muted">{o.mailSent ? "Order email sent" : "Order email not sent (check order email setting)"} · {new Date(o.createdAt).toLocaleString()}</small>
            <br />
            <button className="b d" onClick={() => del("o", o.id)}>{confirmDelete === "o" + o.id ? "Sure?" : "Delete"}</button>
          </div>
        )) : <div className="box">No orders yet.</div>
      )}
    </main>
  );
}

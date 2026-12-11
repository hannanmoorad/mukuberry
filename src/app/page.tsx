"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { stripEmoji } from "@/lib/strip-emoji";

/* ── Types ─────────────────────────────────────────────────────────── */
type Product = {
  id: string;
  name: string;
  category: "brownie" | "cake" | "cookie";
  price: number;
  minQty: number;
  unit: string;
  description: string;
  visible: boolean;
  image: string | null;
  sort: number;
};
type Banner = { id: string; image: string; link: string; sort: number };
type UpdateItem = { id: string; kind: string; title: string; text: string; date: string };
type Settings = Record<string, string>;
type SiteData = { settings: Settings; products: Product[]; banners: Banner[]; updates: UpdateItem[] };

const CATN: Record<string, string> = { brownie: "Brownies", cake: "Cakes", cookie: "Cookies" };

/* ── Icons (same line icons as the original file) ──────────────────── */
const IC: Record<string, string> = {
  brownie: '<rect x="3" y="7" width="18" height="12" rx="2"/><path d="M3 13h18M9 7v12M15 7v12M7 4h.01M12 4h.01M17 4h.01"/>',
  cake: '<path d="M20 21v-8a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8"/><path d="M4 16s.5-1 2-1 2.5 2 4 2 2.5-2 4-2 2.5 2 4 2 2-1 2-1M2 21h20M7 8v3M12 8v3M17 8v3M7 4h.01M12 4h.01M17 4h.01"/>',
  cookie: '<path d="M12 2a10 10 0 1 0 10 10 4 4 0 0 1-5-5 4 4 0 0 1-5-5"/><path d="M8.5 8.5v.01M16 15.5v.01M12 12v.01M11 17v.01M7 14v.01"/>',
  home: '<path d="m3 10 9-7 9 7v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22v-8h6v8"/>',
  bag: '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4zM3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>',
  cart: '<circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2 2h2l2.7 12.4a2 2 0 0 0 2 1.6h9.8a2 2 0 0 0 2-1.6L22 7H5"/>',
  check: '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
  phone: '<path d="M22 17v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.4 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.9.6 2.8.7A2 2 0 0 1 22 17z"/>',
  note: '<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z"/>',
  lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  sliders: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
  ban: '<circle cx="12" cy="12" r="10"/><path d="m4.9 4.9 14.2 14.2"/>',
  chev: '<path d="m9 18 6-6-6-6"/>',
  chevUp: '<path d="m18 15-6-6-6 6"/>',
  chevDown: '<path d="m6 9 6 6 6-6"/>',
  chevLeft: '<path d="m15 18-6-6 6-6"/>',
};
const SV: Record<string, string> = {
  instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1"/>',
  facebook: '<path d="M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8z"/>',
  tiktok: '<path d="M16 3v10.5a4.5 4.5 0 1 1-4.5-4.5"/><path d="M16 3c.3 2.5 2 4.2 4.5 4.5"/>',
  whatsapp: '<path d="M3 21l1.7-5A8.5 8.5 0 1 1 8 19.3z"/><path d="M9 9c0 3 3 6 6 6"/>',
  youtube: '<rect x="2" y="5" width="20" height="14" rx="4"/><path d="M10 9l5 3-5 3z"/>',
};
function Icon({ n, className }: { n: string; className?: string }) {
  return (
    <svg className={className ?? "ic"} viewBox="0 0 24 24" dangerouslySetInnerHTML={{ __html: IC[n] ?? "" }} />
  );
}
function SocIcon({ n }: { n: string }) {
  return <svg viewBox="0 0 24 24" dangerouslySetInnerHTML={{ __html: SV[n] ?? "" }} />;
}

// React escapes text automatically; stripEmoji removes any emoji stored
// in the DB so one can never render (see src/lib/strip-emoji.ts).
const esc = (s: string) => stripEmoji(s);
const waLink = (x: string) => {
  const t = (x || "").trim();
  return /^\+?\d[\d\s-]{6,}$/.test(t) ? "https://wa.me/" + t.replace(/\D/g, "") : t;
};
const ymd = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
};
const loadLS = <T,>(key: string, fallback: T): T => {
  try {
    const v = localStorage.getItem(key);
    return v ? (JSON.parse(v) as T) : fallback;
  } catch {
    return fallback;
  }
};

export default function Home() {
  const [data, setData] = useState<SiteData | null>(null);
  const [loadError, setLoadError] = useState("");
  const [page, setPage] = useState("home");
  const [cat, setCat] = useState("all");
  const [cart, setCart] = useState<Record<string, number>>({});
  const [fav, setFav] = useState<Record<string, number>>({});
  const [toast, setToast] = useState("");
  const [hw, setHw] = useState<number | null>(null);
  const [showTop, setShowTop] = useState(false);
  const [done, setDone] = useState<string | null>(null);
  const [lastOrder, setLastOrder] = useState<{ id: string; total: number; items: { n: string; q: number; p: number }[]; n: string; p: string; a: string; t: string; d: string; m: string } | null>(null);
  const [placing, setPlacing] = useState(false);
  const [form, setForm] = useState({ name: "", phone: "", address: "", type: "cod", date: "", notes: "" });
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const bannerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setCart(loadLS("mukuberry_cart", {}));
    setFav(loadLS("mukuberry_fav", {}));
    const onHash = () => setPage(window.location.hash.slice(1) || "home");
    onHash();
    window.addEventListener("hashchange", onHash);
    fetch("/api/public/site")
      .then((r) => r.json())
      .then((d: SiteData) => setData(d))
      .catch(() => setLoadError("Could not load the shop. Please refresh."));
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  // 1000-ideas #17 Back to top — show only after scrolling down.
  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 400);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => { try { localStorage.setItem("mukuberry_cart", JSON.stringify(cart)); } catch { /* ignore */ } }, [cart]);
  useEffect(() => { try { localStorage.setItem("mukuberry_fav", JSON.stringify(fav)); } catch { /* ignore */ } }, [fav]);

  // Banner auto-slide (4s), like the original.
  const banners = data?.banners ?? [];
  useEffect(() => {
    if (banners.length < 2) return;
    const t = setInterval(() => {
      const el = bannerRef.current;
      if (!el) return;
      const i = Math.round(el.scrollLeft / el.clientWidth);
      el.scrollTo({ left: ((i + 1) % el.children.length) * el.clientWidth, behavior: "smooth" });
    }, 4000);
    return () => clearInterval(t);
  }, [banners.length]);

  const showToast = useCallback((m: string) => {
    setToast(m);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 2200);
  }, []);

  const s = data?.settings ?? {};
  const live = useMemo(() => (data?.products ?? []).filter((p) => p.visible), [data]);
  const byId = useMemo(() => new Map(live.map((p) => [p.id, p])), [live]);
  const cartCount = Object.values(cart).reduce((a, b) => a + b, 0);
  const favCount = Object.keys(fav).filter((id) => fav[id]).length;
  const cartIds = Object.keys(cart).filter((id) => byId.has(id));
  const cartTotal = cartIds.reduce((a, id) => a + byId.get(id)!.price * cart[id], 0);
  const hasCake = cartIds.some((id) => byId.get(id)?.category === "cake");
  const leadDays = Math.max(0, parseInt(s.leadDays ?? "2", 10) || 0);

  // Cakes need Advance Booking — switch the form automatically, like the original.
  useEffect(() => {
    if (hasCake) setForm((f) => (f.type === "cod" ? { ...f, type: "adv" } : f));
  }, [hasCake]);

  const add = (id: string) => {
    const p = byId.get(id);
    if (!p) return;
    setCart((c) => ({ ...c, [id]: p.minQty }));
  };
  const chg = (id: string, d: number) => {
    const p = byId.get(id);
    if (!p) return;
    setCart((c) => {
      const q = (c[id] ?? 0) + d;
      const next = { ...c };
      if (q < p.minQty) delete next[id];
      else next[id] = q;
      return next;
    });
  };
  const toggleFav = (id: string) =>
    setFav((f) => {
      const next = { ...f };
      if (next[id]) delete next[id];
      else next[id] = 1;
      return next;
    });

  const hows = useMemo(() => {
    return (s.guide ?? "")
      .split("\n")
      .filter((x) => x.trim())
      .map((x) => {
        const [t, sum, ...r] = x.split("|").map((y) => y.trim());
        return { t, s: sum ?? "", r: r.filter(Boolean) };
      });
  }, [s.guide]);

  const waOrderLink = (o: NonNullable<typeof lastOrder>) => {
    const b = waLink(s.whatsapp ?? "");
    if (!b) return "";
    const t = `New order #${o.id}\nName: ${o.n}\nPhone: ${o.p}\nAddress: ${o.a}\nType: ${o.t === "cod" ? "Cash on Delivery" : "Advance booking for " + o.d}\n` +
      o.items.map((i) => `${i.n} x ${i.q} = Rs. ${i.q * i.p}`).join("\n") +
      `\nTotal: Rs. ${o.total}` + (o.m ? `\nNote: ${o.m}` : "");
    return b + (b.includes("?") ? "&" : "?") + "text=" + encodeURIComponent(t);
  };

  async function placeOrder() {
    const name = form.name.trim(), phone = form.phone.trim(), address = form.address.trim();
    if (!name || !phone || !address) return showToast("Please add name, phone & address");
    if (form.type === "cod" && hasCake) return showToast("Cakes need Advance Booking – please choose it");
    if (phone.replace(/\D/g, "").length < 10) return showToast("Please enter a valid phone number");
    if (form.type === "adv" && !form.date) return showToast("Pick a booking date");
    if (form.type === "adv" && form.date < ymd(leadDays)) return showToast(`Please book at least ${leadDays} days ahead`);
    setPlacing(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name, phone, address, type: form.type,
          neededDate: form.type === "adv" ? form.date : null,
          notes: form.notes,
          items: cartIds.map((id) => ({ productId: id, qty: cart[id] })),
        }),
      });
      const out = await res.json().catch(() => ({}));
      if (!res.ok) return showToast(out.error ?? "Order failed. Please try again.");
      const order = {
        id: out.orderId, total: out.total,
        items: cartIds.map((id) => ({ n: byId.get(id)!.name, q: cart[id], p: byId.get(id)!.price })),
        n: name, p: phone, a: address, t: form.type, d: form.date, m: form.notes,
      };
      setLastOrder(order);
      setDone(out.orderId);
      setCart({});
      setForm({ name: "", phone: "", address: "", type: "cod", date: "", notes: "" });
    } catch {
      showToast("Network error. Please try again.");
    } finally {
      setPlacing(false);
    }
  }

  const card = (p: Product) => (
    <div className="pc" key={p.id}>
      <button className={`hrt ${fav[p.id] ? "on" : ""}`} onClick={() => toggleFav(p.id)} aria-label="Like">
        <Icon n="heart" />
      </button>
      <div className="pi">
        {p.image ? <img src={p.image} alt="" /> : <Icon n={p.category} />}
      </div>
      <b>{esc(p.name)}</b>
      <small>{esc(p.description)}</small>
      <small>Min: {p.minQty} {esc(p.unit)}</small>
      <div className="pr">
        <span>Rs. {p.price}</span>
        {cart[p.id] ? (
          <span className="st">
            <button onClick={() => chg(p.id, -1)}>−</button>
            {cart[p.id]}
            <button onClick={() => chg(p.id, 1)}>+</button>
          </span>
        ) : (
          <button className="b" onClick={() => add(p.id)}>Add</button>
        )}
      </div>
    </div>
  );

  const footerLinks = (s.links ?? "")
    .split("\n")
    .filter((x) => x.trim())
    .map((x) => {
      const [a, b] = x.split("|");
      return { a, b: b ?? "#" };
    });

  if (loadError) return <main><div className="box">{loadError}</div></main>;
  // Loading skeleton — the page never looks blank while /api/public/site
  // is fetching: header + hero + tiles + cards render immediately.
  if (!data) {
    return (
      <>
        <header>
          <div className="logo"><img src="/logo.png" alt="" /><span>Mukuberry</span></div>
          <nav id="nv">
            <a href="#home" className="on">Home</a>
            <a href="#shop">Shop</a>
            <a href="#cart"><Icon n="cart" /> Cart</a>
          </nav>
        </header>
        <main id="app" aria-busy="true">
          <div className="hero skel-hero" aria-hidden="true">
            <div>
              <div className="skel skel-line skel-title" />
              <div className="skel skel-line" />
              <div className="skel skel-line skel-short" />
            </div>
            <div className="skel skel-circle" />
          </div>
          <h2>Shop by category</h2>
          <div className="tiles" aria-hidden="true">
            {[0, 1, 2].map((i) => <div key={i} className="tile skel-tile"><div className="skel skel-circle-sm" /></div>)}
          </div>
          <h2>Fresh favourites</h2>
          <div className="g" aria-hidden="true">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="pc skel-card">
                <div className="skel skel-img" />
                <div className="skel skel-line" />
                <div className="skel skel-line skel-short" />
              </div>
            ))}
          </div>
          <p className="muted" style={{ textAlign: "center" }}>Loading Mukuberry…</p>
        </main>
      </>
    );
  }

  const note = (s.note ?? "").trim();
  // Facebook /people/<name>/<numeric-id> URLs end in a numeric id, so use
  // the last non-numeric segment (e.g. "Mukuberry" -> "@Mukuberry").
  const handle = (u: string) => {
    const parts = u.replace(/\/+$/, "").split("?")[0].split("/").filter(Boolean);
    const name = [...parts].reverse().find((p) => !/^\d+$/.test(p) && p !== "people" && !p.startsWith("profile.php")) ?? parts[parts.length - 1];
    return "@" + (name ?? "").replace(/^@/, "");
  };
  const socials = (["instagram", "tiktok", "facebook"] as const).filter((k) => s[k]);

  return (
    <>
      {/* 1000-ideas #38 Skip to content (focus only — hash is routing) */}
      <a href="#home" className="skip" onClick={(e) => { e.preventDefault(); document.getElementById("app")?.focus(); }}>Skip to content</a>
      <header>
        <div className="logo" onClick={() => { window.location.hash = "home"; }}>
          <img src="/logo.png" alt="" />
          <span id="bn">{esc(s.brand ?? "Mukuberry")}</span>
        </div>
        <nav id="nv">
          <a href="#home" className={page === "home" ? "on" : ""}>Home</a>
          <a href="#shop" className={page === "shop" ? "on" : ""}>Shop</a>
          <a href="#fav" className={page === "fav" ? "on" : ""}>
            <Icon n="heart" /> Favourites{favCount ? ` (${favCount})` : ""}
          </a>
          <a href="#cart" className={page === "cart" ? "on" : ""}>
            <Icon n="cart" /> Cart{cartCount ? ` (${cartCount})` : ""}
          </a>
        </nav>
      </header>
      <div id="nt" className="note" style={{ display: note ? "block" : "none" }}>{esc(note)}</div>

      <main id="app" tabIndex={-1}>
        <div key={page} className="page-anim">
        {page === "shop" ? (
          <>
            <div className="crumbs">
              <button className="backbtn" onClick={() => { window.location.hash = "home"; }}><Icon n="chevLeft" /> Back</button>
              <span><a href="#home">Home</a> <Icon n="chev" /> <b>Shop</b></span>
            </div>
            <h2><Icon n="bag" /> Our Shop</h2>
            <div className="cats">
              {(["all", "brownie", "cake", "cookie"] as const).map((c) => (
                <button key={c} className={`chip ${cat === c ? "on" : ""}`} onClick={() => setCat(c)}>
                  {c === "all" ? "All" : CATN[c]}
                </button>
              ))}
            </div>
            <div className="g" style={{ marginTop: 10 }}>
              {live.filter((p) => cat === "all" || p.category === cat).map(card)}
              {live.filter((p) => cat === "all" || p.category === cat).length === 0 && "Nothing here yet."}
            </div>
          </>
        ) : page === "cart" ? (
          <>
            <div className="crumbs">
              <button className="backbtn" onClick={() => { window.location.hash = "shop"; }}><Icon n="chevLeft" /> Back</button>
              <span><a href="#home">Home</a> <Icon n="chev" /> <a href="#shop">Shop</a> <Icon n="chev" /> <b>Cart</b></span>
            </div>
          <CartView
            done={done} lastOrder={lastOrder} waLink={lastOrder ? waOrderLink(lastOrder) : ""}
            cartIds={cartIds} cart={cart} byId={byId} cartTotal={cartTotal} hasCake={hasCake}
            form={form} setForm={setForm} leadDays={leadDays} placing={placing}
            onPlace={placeOrder} onChg={chg} onKeepShopping={() => { setDone(null); window.location.hash = "shop"; }}
          />
          </>
        ) : page === "fav" ? (
          <>
            <div className="crumbs">
              <button className="backbtn" onClick={() => { window.location.hash = "home"; }}><Icon n="chevLeft" /> Back</button>
              <span><a href="#home">Home</a> <Icon n="chev" /> <b>Favourites</b></span>
            </div>
            <h2><Icon n="heart" /> Your Favourites</h2>
            {live.filter((p) => fav[p.id]).length ? (
              <div className="g">{live.filter((p) => fav[p.id]).map(card)}</div>
            ) : (
              <div className="box">
                <h3>No favourites yet</h3>
                <p>Tap the heart on any treat and it will wait for you here.</p>
                <a className="b" href="#shop"><Icon n="bag" /> Browse the shop</a>
              </div>
            )}
          </>
        ) : page !== "home" && page !== "" ? (
          <div className="box notfound">
            <div className="nf-num">404</div>
            <h2>This page is missing</h2>
            <p>Looks like this sweet little corner does not exist. Let us get you back home.</p>
            <a className="b" href="#home"><Icon n="home" /> Back to Home</a>
          </div>
        ) : (
          <>
            {banners.length ? (
              <div className="bn">
                <div className="bs" id="bs" ref={bannerRef}>
                  {banners.map((x) => (
                    <a key={x.id} className="bi" href={x.link || undefined} target={/^https?:/.test(x.link || "") ? "_blank" : undefined} rel="noopener">
                      <img src={x.image} alt="Banner" />
                    </a>
                  ))}
                </div>
                {banners.length > 1 && (
                  <div className="bd">
                    {banners.map((_, i) => <i key={i} className={i === 0 ? "on" : ""} />)}
                  </div>
                )}
              </div>
            ) : (
              <div className="hero">
                <div>
                  <h1>{esc(s.heroTitle ?? "")}</h1>
                  <p>{esc(s.heroText ?? "")}</p>
                  <a className="b" href="#shop"><Icon n="bag" /> Shop now</a>{" "}
                  <a className="b o" href="#cart">Book in advance</a>
                </div>
                <img src="/logo.png" alt="" />
              </div>
            )}
            <h2>Shop by category</h2>
            <div className="tiles">
              {Object.keys(CATN).map((c) => (
                <div key={c} className="tile" onClick={() => { setCat(c); window.location.hash = "shop"; }}>
                  <i><Icon n={c} /></i>{CATN[c]}
                </div>
              ))}
            </div>
            <h2>Fresh favourites</h2>
            <div className="g">{live.slice(0, 4).map(card)}</div>
            {/* 1000-ideas #14 Order timing note — from the real leadDays
                setting, so it stays true if Hannan changes it in admin. */}
            <div className="box timing-note">
              <Icon n="note" />
              <div>
                <b>Order at least {leadDays} days ahead</b>
                <small>Cakes need Advance Booking. Brownies and cookies can be ordered on Cash on Delivery.</small>
              </div>
            </div>
            {/* 1000-ideas #20 Custom cake invite — uses the real cake
                product from the database, never a hardcoded price. */}
            {(() => {
              const cake = live.find((p) => p.category === "cake");
              if (!cake) return null;
              return (
                <div className="box cake-invite">
                  <span className="di"><Icon n="cake" /></span>
                  <div>
                    <h3>Planning a special cake?</h3>
                    <p>{esc(cake.name)} — Rs. {cake.price}, made to order. Tell us your message, flavour wishes or allergies in Notes at checkout.</p>
                    <a className="b" href="#shop" onClick={() => setCat("cake")}>See cakes</a>
                  </div>
                </div>
              );
            })()}
            <h2>Updates &amp; events</h2>
            {data.updates.length ? data.updates.map((u) => (
              <div className="box" key={u.id}>
                <small><b>{esc(u.kind)}</b> · {esc(u.date)}</small>
                <h3>{esc(u.title)}</h3>
                {esc(u.text)}
              </div>
            )) : <div className="box">Stay tuned!</div>}
            <h2>How it works</h2>
            <div className="steps">
              {hows.map((h, i) => (
                <button key={i} className="box sc" onClick={() => setHw(i)}>
                  <span className="si"><Icon n={["bag", "note", "check", "cake"][i % 4]} /><em>{i + 1}</em></span>
                  <b>{esc(h.t)}</b>
                  <small>{esc(h.s)}</small>
                  <span className="more">View rules <Icon n="chev" /></span>
                </button>
              ))}
            </div>
            <h2>Meet Mukuberry</h2>
            <div className="box me">
              <img src="/logo.png" alt="" />
              <div>
                <p style={{ margin: "0 0 8px" }}>{esc(s.about ?? "")}</p>
                <div className="hps">
                  {socials.map((k) => (
                    <a key={k} className="hp" href={s[k]} target="_blank" rel="noopener">
                      <SocIcon n={k} />{esc(handle(s[k]))}
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}
        </div>
      </main>

      <footer id="ft">
        <h3>{esc(s.brand ?? "Mukuberry")}</h3>
        <small>{esc(s.tagline ?? "")}</small>
        <div className="soc">
          {(Object.keys(SV) as (keyof typeof SV)[]).filter((k) => s[k]).map((k) => (
            <a key={k} href={k === "whatsapp" ? waLink(s[k]) : s[k]} target="_blank" rel="noopener" aria-label={k}>
              <SocIcon n={k} />
            </a>
          ))}
        </div>
        <div>
          {footerLinks.map((l, i) => (
            <a key={i} href={l.b} target={/^https?:/.test(l.b) ? "_blank" : undefined} rel="noopener">{esc(l.a)}</a>
          ))}
        </div>
        {s.phone ? <p><Icon n="phone" />{esc(s.phone)}</p> : null}
        <small>{esc(s.footerText ?? "")}</small>
        {waLink(s.whatsapp ?? "") ? (
          <a className="wf" href={waLink(s.whatsapp ?? "")} target="_blank" rel="noopener" aria-label="WhatsApp">
            <SocIcon n="whatsapp" />
          </a>
        ) : null}
        {/* 1000-ideas #17 Back to top */}
        {showTop ? (
          <button className="totop" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} aria-label="Back to top" title="Back to top">
            <Icon n="chevUp" />
          </button>
        ) : null}
      </footer>
      {/* 1000-ideas #21 Bottom menu on mobile */}
      <nav className="botnav" aria-label="Mobile navigation">
        <a href="#home" className={page === "home" ? "on" : ""}><Icon n="home" /><span>Home</span></a>
        <a href="#shop" className={page === "shop" ? "on" : ""}><Icon n="bag" /><span>Shop</span></a>
        <a href="#fav" className={page === "fav" ? "on" : ""}><Icon n="heart" /><span>Favourites{favCount ? ` (${favCount})` : ""}</span></a>
        <a href="#cart" className={page === "cart" ? "on" : ""}><Icon n="cart" /><span>Cart{cartCount ? ` (${cartCount})` : ""}</span></a>
      </nav>

      <div id="t" style={{ display: toast ? "block" : "none" }}>{toast}</div>

      {hw !== null && hows[hw] && (
        <div className="mdl" onClick={(e) => { if (e.target === e.currentTarget) setHw(null); }}>
          <div className="sheet" role="dialog" aria-modal="true" aria-label="How it works">
            <button className="x" onClick={() => setHw(null)} aria-label="Close">×</button>
            <div className="side">
              {hows.map((x, k) => (
                <button key={k} className={k === hw ? "on" : ""} onClick={() => setHw(k)}>
                  <span className="nb">{k + 1}</span>
                  <span className="st-t">{esc(x.t)}</span>
                </button>
              ))}
            </div>
            <div className="det">
              <div className="di"><Icon n={["bag", "note", "check", "cake"][hw % 4]} /></div>
              <small>Step {hw + 1} of {hows.length}</small>
              <h3>{esc(hows[hw].t)}</h3>
              <p>{esc(hows[hw].s)}</p>
              {hows[hw].r.length ? (
                <>
                  <b>Rules</b>
                  <ul>{hows[hw].r.map((r, i) => <li key={i}><Icon n="check" /><span>{esc(r)}</span></li>)}</ul>
                </>
              ) : null}
              <div className="row">
                <button className="b o" disabled={!hw} onClick={() => setHw(hw - 1)}>Back</button>
                {hw < hows.length - 1 ? (
                  <button className="b" onClick={() => setHw(hw + 1)}>Next</button>
                ) : (
                  <a className="b" href="#shop" onClick={() => setHw(null)}>Shop now</a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

/* ── Cart / checkout ─────────────────────────────────────────────── */
function CartView(props: {
  done: string | null;
  lastOrder: { id: string } | null;
  waLink: string;
  cartIds: string[];
  cart: Record<string, number>;
  byId: Map<string, Product>;
  cartTotal: number;
  hasCake: boolean;
  form: { name: string; phone: string; address: string; type: string; date: string; notes: string };
  setForm: (f: { name: string; phone: string; address: string; type: string; date: string; notes: string }) => void;
  leadDays: number;
  placing: boolean;
  onPlace: () => void;
  onChg: (id: string, d: number) => void;
  onKeepShopping: () => void;
}) {
  const { done, lastOrder, waLink, cartIds, cart, byId, cartTotal, hasCake, form, setForm, leadDays, placing, onPlace, onChg, onKeepShopping } = props;
  if (done) {
    return (
      <div className="box" style={{ textAlign: "center" }}>
        <h2><Icon n="check" /> Order placed!</h2>
        Thank you! Order #{done} is received. We will contact you to confirm.
        <p>
          {lastOrder && waLink ? <a className="b" target="_blank" rel="noopener" href={waLink}>Send order on WhatsApp</a> : null}{" "}
          <a className="b o" href="#shop" onClick={onKeepShopping}>Keep shopping</a>
        </p>
      </div>
    );
  }
  if (!cartIds.length) {
    return <><h2><Icon n="cart" /> Your cart</h2><div className="box">It’s empty. <a href="#shop">Go shopping</a></div></>;
  }
  const set = (k: string, v: string) => setForm({ ...form, [k]: v } as typeof form);
  return (
    <div className="cartv">
      <h2><Icon n="cart" /> Your cart</h2>
      <div className="co">
        <div>
          {cartIds.map((id) => {
            const p = byId.get(id)!;
            return (
              <div className="box row" key={id}>
                <div><b>{esc(p.name)}</b><br /><small>Rs. {p.price} each</small></div>
                <span className="st">
                  <button onClick={() => onChg(id, -1)}>−</button>{cart[id]}<button onClick={() => onChg(id, 1)}>+</button>
                </span>
                <b>Rs. {p.price * cart[id]}</b>
              </div>
            );
          })}
          <div className="box row"><h3>Total</h3><h3>Rs. {cartTotal}</h3></div>
        </div>
        <div className="box">
          <label>Name</label>
          <input value={form.name} onChange={(e) => set("name", e.target.value)} />
          <label>Phone</label>
          <input type="tel" value={form.phone} onChange={(e) => set("phone", e.target.value)} />
          <label>Address</label>
          <textarea rows={2} value={form.address} onChange={(e) => set("address", e.target.value)} />
          <label>Order type</label>
          <select value={form.type} onChange={(e) => set("type", e.target.value)}>
            <option value="cod">Cash on Delivery (COD)</option>
            <option value="adv">Advance Booking (pay advance)</option>
          </select>
          {hasCake ? <small>Your cart has a cake, so Advance Booking is needed.</small> : null}
          <div style={{ display: form.type === "adv" ? "block" : "none" }}>
            <label>Needed on (date)</label>
            <input type="date" min={ymd(leadDays)} value={form.date} onChange={(e) => set("date", e.target.value)} />
          </div>
          <label>Notes (message on cake, allergies…)</label>
          <textarea rows={2} value={form.notes} onChange={(e) => set("notes", e.target.value)} />
          <button className="b" onClick={onPlace} disabled={placing}>{placing ? "Placing…" : "Place order"}</button>
        </div>
      </div>
    </div>
  );
}

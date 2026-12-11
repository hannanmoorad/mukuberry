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
  search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
  share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.7 10.7 6.6-4.4M8.7 13.3l6.6 4.4"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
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

// 1000-ideas #41-44 Search with spelling tolerance (ChatGPT draft).
const normTxt = (v: string) => v.toLowerCase().replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
const lev = (a: string, b: string) => {
  const dp = Array.from({ length: a.length + 1 }, (_, i) => i);
  for (let j = 1; j <= b.length; j++) {
    let prev = dp[0]; dp[0] = j;
    for (let i = 1; i <= a.length; i++) {
      const cur = dp[i];
      dp[i] = Math.min(dp[i] + 1, dp[i - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = cur;
    }
  }
  return dp[a.length];
};
const fuzzyWord = (q: string, target: string) => {
  if (target.includes(q)) return true;
  const max = q.length <= 4 ? 1 : 2;
  return target.split(" ").some((w) => Math.abs(q.length - w.length) <= max && lev(q, w) <= max);
};
const matchesSearch = (p: Product, query: string) => {
  const q = normTxt(query);
  if (!q) return true;
  const hay = `${normTxt(p.name)} ${normTxt(p.description ?? "")} ${normTxt(CATN[p.category] ?? p.category)}`;
  return q.split(" ").every((w) => fuzzyWord(w, hay));
};

export default function Home() {
  const [data, setData] = useState<SiteData | null>(null);
  const [loadError, setLoadError] = useState("");
  const [page, setPage] = useState("home");
  const go = (p: string) => { const path = p === "home" ? "/" : "/" + p; window.history.pushState(null, "", path); setPage(p); window.scrollTo({ top: 0 }); };
  const [cat, setCat] = useState("all");
  const [cart, setCart] = useState<Record<string, number>>({});
  const [fav, setFav] = useState<Record<string, number>>({});
  const [toast, setToast] = useState("");
  const [hw, setHw] = useState<number | null>(null);
  const [showTop, setShowTop] = useState(false);
  const [search, setSearch] = useState("");
  const [searchFocus, setSearchFocus] = useState(false);
  const [recent, setRecent] = useState<string[]>([]);
  const [priceF, setPriceF] = useState("all");
  const [sortBy, setSortBy] = useState("default");
  const [quick, setQuick] = useState<Product | null>(null);
  const [pdQty, setPdQty] = useState(1);
  const [cakeMsg, setCakeMsg] = useState("");
  const [design, setDesign] = useState<Record<string, string>>({ shape: "Round", size: "Medium", flavour: "Chocolate", filling: "None", frosting: "Buttercream", colour: "#c9b8f5", message: "", messageColour: "#ffffff", topper: "None", candles: "None", sprinkles: "None", theme: "", budget: "", dateNeeded: "" });
  const [savedItems, setSavedItems] = useState<{ id: string; qty: number }[]>([]);
  const [undo, setUndo] = useState<{ id: string; qty: number } | null>(null);
  const [gift, setGift] = useState<Record<string, string>>({ ribbon: "", message: "", hidePrice: "", receiverName: "", receiverPhone: "", surprise: "", surpriseNote: "", deliveryDate: "" });
  const [landmark, setLandmark] = useState("");
  const [policyOk, setPolicyOk] = useState(false);
  const [formErr, setFormErr] = useState<Record<string, string>>({});
  const [extra, setExtra] = useState({ fulfil: "delivery", cashNote: "", rider: "", locLink: "", callBefore: false });
  const [orderError, setOrderError] = useState("");
  const [track, setTrack] = useState({ id: "", phone: "" });
  const [trackOut, setTrackOut] = useState<null | { id: string; status: string; type: string; neededDate: string | null; total: number; createdAt: string; items: { name: string; price: number; qty: number; productId: string }[] }>(null);
  const [trackErr, setTrackErr] = useState("");
  const [tracking, setTracking] = useState(false);
  const [help, setHelp] = useState({ faq: 0, name: "", msg: "", flavour: "", taste: "chocolate", occasion: "birthday", budget: "", people: "6", random: "" });
  const [event, setEvent] = useState({ type: "Birthday", name: "", phone: "", date: "", guests: "", budget: "", notes: "" });
  const [helpQ, setHelpQ] = useState("");
  const [botA, setBotA] = useState("");
  const placingRef = useRef(false);
  useEffect(() => {
    setSavedItems(loadLS("mukuberry_saved_items", []));
    const g = loadLS<Record<string, string> | null>("mukuberry_gift_options", null);
    if (g) setGift((p) => ({ ...p, ...g }));
    const savedForm = loadLS<Record<string, string> | null>("mukuberry_checkout_details", null);
    if (savedForm) { setForm((p) => ({ ...p, name: savedForm.name ?? "", phone: savedForm.phone ?? "", address: savedForm.address ?? "", notes: savedForm.notes ?? "" })); setLandmark(savedForm.landmark ?? ""); }
  }, []);
  useEffect(() => { if (!undo) return; const t = setTimeout(() => setUndo(null), 5000); return () => clearTimeout(t); }, [undo]);
  const giftNotes = () => {
    const d: string[] = [];
    if (gift.ribbon) d.push(`Ribbon colour: ${gift.ribbon}`);
    if (gift.message.trim()) d.push(`Gift message: ${gift.message.trim()}`);
    if (gift.hidePrice) d.push("Hide price on slip: Yes");
    if (gift.receiverName.trim()) d.push(`Gift receiver: ${gift.receiverName.trim()}`);
    if (gift.receiverPhone.trim()) d.push(`Receiver phone: ${gift.receiverPhone.trim()}`);
    if (gift.surprise) { d.push("Surprise delivery: Yes"); if (gift.surpriseNote.trim()) d.push(`Surprise note: ${gift.surpriseNote.trim()}`); }
    if (gift.deliveryDate) d.push(`Gift delivery date: ${gift.deliveryDate}`);
    return d.length ? `\n\nGIFT ORDER DETAILS\n${d.join("\n")}` : "";
  };
  useEffect(() => { const d = loadLS<Record<string, string> | null>("mukuberry_cake_design", null); if (d) setDesign((p) => ({ ...p, ...d })); }, []);
  useEffect(() => {
    if (!page.startsWith("product/")) return;
    const id = decodeURIComponent(page.slice(8));
    setPdQty(1);
    try { setCakeMsg(localStorage.getItem(`mukuberry_cake_message_${id}`) ?? ""); } catch { setCakeMsg(""); }
    window.scrollTo({ top: 0 });
  }, [page]);
  const [done, setDone] = useState<string | null>(null);
  const [lastOrder, setLastOrder] = useState<{ id: string; total: number; items: { n: string; q: number; p: number }[]; n: string; p: string; a: string; t: string; d: string; m: string } | null>(null);
  const [placing, setPlacing] = useState(false);
  const [form, setForm] = useState({ name: "", phone: "", address: "", type: "cod", date: "", notes: "" });
  useEffect(() => { try { localStorage.setItem("mukuberry_checkout_details", JSON.stringify({ name: form.name, phone: form.phone, address: form.address, notes: form.notes, landmark })); } catch { /* ignore */ } }, [form.name, form.phone, form.address, form.notes, landmark]);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const bannerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setCart(loadLS("mukuberry_cart", {}));
    setFav(loadLS("mukuberry_fav", {}));
    setRecent(loadLS<string[]>("mukuberry_recent_searches", []).slice(0, 5));
    const fromPath = () => { const h = window.location.hash.slice(1); if (h) { window.history.replaceState(null, "", h === "home" ? "/" : "/" + h); return h; } const path = window.location.pathname.slice(1); return path || "home"; };
    setPage(fromPath());
    const onPop = () => setPage(fromPath());
    window.addEventListener("popstate", onPop);
    const onClick = (e: MouseEvent) => { const a = (e.target as HTMLElement).closest("a"); if (!a) return; const href = a.getAttribute("href") ?? ""; if (/^\/(shop|cart|fav|designer|track|account|help|policies|links|events|product\/[^/]+)?$/.test(href)) { e.preventDefault(); go(href.slice(1) || "home"); } };
    document.addEventListener("click", onClick);
    const cached = loadLS<SiteData | null>("mukuberry_site_cache", null);
    if (cached && cached.products) setData(cached);
    fetch("/api/public/site")
      .then((r) => r.json())
      .then((d: SiteData) => { setData(d); try { localStorage.setItem("mukuberry_site_cache", JSON.stringify(d)); } catch { /* ignore */ } })
      .catch(() => { if (!cached) setLoadError("Could not load the shop. Please refresh."); });
    return () => { window.removeEventListener("popstate", onPop); document.removeEventListener("click", onClick); };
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
  // 1000-ideas #41-60 Search + price filter + sort (one pipeline).
  const shopList = useMemo(() => {
    let r = live.filter((p) => (cat === "all" || p.category === cat) && matchesSearch(p, search));
    if (priceF === "under150") r = r.filter((p) => p.price < 150);
    if (priceF === "150to300") r = r.filter((p) => p.price >= 150 && p.price <= 300);
    if (priceF === "over300") r = r.filter((p) => p.price > 300);
    if (sortBy === "low") r = [...r].sort((a, b) => a.price - b.price);
    if (sortBy === "high") r = [...r].sort((a, b) => b.price - a.price);
    return r;
  }, [live, cat, search, priceF, sortBy]);
  const suggestions = search.trim() ? live.filter((p) => matchesSearch(p, search)).slice(0, 5) : [];
  const popular = [...new Set([...live.map((p) => p.name), ...Object.values(CATN)])].slice(0, 5);
  const saveRecent = (v: string) => {
    const t = v.trim(); if (!t) return;
    const u = [t, ...recent.filter((x) => normTxt(x) !== normTxt(t))].slice(0, 5);
    setRecent(u);
    try { localStorage.setItem("mukuberry_recent_searches", JSON.stringify(u)); } catch { /* ignore */ }
  };
  const resetFilters = () => { setSearch(""); setCat("all"); setPriceF("all"); setSortBy("default"); };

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
    if (placingRef.current || placing) return;
    const name = form.name.trim(), address = form.address.trim();
    let phone = form.phone.replace(/[\s()-]/g, "");
    if (phone.startsWith("0092")) phone = "+92" + phone.slice(4);
    if (phone.startsWith("92") && !phone.startsWith("+")) phone = "+" + phone;
    if (phone.startsWith("+923")) phone = "0" + phone.slice(3);
    const errs: Record<string, string> = {};
    if (name.length < 2) errs.name = "Please enter your name.";
    if (!/^03\d{9}$/.test(phone)) errs.phone = "Enter a valid Pakistani mobile number, e.g. 03001234567.";
    if (extra.fulfil === "delivery" && address.length < 8) errs.address = "Please enter a more complete address.";
    if (!policyOk) errs.policy = "Please agree to be contacted to confirm your order.";
    setFormErr(errs);
    if (Object.keys(errs).length) return showToast("Please fix the highlighted fields");
    if (form.type === "cod" && hasCake) return showToast("Cakes need Advance Booking – please choose it");
    if (form.type === "adv" && !form.date) return showToast("Pick a booking date");
    if (form.type === "adv" && form.date < ymd(leadDays)) return showToast(`Please book at least ${leadDays} days ahead`);
    placingRef.current = true;
    setPlacing(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name, phone, address: extra.fulfil === "pickup" ? "Pickup selected. Pickup address will be shared by the bakery on confirmation." : [address, landmark.trim() ? `Landmark: ${landmark.trim()}` : "", extra.locLink.trim() ? `Google Maps location: ${extra.locLink.trim()}` : ""].filter(Boolean).join("\n"), type: form.type,
          neededDate: form.type === "adv" ? form.date : null,
          notes: form.notes + giftNotes() + [extra.cashNote.trim() && form.type === "cod" ? `\nCash change note: ${extra.cashNote.trim()}` : "", extra.rider.trim() ? `\nDelivery instructions: ${extra.rider.trim()}` : "", extra.callBefore && extra.fulfil === "delivery" ? "\nCustomer requests a call before delivery." : "", `\nFulfilment: ${extra.fulfil === "pickup" ? "Pickup" : "Delivery"}`].join(""),
          items: cartIds.map((id) => ({ productId: id, qty: cart[id] })),
        }),
      });
      const out = await res.json().catch(() => ({}));
      if (!res.ok) { setOrderError(out.error ?? "We couldn't place your order. Please try again."); return; }
      setOrderError("");
      const order = {
        id: out.orderId, total: out.total,
        items: cartIds.map((id) => ({ n: byId.get(id)!.name, q: cart[id], p: byId.get(id)!.price })),
        n: name, p: phone, a: address, t: form.type, d: form.date, m: form.notes,
      };
      setLastOrder(order);
      try { const h = loadLS<unknown[]>("mukuberry_order_history", []); localStorage.setItem("mukuberry_order_history", JSON.stringify([order, ...h].slice(0, 20))); } catch { /* ignore */ }
      setDone(out.orderId);
      setCart({});
      setForm({ name: "", phone: "", address: "", type: "cod", date: "", notes: "" });
      setLandmark(""); setPolicyOk(false);
      try { localStorage.removeItem("mukuberry_checkout_details"); } catch { /* ignore */ }
    } catch {
      setOrderError("Network error. Your details are still saved in this form — please try again.");
    } finally {
      placingRef.current = false;
      setPlacing(false);
    }
  }

  const shareProduct = async (p: Product) => {
    const url = `${window.location.origin}/shop`;
    try {
      if (navigator.share) await navigator.share({ title: p.name, text: p.description || p.name, url });
      else { await navigator.clipboard.writeText(url); showToast("Link copied"); }
    } catch { /* user cancelled share */ }
  };

  const card = (p: Product) => (
    <div className="pc" key={p.id}>
      <button className={`hrt ${fav[p.id] ? "on" : ""}`} onClick={() => toggleFav(p.id)} aria-label="Like">
        <Icon n="heart" />
      </button>
      {p.category === "cake" ? <span className="mto">Made to order</span> : null}
      <div className="pi" role="button" tabIndex={0} aria-label={`View ${p.name}`}
        onClick={() => { go(`product/${p.id}`); }} onKeyDown={(e) => { if (e.key === "Enter") go(`product/${p.id}`); }}>
        {p.image ? <img src={p.image} alt={p.name} loading="lazy" /> : <Icon n={p.category} />}
      </div>
      <b className="pcname" onClick={() => { go(`product/${p.id}`); }}>{esc(p.name)}</b>
      <small className="pcdesc">{esc(p.description)}</small>
      <div className="pcmeta"><span>Min {p.minQty}</span><span>{esc(p.unit)}</span></div>
      {p.category === "cake" ? <small className="prep"><Icon n="clock" /> Order {leadDays} days ahead</small> : null}
      <div className="pr">
        <span>{p.minQty > 1 ? <><small className="from">Starting from</small>Rs. {p.price * p.minQty}<small className="forn"> for {p.minQty}</small></> : <>Rs. {p.price}</>}</span>
        {cart[p.id] ? (
          <span className="st">
            <button onClick={() => chg(p.id, -1)} aria-label="Decrease">−</button>
            {cart[p.id]}
            <button onClick={() => chg(p.id, 1)} aria-label="Increase">+</button>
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
        <div className="splash" role="status" aria-label="Loading Mukuberry">
          <img src="/logo-circle.png" alt="" className="splash-logo" />
          <div className="splash-name">Mukuberry</div>
          <div className="splash-tag">Baking something sweet…</div>
          <div className="splash-bar"><span /></div>
          <div className="splash-dots"><i /><i /><i /></div>
        </div>
        <header>
          <div className="logo"><img src="/logo.png" alt="Mukuberry logo" /><span>Mukuberry</span></div>
          <nav id="nv">
            <a href="/home" className="on">Home</a>
            <a href="/shop">Shop</a>
            <a href="/cart"><Icon n="cart" /> Cart</a>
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
      <a href="/home" className="skip" onClick={(e) => { e.preventDefault(); document.getElementById("app")?.focus(); }}>Skip to content</a>
      <header>
        <div className="logo" onClick={() => { go("home"); }}>
          <img src="/logo.png" alt="Mukuberry logo" />
          <span id="bn">{esc(s.brand ?? "Mukuberry")}</span>
        </div>
        <nav id="nv">
          <a href="/home" className={page === "home" ? "on" : ""}>Home</a>
          <a href="/shop" className={page === "shop" ? "on" : ""}>Shop</a>
          <a href="/fav" className={page === "fav" ? "on" : ""}>
            <Icon n="heart" /> Favourites{favCount ? ` (${favCount})` : ""}
          </a>
          <a href="/cart" className={page === "cart" ? "on" : ""}>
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
              <button className="backbtn" onClick={() => { go("home"); }}><Icon n="chevLeft" /> Back</button>
              <span><a href="/home">Home</a> <Icon n="chev" /> <b>Shop</b></span>
            </div>
            <h2><Icon n="bag" /> Our Shop</h2>
            <div className="searchbox">
              <Icon n="search" />
              <input value={search} placeholder="Search brownies, cakes, flavours..." aria-label="Search treats"
                onChange={(e) => setSearch(e.target.value)}
                onFocus={() => setSearchFocus(true)}
                onBlur={() => setTimeout(() => setSearchFocus(false), 150)}
                onKeyDown={(e) => { if (e.key === "Enter") { saveRecent(search); setSearchFocus(false); } if (e.key === "Escape") setSearch(""); }} />
              {search ? <button className="searchx" aria-label="Clear search" onMouseDown={(e) => e.preventDefault()} onClick={() => setSearch("")}>×</button> : null}
              {searchFocus ? (
                <div className="searchdrop">
                  {!search.trim() ? (
                    <>
                      {recent.length ? (
                        <div className="sd-sec">
                          <div className="sd-head"><span>Recent searches</span><button onMouseDown={(e) => e.preventDefault()} onClick={() => { setRecent([]); try { localStorage.removeItem("mukuberry_recent_searches"); } catch { /* ignore */ } }}>Clear</button></div>
                          {recent.map((x) => <button key={x} className="sd-item" onMouseDown={(e) => e.preventDefault()} onClick={() => { setSearch(x); setSearchFocus(false); }}>{x}</button>)}
                        </div>
                      ) : null}
                      <div className="sd-sec">
                        <div className="sd-head"><span>Popular searches</span></div>
                        <div className="sd-chips">{popular.map((x) => <button key={x} onMouseDown={(e) => e.preventDefault()} onClick={() => { setSearch(x); setSearchFocus(false); }}>{x}</button>)}</div>
                      </div>
                    </>
                  ) : suggestions.length ? (
                    <div className="sd-sec">
                      <div className="sd-head"><span>Suggestions</span></div>
                      {suggestions.map((p) => <button key={p.id} className="sd-item" onMouseDown={(e) => e.preventDefault()} onClick={() => { setSearch(p.name); saveRecent(p.name); setSearchFocus(false); }}><span>{esc(p.name)}</span><small>{CATN[p.category]}</small></button>)}
                    </div>
                  ) : <div className="sd-empty">No matching suggestions yet.</div>}
                </div>
              ) : null}
            </div>
            <div className="cats">
              {(["all", "brownie", "cake", "cookie"] as const).map((c) => (
                <button key={c} className={`chip ${cat === c ? "on" : ""}`} onClick={() => setCat(c)}>
                  {c === "all" ? "All" : CATN[c]}
                </button>
              ))}
            </div>
            <div className="shopbar">
              <div className="cats">
                {([["all", "All prices"], ["under150", "Under Rs.150"], ["150to300", "Rs.150-300"], ["over300", "Over Rs.300"]] as const).map(([v, l]) => (
                  <button key={v} className={`chip ${priceF === v ? "on" : ""}`} onClick={() => setPriceF(v)}>{l}</button>
                ))}
              </div>
              <label className="sortsel">Sort
                <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} aria-label="Sort treats">
                  <option value="default">Default</option>
                  <option value="low">Price: Low to High</option>
                  <option value="high">Price: High to Low</option>
                </select>
              </label>
              <button className="chip" onClick={resetFilters}>Reset filters</button>
            </div>
            <p className="rescount"><b>{shopList.length}</b> {shopList.length === 1 ? "treat" : "treats"}</p>
            {shopList.length ? (
              <div className="g" style={{ marginTop: 10 }}>{shopList.map(card)}</div>
            ) : (
              <div className="box noresults">
                <h3>No treats found</h3>
                <p>Nothing matches that search yet. Try another flavour, or explore these:</p>
                <button className="b" onClick={resetFilters}>Clear all filters</button>
                <div className="g" style={{ marginTop: 14 }}>{live.slice(0, 4).map(card)}</div>
              </div>
            )}
          </>
        ) : page === "cart" ? (
          <>
            <div className="crumbs">
              <button className="backbtn" onClick={() => { go("shop"); }}><Icon n="chevLeft" /> Back</button>
              <span><a href="/home">Home</a> <Icon n="chev" /> <a href="/shop">Shop</a> <Icon n="chev" /> <b>Cart</b></span>
            </div>
          <CartView
            done={done} lastOrder={lastOrder} waLink={lastOrder ? waOrderLink(lastOrder) : ""}
            cartIds={cartIds} cart={cart} byId={byId} cartTotal={cartTotal} hasCake={hasCake}
            form={form} setForm={setForm} leadDays={leadDays} placing={placing}
            onPlace={placeOrder} onChg={chg} onKeepShopping={() => { setDone(null); go("shop"); }}
            landmark={landmark} setLandmark={setLandmark} policyOk={policyOk} setPolicyOk={setPolicyOk} formErr={formErr}
            extra={extra} setExtra={setExtra} orderError={orderError}
          />
          {undo ? (
            <div className="box row undobar"><span>Item removed.</span>
              <button className="b o" onClick={() => { setCart((c) => ({ ...c, [undo.id]: (c[undo.id] ?? 0) + undo.qty })); setUndo(null); }}>Undo</button>
            </div>
          ) : null}
          {hasCake && cartIds.length ? <div className="box cakewarn"><b>Advance Booking required</b> — cakes need ordering at least {leadDays} days ahead.</div> : null}
          {cartIds.length ? (
            <div className="pdacts">
              <a className="b o" href="/shop">Add more treats</a>
              <button className="b o" onClick={async () => {
                const text = ["Mukuberry order", ...cartIds.map((id) => `${byId.get(id)!.name} x ${cart[id]} — Rs. ${byId.get(id)!.price * cart[id]}`), `Total: Rs. ${cartTotal}`].join("\n");
                try { if (navigator.share) await navigator.share({ title: "Mukuberry cart", text }); else { await navigator.clipboard.writeText(text); showToast("Cart summary copied"); } } catch { /* cancelled */ }
              }}><Icon n="share" /> Share cart</button>
              {cartIds.map((id) => (
                <span key={id} className="cartacts">
                  <button className="chip" onClick={() => { const u = [...savedItems.filter((x) => x.id !== id), { id, qty: cart[id] }]; setSavedItems(u); try { localStorage.setItem("mukuberry_saved_items", JSON.stringify(u)); } catch { /* ignore */ } setCart((c) => { const n = { ...c }; delete n[id]; return n; }); showToast("Saved for later"); }}>Save {esc(byId.get(id)!.name)} for later</button>
                  <button className="chip" onClick={() => { setUndo({ id, qty: cart[id] }); setCart((c) => { const n = { ...c }; delete n[id]; return n; }); }}>Remove {esc(byId.get(id)!.name)}</button>
                </span>
              ))}
            </div>
          ) : null}
          {savedItems.filter((x) => byId.has(x.id)).length ? (
            <><h2>Saved for later</h2>
            {savedItems.filter((x) => byId.has(x.id)).map((x) => (
              <div className="box row" key={x.id}><span><b>{esc(byId.get(x.id)!.name)}</b> × {x.qty}</span>
                <span>
                  <button className="b o" onClick={() => { setCart((c) => ({ ...c, [x.id]: (c[x.id] ?? 0) + x.qty })); const u = savedItems.filter((y) => y.id !== x.id); setSavedItems(u); try { localStorage.setItem("mukuberry_saved_items", JSON.stringify(u)); } catch { /* ignore */ } }}>Move to cart</button>{" "}
                  <button className="b o" onClick={() => { const u = savedItems.filter((y) => y.id !== x.id); setSavedItems(u); try { localStorage.setItem("mukuberry_saved_items", JSON.stringify(u)); } catch { /* ignore */ } }}>Remove</button>
                </span>
              </div>
            ))}</>
          ) : null}
          {cartIds.length && live.filter((p) => !cart[p.id]).length ? (
            <><h2>You might also love</h2><div className="g">{live.filter((p) => !cart[p.id]).slice(0, 4).map(card)}</div></>
          ) : null}
          {cartIds.length ? (
            <div className="box">
              <h3>Gift options</h3>
              <div className="cdfield"><label>Ribbon colour (request)</label>
                <div className="cats">{["Pink", "Lavender", "Sky Blue", "White"].map((r) => <button key={r} className={`chip ${gift.ribbon === r ? "on" : ""}`} onClick={() => { const g = { ...gift, ribbon: gift.ribbon === r ? "" : r }; setGift(g); try { localStorage.setItem("mukuberry_gift_options", JSON.stringify(g)); } catch { /* ignore */ } }}>{r}</button>)}</div>
              </div>
              <div className="cdfield"><label>Gift message card</label>
                <textarea className="cdinput" rows={2} maxLength={300} value={gift.message} placeholder="Write a little message..." onChange={(e) => { const g = { ...gift, message: e.target.value }; setGift(g); try { localStorage.setItem("mukuberry_gift_options", JSON.stringify(g)); } catch { /* ignore */ } }} />
              </div>
              <label className="giftcheck"><input type="checkbox" checked={!!gift.hidePrice} onChange={(e) => { const g = { ...gift, hidePrice: e.target.checked ? "yes" : "" }; setGift(g); try { localStorage.setItem("mukuberry_gift_options", JSON.stringify(g)); } catch { /* ignore */ } }} /> Hide price on slip</label>
              <div className="cdfield"><label>Send to another person (optional)</label>
                <input className="cdinput" value={gift.receiverName} placeholder="Receiver name" onChange={(e) => { const g = { ...gift, receiverName: e.target.value }; setGift(g); try { localStorage.setItem("mukuberry_gift_options", JSON.stringify(g)); } catch { /* ignore */ } }} />
                <input className="cdinput" type="tel" value={gift.receiverPhone} placeholder="Receiver phone" style={{ marginTop: 8 }} onChange={(e) => { const g = { ...gift, receiverPhone: e.target.value }; setGift(g); try { localStorage.setItem("mukuberry_gift_options", JSON.stringify(g)); } catch { /* ignore */ } }} />
              </div>
              <label className="giftcheck"><input type="checkbox" checked={!!gift.surprise} onChange={(e) => { const g = { ...gift, surprise: e.target.checked ? "yes" : "" }; setGift(g); try { localStorage.setItem("mukuberry_gift_options", JSON.stringify(g)); } catch { /* ignore */ } }} /> Surprise delivery</label>
              {gift.surprise ? <textarea className="cdinput" rows={2} value={gift.surpriseNote} placeholder="Surprise instructions..." onChange={(e) => { const g = { ...gift, surpriseNote: e.target.value }; setGift(g); try { localStorage.setItem("mukuberry_gift_options", JSON.stringify(g)); } catch { /* ignore */ } }} /> : null}
              <div className="cdfield"><label>Gift delivery date</label>
                <input className="cdinput" type="date" min={ymd(hasCake ? leadDays : 0)} value={gift.deliveryDate} onChange={(e) => { const g = { ...gift, deliveryDate: e.target.value }; setGift(g); try { localStorage.setItem("mukuberry_gift_options", JSON.stringify(g)); } catch { /* ignore */ } }} />
              </div>
              <small className="cdnote">Gift details go with your order notes. Delivery charges, if any, are confirmed separately.</small>
            </div>
          ) : null}
          {cartIds.length ? (
            <div className="floatbar"><span>Total <b>Rs. {cartTotal}</b></span><button className="b" onClick={() => window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" })}>Checkout</button></div>
          ) : null}
          </>
        ) : page === "fav" ? (
          <>
            <div className="crumbs">
              <button className="backbtn" onClick={() => { go("home"); }}><Icon n="chevLeft" /> Back</button>
              <span><a href="/home">Home</a> <Icon n="chev" /> <b>Favourites</b></span>
            </div>
            <h2><Icon n="heart" /> Your Favourites</h2>
            {live.filter((p) => fav[p.id]).length ? (
              <div className="g">{live.filter((p) => fav[p.id]).map(card)}</div>
            ) : (
              <div className="box">
                <h3>No favourites yet</h3>
                <p>Tap the heart on any treat and it will wait for you here.</p>
                <a className="b" href="/shop"><Icon n="bag" /> Browse the shop</a>
              </div>
            )}
          </>
        ) : page === "links" || page === "events" ? (() => {
          const wa = waLink(s.whatsapp ?? "");
          if (page === "links") return (
            <div className="box" style={{ maxWidth: 440, margin: "24px auto", textAlign: "center" }}>
              <img src="/logo.png" alt="Mukuberry logo" style={{ width: 84, height: 84, objectFit: "contain" }} />
              <h2>{esc(s.brand ?? "Mukuberry")}</h2><p>{esc(s.tagline ?? "")}</p>
              <div style={{ display: "grid", gap: 10, marginTop: 16 }}>
                <a className="b" href="/shop">Shop treats</a>
                <a className="b o" href="/designer">Design your cake</a>
                <a className="b o" href="/events">Events &amp; bulk orders</a>
                <a className="b o" href="/track">Track your order</a>
                {wa ? <a className="b o" href={wa} target="_blank" rel="noopener">WhatsApp us</a> : null}
                {socials.map((k) => <a key={k} className="b o" href={s[k]} target="_blank" rel="noopener">{k[0].toUpperCase() + k.slice(1)}</a>)}
              </div>
            </div>
          );
          const summary = `Mukuberry events enquiry\nName: ${event.name}\nPhone: ${event.phone}\nEvent: ${event.type}${event.date ? `\nDate: ${event.date}` : ""}${event.guests ? `\nGuests: ${event.guests}` : ""}${event.budget ? `\nBudget: Rs. ${event.budget}` : ""}${event.notes ? `\nNotes: ${event.notes}` : ""}\nPlease confirm availability and quotation.`;
          return (
            <>
              <div className="crumbs"><button className="backbtn" onClick={() => { go("home"); }}><Icon n="chevLeft" /> Back</button><span><a href="/home">Home</a> <Icon n="chev" /> <b>Events &amp; bulk</b></span></div>
              <h2>Events &amp; bulk orders</h2>
              <p className="cdnote">Weddings, birthdays, school and office orders. Send an enquiry and the bakery will confirm availability and quotation on WhatsApp — no price is promised here.</p>
              <div className="box">
                <div className="cats">{["Wedding", "Birthday", "School", "Office", "Other"].map((t) => <button key={t} className={`chip ${event.type === t ? "on" : ""}`} onClick={() => setEvent({ ...event, type: t })}>{t}</button>)}</div>
                <input className="cdinput" placeholder="Your name" value={event.name} onChange={(e) => setEvent({ ...event, name: e.target.value })} />
                <input className="cdinput" style={{ marginTop: 8 }} placeholder="Phone (03xx-xxxxxxx)" inputMode="tel" autoComplete="tel" value={event.phone} onChange={(e) => setEvent({ ...event, phone: e.target.value })} />
                <input className="cdinput" style={{ marginTop: 8 }} type="date" value={event.date} onChange={(e) => setEvent({ ...event, date: e.target.value })} />
                <input className="cdinput" style={{ marginTop: 8 }} type="number" min="1" placeholder="Expected guests" value={event.guests} onChange={(e) => setEvent({ ...event, guests: e.target.value })} />
                <input className="cdinput" style={{ marginTop: 8 }} type="number" min="1" placeholder="Budget in Rs. (optional)" value={event.budget} onChange={(e) => setEvent({ ...event, budget: e.target.value })} />
                <textarea className="cdinput" style={{ marginTop: 8 }} rows={3} placeholder="Tell us what you need..." value={event.notes} onChange={(e) => setEvent({ ...event, notes: e.target.value })} />
                {wa && event.name.trim() && event.phone.trim() ? <a className="b" style={{ marginTop: 12 }} href={`${wa}${wa.includes("?") ? "&" : "?"}text=${encodeURIComponent(summary)}`} target="_blank" rel="noopener">Send enquiry on WhatsApp</a> : <p className="cdnote">Add your name and phone to send.</p>}
              </div>
            </>
          );
        })() : page === "policies" ? (() => {
          const wa = waLink(s.whatsapp ?? "");
          const items: [string, string][] = [
            ["Privacy", "We use your name, phone and address only to confirm and deliver your order. Your saved details, favourites and order history on this website stay on your own device. We do not sell your information."],
            ["Terms of order", "Placing an order on this website sends us a request. Your order is confirmed only after we contact you on call or WhatsApp and confirm items, price and date."],
            ["Advance Booking", `Cakes need Advance Booking at least ${leadDays} days ahead. Advance amount and payment details are confirmed by the bakery on WhatsApp before your order is confirmed.`],
            ["Cash on Delivery", "For COD orders, please pay in cash when your order arrives. You can tell us in the cart if you will pay with a large note."],
            ["Changes and cancellation", "Need a change or cancellation? Message us on WhatsApp as early as possible with your order ID. Because treats are made to order, changes close to the date may not be possible — we will confirm honestly."],
            ["Refunds", "If something is wrong with your order, contact us on WhatsApp with your order ID and a photo if possible. We will review and resolve it fairly."],
            ["Damaged items", "If your order arrives damaged, please tell us the same day on WhatsApp with a photo so we can help."],
            ["Allergy note", "Our kitchen handles ingredients like milk, egg, wheat, nuts and chocolate. If you have an allergy, please ask us on WhatsApp before ordering and write it in order notes."],
            ["Photos may differ", "Product photos are for guidance. Handmade treats may look slightly different. Custom cake previews on this website are illustrative only."],
            ["Custom cake designs", "Cake Designer sends an enquiry, not a confirmed order. Final design, price and date are confirmed by the bakery on WhatsApp."],
            ["Delivery", "Delivery areas, charges and timing are confirmed by the bakery when we confirm your order. Please keep your phone nearby and answer our confirmation call."],
            ["Your data on this device", "This website saves your cart, favourites, checkout details and order history in your browser (local storage) to make ordering easier. You can delete it anytime from My account."],
            ["Messages", "By placing an order you agree that we may call or WhatsApp you to confirm and deliver that order."],
            ["Stay safe", "We will never ask for your PIN, OTP or card details. Prices are shown before you order, and the bakery confirms every order, delivery charge and advance amount with you directly."],
            ["Complaints", "Use the feedback form on Help & guides or WhatsApp us with your order ID. We read every message."],
          ];
          return (
            <>
              <div className="crumbs"><button className="backbtn" onClick={() => { go("home"); }}><Icon n="chevLeft" /> Back</button><span><a href="/home">Home</a> <Icon n="chev" /> <b>Policies</b></span></div>
              <h2>Policies</h2>
              <p className="cdnote">Plain and simple. Last updated: December 2026.</p>
              {items.map(([t, b]) => <div className="box" key={t}><h3>{t}</h3><p>{b}</p></div>)}
              {wa ? <a className="b" href={wa} target="_blank" rel="noopener">Ask us on WhatsApp</a> : null}
            </>
          );
        })() : page === "help" ? (() => {
          const wa = waLink(s.whatsapp ?? "");
          const waMsg = (t: string) => wa ? `${wa}${wa.includes("?") ? "&" : "?"}text=${encodeURIComponent(t)}` : "";
          const faqs: [string, string][] = [
            ["How can I place an order?", "Add treats to your cart and check out on this website. No account needed. We confirm every order on call or WhatsApp."],
            ["Cash on Delivery or Advance Booking?", "Both are available. Cakes need Advance Booking. Advance amount and payment details are confirmed by the bakery on WhatsApp."],
            ["How early should I order a cake?", `At least ${leadDays} days ahead. Pick your date at checkout.`],
            ["Are there minimum quantities?", "Yes, each product shows its minimum (for example Min 6). Starting price on the card shows the minimum order total."],
            ["Can I send a gift?", "Yes — gift options in the cart: ribbon colour, message card, hide price, receiver details and surprise delivery."],
            ["How do I track my order?", "Use Track order with your order ID and the mobile number used on the order."],
            ["Can I design a custom cake?", "Yes — use the Cake Designer and send your design on WhatsApp. Price and date are confirmed by the bakery."],
          ];
          const quizCat = help.taste === "chocolate" ? "brownie" : help.taste === "light" ? "cookie" : "cake";
          const occCat: Record<string, string> = { birthday: "cake", gift: "cookie", teatime: "cookie", chocolate: "brownie" };
          const budgetN = Number(help.budget);
          const peopleN = Math.max(1, Math.min(500, Math.floor(Number(help.people) || 1)));
          const randomP = live.find((p) => p.id === help.random);
          return (
            <>
              <div className="crumbs"><button className="backbtn" onClick={() => { go("home"); }}><Icon n="chevLeft" /> Back</button><span><a href="/home">Home</a> <Icon n="chev" /> <b>Help &amp; guides</b></span></div>
              <h2>Help &amp; guides</h2>
              <div className="box"><h3>{esc(s.brand ?? "Mukuberry")}</h3><p>{esc(s.tagline ?? "")}</p><p>Brownies · Cakes · Cookies — made to order.</p>
                <div className="pdacts">
                  {wa ? <a className="b" href={wa} target="_blank" rel="noopener"><SocIcon n="whatsapp" /> WhatsApp us</a> : null}
                  {s.phone ? <a className="b o" href={`tel:${String(s.phone).replace(/[^\d+]/g, "")}`}><Icon n="phone" /> {esc(s.phone)}</a> : null}
                  <a className="b o" href="/track">Track order</a><a className="b o" href="/designer">Cake designer</a><a className="b o" href="/shop">Shop</a>
                  <button className="b o" onClick={() => { const w = window.open("", "_blank"); if (!w) return; const rows = live.map((p) => `<tr><td>${esc(p.name)}</td><td>Rs. ${p.price}</td><td>Min ${p.minQty} ${esc(p.unit)}</td></tr>`).join(""); w.document.write(`<html><head><title>Mukuberry Menu</title><style>body{font-family:Arial;padding:36px;color:#3b2f4a}table{width:100%;border-collapse:collapse}td,th{padding:12px;border-bottom:1px solid #ddd;text-align:left}</style></head><body><h1>Mukuberry Menu</h1><table><tr><th>Product</th><th>Price</th><th>Minimum</th></tr>${rows}</table><script>window.onload=()=>window.print()<\/script></body></html>`); w.document.close(); }}>Print menu</button>
                </div>
              </div>
              <h2>Frequently asked questions</h2>
              <input className="cdinput" type="search" placeholder="Search help..." value={helpQ} onChange={(e) => setHelpQ(e.target.value)} />
              <div className="box" style={{ marginTop: 12 }}><h3>Quick answers</h3>
                <div className="cats">{([["How to order", "Add treats to cart and check out. No account needed. We confirm every order on call or WhatsApp."], ["Cake date", `Order cakes at least ${leadDays} days ahead and pick your date at checkout.`], ["Payment", "Cash on Delivery, or Advance Booking for cakes. Advance details are confirmed by the bakery on WhatsApp. Never share your PIN or OTP with anyone."], ["Track order", "Use Track order with your order ID and mobile number. Lost your ID? Message us on WhatsApp with your phone number and we will find it."], ["Allergy", "Tell us the exact allergens on WhatsApp before ordering and write them in order notes."], ["Change or cancel", "Message us on WhatsApp as early as possible with your order ID."]] as [string, string][]).map(([q, a]) => <button key={q} className="chip" onClick={() => setBotA(a)}>{q}</button>)}</div>
                {botA ? <p style={{ marginTop: 10 }}>{botA}</p> : null}
                {wa ? <a className="b o" style={{ marginTop: 10 }} href={wa} target="_blank" rel="noopener">Still need help? WhatsApp us</a> : null}
              </div>
              {faqs.filter(([q, a]) => !helpQ.trim() || (q + a).toLowerCase().includes(helpQ.trim().toLowerCase())).map(([q, a], i) => (
                <div className="box" key={q}>
                  <button className="faqbtn" onClick={() => setHelp({ ...help, faq: help.faq === i ? -1 : i })}>{q}<span>{help.faq === i ? "−" : "+"}</span></button>
                  {help.faq === i ? <p>{a}</p> : null}
                </div>
              ))}
              <div className="box"><h3>Cake care &amp; storage (general guide)</h3>
                <p>Keep cakes flat and cool, carry from the base, keep covered. Brownies and cookies keep best in an airtight container in a cool, dry place. General advice only — follow any instructions given with your order.</p>
                <h3>Serving guide (general)</h3>
                <p>Small cake ~4–6 people, Medium ~8–12, Large ~15–20. Cookies: 1–2 per person is a good start. Actual portions depend on slice size.</p>
              </div>
              <div className="box"><h3>Find your perfect treat</h3>
                <div className="cats">{[["chocolate", "Chocolate craving"], ["light", "Something light"], ["celebration", "Celebration"]].map(([v, l]) => <button key={v} className={`chip ${help.taste === v ? "on" : ""}`} onClick={() => setHelp({ ...help, taste: v })}>{l}</button>)}</div>
                <div className="g">{live.filter((p) => p.category === quizCat).map(card)}</div>
              </div>
              <div className="box"><h3>Occasion helper</h3>
                <div className="cats">{[["birthday", "Birthday"], ["gift", "Gift"], ["teatime", "Tea time"], ["chocolate", "Chocolate craving"]].map(([v, l]) => <button key={v} className={`chip ${help.occasion === v ? "on" : ""}`} onClick={() => setHelp({ ...help, occasion: v })}>{l}</button>)}</div>
                <div className="g">{live.filter((p) => p.category === occCat[help.occasion]).map(card)}</div>
              </div>
              <div className="box"><h3>Budget helper</h3>
                <input className="cdinput" type="number" min="1" value={help.budget} placeholder="Your budget in Rs." onChange={(e) => setHelp({ ...help, budget: e.target.value })} />
                {help.budget && budgetN > 0 ? (live.filter((p) => p.price * p.minQty <= budgetN).length
                  ? <div className="g">{live.filter((p) => p.price * p.minQty <= budgetN).map(card)}</div>
                  : <p>No treats fit that budget at minimum quantity yet.</p>) : null}
              </div>
              <div className="box"><h3>Serving calculator (general estimate)</h3>
                <input className="cdinput" type="number" min="1" max="500" value={help.people} onChange={(e) => setHelp({ ...help, people: e.target.value })} />
                {live.map((p) => { const q = Math.max(p.minQty, Math.ceil(peopleN / 4)); return <div className="cdrow" key={p.id}><span>{esc(p.name)} (min {p.minQty})</span><b>{q} {esc(p.unit)} · Rs. {q * p.price}</b></div>; })}
                <small className="cdnote">Estimate only: about one item per four people, rounded up to the minimum.</small>
              </div>
              <div className="box"><h3>Can&apos;t decide?</h3>
                <button className="b" onClick={() => { if (live.length) setHelp({ ...help, random: live[Math.floor(Math.random() * live.length)].id }); }}>Pick my treat</button>
                {randomP ? <div className="g" style={{ marginTop: 12 }}>{card(randomP)}</div> : null}
              </div>
              <div className="box"><h3>Suggest a flavour</h3>
                <input className="cdinput" value={help.flavour} maxLength={150} placeholder="e.g. Strawberry white chocolate" onChange={(e) => setHelp({ ...help, flavour: e.target.value })} />
                {wa && help.flavour.trim() ? <a className="b" style={{ marginTop: 10 }} href={waMsg(`Hello Mukuberry! I would like to suggest a flavour: ${help.flavour.trim()}`)} target="_blank" rel="noopener">Send suggestion</a> : null}
              </div>
              <div className="box"><h3>Feedback or complaint</h3>
                <input className="cdinput" value={help.name} placeholder="Your name (optional)" onChange={(e) => setHelp({ ...help, name: e.target.value })} />
                <textarea className="cdinput" rows={3} style={{ marginTop: 8 }} value={help.msg} placeholder="Tell us how we can help..." onChange={(e) => setHelp({ ...help, msg: e.target.value })} />
                {wa && help.msg.trim() ? <a className="b" style={{ marginTop: 10 }} href={waMsg(`Mukuberry feedback\nName: ${help.name.trim() || "Not provided"}\nMessage: ${help.msg.trim()}`)} target="_blank" rel="noopener">Send on WhatsApp</a> : null}
              </div>
            </>
          );
        })() : page === "track" || page === "account" ? (() => {
          const history = loadLS<{ id: string; total: number; items: { n: string; q: number; p: number }[]; n: string; p: string; t: string; d: string }[]>("mukuberry_order_history", []);
          const steps = ["New", "Confirmed", "Delivered"];
          const stepIx = trackOut ? (trackOut.status === "Cancelled" ? -1 : Math.max(0, steps.indexOf(trackOut.status))) : 0;
          const wa = waLink(s.whatsapp ?? "");
          return page === "track" ? (
            <>
              <div className="crumbs"><button className="backbtn" onClick={() => { go("home"); }}><Icon n="chevLeft" /> Back</button><span><a href="/home">Home</a> <Icon n="chev" /> <b>Track order</b></span></div>
              <h2>Track your order</h2>
              <div className="box">
                <label>Order ID</label>
                <input className="cdinput" inputMode="numeric" value={track.id} placeholder="e.g. 482913" onChange={(e) => setTrack({ ...track, id: e.target.value })} />
                <label style={{ display: "block", marginTop: 10 }}>Mobile number used on the order</label>
                <input className="cdinput" type="tel" value={track.phone} placeholder="03001234567" onChange={(e) => setTrack({ ...track, phone: e.target.value })} />
                {trackErr ? <p className="ferr">{trackErr}</p> : null}
                <button className="b" disabled={tracking} style={{ marginTop: 12 }} onClick={async () => {
                  setTracking(true); setTrackErr(""); setTrackOut(null);
                  try {
                    const r = await fetch(`/api/orders/track?id=${encodeURIComponent(track.id)}&phone=${encodeURIComponent(track.phone)}`);
                    const o = await r.json().catch(() => ({}));
                    if (!r.ok) setTrackErr(o.error ?? "Could not find that order.");
                    else setTrackOut(o);
                  } catch { setTrackErr("Network error. Please try again."); }
                  setTracking(false);
                }}>{tracking ? "Checking..." : "Track order"}</button>
              </div>
              {trackOut ? (
                <div className="box">
                  <h3>Order #{trackOut.id} — {trackOut.status === "New" ? "Received" : trackOut.status}</h3>
                  {trackOut.status === "Cancelled" ? <p>This order was cancelled. {wa ? <a href={wa} target="_blank" rel="noopener">Ask on WhatsApp</a> : null}</p> : (
                    <div className="trackbar">{steps.map((st, i) => <span key={st} className={i <= stepIx ? "on" : ""}>{st === "New" ? "Received" : st}</span>)}</div>
                  )}
                  {trackOut.items.map((i, ix) => <div className="cdrow" key={ix}><span>{esc(i.name)} × {i.qty}</span><b>Rs. {i.price * i.qty}</b></div>)}
                  <div className="cdrow"><span>Total</span><b>Rs. {trackOut.total}</b></div>
                  {trackOut.neededDate ? <div className="cdrow"><span>Needed on</span><b>{trackOut.neededDate}</b></div> : null}
                  <div className="pdacts">
                    <button className="b o" onClick={() => { const c: Record<string, number> = {}; trackOut.items.forEach((i) => { if (byId.has(i.productId)) c[i.productId] = i.qty; }); if (Object.keys(c).length) { setCart(c); go("cart"); } else showToast("Those items are not available now"); }}>Reorder</button>
                    {wa ? <a className="b o" href={`${wa}${wa.includes("?") ? "&" : "?"}text=${encodeURIComponent(`Hello Mukuberry, about my order #${trackOut.id}`)}`} target="_blank" rel="noopener">Change / cancel request on WhatsApp</a> : null}
                  </div>
                  <small className="cdnote">Status updates when the bakery confirms and delivers. We also confirm on call/WhatsApp.</small>
                </div>
              ) : null}
            </>
          ) : (
            <>
              <div className="crumbs"><button className="backbtn" onClick={() => { go("home"); }}><Icon n="chevLeft" /> Back</button><span><a href="/home">Home</a> <Icon n="chev" /> <b>My account</b></span></div>
              <h2>My account</h2>
              <p className="cdnote">No sign-up needed — your details, favourites, saved design and order history stay on this device only.</p>
              <div className="box">
                <h3>Saved details</h3>
                <div className="cdrow"><span>Name</span><b>{esc(form.name || "Not saved")}</b></div>
                <div className="cdrow"><span>Phone</span><b>{esc(form.phone || "Not saved")}</b></div>
                <div className="cdrow"><span>Address</span><b>{esc(form.address || "Not saved")}</b></div>
                <div className="pdacts">
                  <a className="b o" href="/fav">Favourites ({favCount})</a>
                  <a className="b o" href="/designer">Saved cake design</a>
                  <a className="b o" href="/track">Track order</a>
                  <button className="b o" onClick={() => { ["mukuberry_checkout_details", "mukuberry_order_history", "mukuberry_cake_design", "mukuberry_gift_options", "mukuberry_saved_items"].forEach((k) => { try { localStorage.removeItem(k); } catch { /* ignore */ } }); setForm({ name: "", phone: "", address: "", type: "cod", date: "", notes: "" }); setLandmark(""); setSavedItems([]); showToast("Saved data cleared from this device"); }}>Delete my saved data</button>
                </div>
              </div>
              <h2>Order history (this device)</h2>
              {history.length ? history.map((o) => (
                <div className="box" key={o.id}>
                  <div className="cdrow"><span>Order #{o.id}</span><b>Rs. {o.total}</b></div>
                  {o.items.map((i, ix) => <div className="cdrow" key={ix}><span>{esc(i.n)} × {i.q}</span><b>Rs. {i.p * i.q}</b></div>)}
                  <div className="pdacts">
                    <button className="b o" onClick={() => { setTrack({ id: o.id, phone: o.p }); go("track"); }}>Track</button>
                    <button className="b o" onClick={() => window.print()}>Receipt</button>
                  </div>
                </div>
              )) : <div className="box">No orders on this device yet. <a href="/shop">Go shopping</a></div>}
            </>
          );
        })() : page === "designer" ? (() => {
          const set = (k: string, v: string) => setDesign((d) => ({ ...d, [k]: v }));
          const chips = (label: string, k: string, opts: string[], note?: string) => (
            <div className="cdfield"><label>{label}</label>
              <div className="cats">{opts.map((o) => <button key={o} className={`chip ${design[k] === o ? "on" : ""}`} onClick={() => set(k, o)}>{o}</button>)}</div>
              {note ? <small className="cdnote">{note}</small> : null}
            </div>
          );
          const colours: [string, string][] = [["Lavender", "#c9b8f5"], ["Baby Pink", "#ffc5dc"], ["Sky Blue", "#b8e6ec"], ["Mint", "#c1e8d4"], ["Peach", "#ffd1b8"], ["Butter Yellow", "#f8e6a8"], ["White", "#fffaf5"], ["Lilac", "#dfc9f5"]];
          const wa = waLink(s.whatsapp ?? "");
          const summary: [string, string][] = [["Shape", design.shape], ["Size", design.size], ["Flavour", design.flavour], ["Filling", design.filling], ["Frosting", design.frosting], ["Colour", colours.find((c) => c[1] === design.colour)?.[0] ?? design.colour], ["Message", design.message || "No message"], ["Topper", design.topper], ["Candles", design.candles], ["Sprinkles", design.sprinkles], ["Theme", design.theme || "Not specified"], ["Budget", design.budget ? `Rs. ${design.budget}` : "Not specified"], ["Date needed", design.dateNeeded || "Not selected"]];
          const waText = ["Hello Mukuberry! I would like to enquire about a custom cake.", "", ...summary.map(([a, b]) => `${a}: ${b}`), "", "Please confirm the final price and availability. I understand this is an enquiry, not a confirmed order."].join("\n");
          return (
            <>
              <div className="crumbs">
                <button className="backbtn" onClick={() => { go("home"); }}><Icon n="chevLeft" /> Back</button>
                <span><a href="/home">Home</a> <Icon n="chev" /> <b>Cake Designer</b></span>
              </div>
              <h2><Icon n="cake" /> Design your cake</h2>
              <p className="cdnote">Pick your dream cake below. This sends an enquiry — your cake is confirmed only after the bakery replies and confirms price and date. Reference photo? Send it on WhatsApp with your enquiry.</p>
              <iframe src="/cake-designer.html" title="Live cake designer" className="cdframe" loading="lazy" />
              <div className="cdlayout">
                <div className="box">
                  {chips("Shape", "shape", ["Round", "Square", "Heart", "Number"])}
                  {chips("Size", "size", ["Small", "Medium", "Large"], "Final size confirmed by bakery. General serving guide: Small ~4-6, Medium ~8-12, Large ~15-20 people.")}
                  {chips("Flavour (request)", "flavour", ["Chocolate", "Vanilla", "Red Velvet", "Lotus", "Coffee", "Other"], "Flavours are requests, confirmed by the bakery.")}
                  {chips("Filling", "filling", ["None", "Chocolate", "Cream", "Fruit", "Other"])}
                  {chips("Frosting", "frosting", ["Buttercream", "Whipped cream", "Fondant", "Bakery choice"])}
                  <div className="cdfield"><label>Cake colour</label>
                    <div className="cdsw">{colours.map(([n, v]) => <button key={v} title={n} aria-label={n} className={design.colour === v ? "on" : ""} style={{ background: v }} onClick={() => set("colour", v)} />)}</div>
                  </div>
                  <div className="cdfield"><label>Message on cake</label>
                    <input className="cdinput" maxLength={40} value={design.message} placeholder="e.g. Happy Birthday Sara" onChange={(e) => set("message", e.target.value)} />
                  </div>
                  <div className="cdfield"><label>Message colour</label>
                    <div className="cdsw">{["#ffffff", "#3b2f4a", "#ff9ec4", "#a79af3", "#83bdc9", "#e8a56e"].map((v) => <button key={v} aria-label={`Message colour ${v}`} className={design.messageColour === v ? "on" : ""} style={{ background: v }} onClick={() => set("messageColour", v)} />)}</div>
                  </div>
                  {chips("Topper", "topper", ["None", "Happy Birthday", "Name topper", "Bakery choice"])}
                  {chips("Candles", "candles", ["None", "Standard", "Sparkler", "Number"])}
                  {chips("Sprinkles", "sprinkles", ["None", "Pastel sprinkles", "Chocolate sprinkles"])}
                  <div className="cdfield"><label>Theme</label>
                    <input className="cdinput" maxLength={80} value={design.theme} placeholder="e.g. cartoon, floral" onChange={(e) => set("theme", e.target.value)} />
                  </div>
                  <div className="cdfield"><label>Your budget (Rs., optional)</label>
                    <input className="cdinput" type="number" min="1" value={design.budget} placeholder="Bakery confirms final price" onChange={(e) => set("budget", e.target.value)} />
                  </div>
                  <div className="cdfield"><label>Date needed</label>
                    <input className="cdinput" type="date" min={ymd(leadDays)} value={design.dateNeeded} onChange={(e) => set("dateNeeded", e.target.value)} />
                    <small className="cdnote">At least {leadDays} days ahead. Bakery confirms availability.</small>
                  </div>
                </div>
                <div>
                  <div className="box cdpreview">
                    <div className="cdstage">
                      {design.topper !== "None" ? <div className="cdtopper">{design.topper}</div> : null}
                      <div className={`cdcake ${design.shape.toLowerCase()}`}>
                        <div className="cdtop" style={{ background: design.colour }}>{design.sprinkles !== "None" ? <span className="cdspr"><i /><i /><i /><i /><i /></span> : null}</div>
                        <div className="cdbody" style={{ background: design.colour }} />
                      </div>
                      <div className="cdmsg" style={{ color: design.messageColour }}>{design.message || "Your message here"}</div>
                    </div>
                    <small className="cdnote">Illustrative preview only — final cake may vary.</small>
                  </div>
                  <div className="box">
                    <h3>Design summary</h3>
                    {summary.map(([a, b]) => <div className="cdrow" key={a}><span>{a}</span><b>{b}</b></div>)}
                    <div className="pdacts">
                      <button className="b o" onClick={() => { try { localStorage.setItem("mukuberry_cake_design", JSON.stringify(design)); showToast("Design saved"); } catch { showToast("Could not save"); } }}>Save design</button>
                      <button className="b o" onClick={() => { setDesign({ shape: "Round", size: "Medium", flavour: "Chocolate", filling: "None", frosting: "Buttercream", colour: "#c9b8f5", message: "", messageColour: "#ffffff", topper: "None", candles: "None", sprinkles: "None", theme: "", budget: "", dateNeeded: "" }); try { localStorage.removeItem("mukuberry_cake_design"); } catch { /* ignore */ } }}>Clear</button>
                    </div>
                    {wa ? (
                      design.dateNeeded ? <a className="b pdwa" href={`${wa}${wa.includes("?") ? "&" : "?"}text=${encodeURIComponent(waText)}`} target="_blank" rel="noopener"><SocIcon n="whatsapp" /> Send design on WhatsApp</a>
                      : <p className="cdnote">Select your date needed to send the enquiry.</p>
                    ) : <p className="cdnote">WhatsApp enquiries are unavailable right now.</p>}
                  </div>
                </div>
              </div>
            </>
          );
        })() : page.startsWith("product/") ? (() => {
          const p = live.find((x) => x.id === decodeURIComponent(page.slice(8)));
          if (!p) return (
            <div className="box notfound">
              <h2>Product not found</h2>
              <p>This treat may no longer be available.</p>
              <a className="b" href="/shop">Back to Shop</a>
            </div>
          );
          const qty = Math.max(p.minQty, pdQty || p.minQty);
          const wa = waLink(s.whatsapp ?? "");
          const waAsk = wa ? `${wa}${wa.includes("?") ? "&" : "?"}text=${encodeURIComponent(`Hello Mukuberry! I am interested in ${p.name} (Rs. ${p.price} per ${p.unit}).`)}` : "";
          return (
            <>
              <div className="crumbs">
                <button className="backbtn" onClick={() => { go("shop"); }}><Icon n="chevLeft" /> Back</button>
                <span><a href="/home">Home</a> <Icon n="chev" /> <a href="/shop">Shop</a> <Icon n="chev" /> <b>{esc(p.name)}</b></span>
              </div>
              <div className="pd">
                <div className="pi pdimg">{p.image ? <img src={p.image} alt={p.name} loading="lazy" /> : <Icon n={p.category} />}{p.category === "cake" ? <span className="mto">Made to order</span> : null}</div>
                <div>
                  <small className="qvcat">{CATN[p.category]}</small>
                  <h2 className="pdname">{esc(p.name)}</h2>
                  <p className="pddesc">{esc(p.description)}</p>
                  <div className="pcmeta"><span>Min {p.minQty}</span><span>{esc(p.unit)}</span></div>
                  {p.category === "cake" ? <small className="prep"><Icon n="clock" /> Made to order — order {leadDays} days ahead</small> : null}
                  <div className="pdprice">
                    <div><small>Price per {esc(p.unit)}</small><b>Rs. {p.price}</b></div>
                    <div><small>Your total</small><b className="pdtotal">Rs. {p.price * qty}</b></div>
                  </div>
                  <label className="pdlbl">Quantity</label>
                  <span className="st pdqty">
                    <button onClick={() => setPdQty(Math.max(p.minQty, qty - 1))} aria-label="Decrease">−</button>
                    {qty}
                    <button onClick={() => setPdQty(qty + 1)} aria-label="Increase">+</button>
                  </span>
                  <small className="pdmin">Minimum order: {p.minQty} {esc(p.unit)}</small>
                  {p.category === "cake" ? (
                    <div className="pdmsg">
                      <label htmlFor="cakemsg">Message on cake (optional)</label>
                      <textarea id="cakemsg" maxLength={200} value={cakeMsg} placeholder="Write your cake message here..."
                        onChange={(e) => { setCakeMsg(e.target.value); try { localStorage.setItem(`mukuberry_cake_message_${p.id}`, e.target.value); } catch { /* ignore */ } }} />
                      <small>Saved on this device — please also mention it in checkout Notes so we see it with your order. {cakeMsg.length}/200</small>
                    </div>
                  ) : null}
                  <div className="pdacts">
                    <button className="b" onClick={() => { setCart((c) => ({ ...c, [p.id]: (c[p.id] ?? 0) + qty })); showToast(`${p.name} added to cart`); }}>Add to cart · Rs. {p.price * qty}</button>
                    <button className="b o" onClick={() => toggleFav(p.id)}><Icon n="heart" /> {fav[p.id] ? "Favourited" : "Favourite"}</button>
                    <button className="b o" onClick={() => shareProduct(p)}><Icon n="share" /> Share</button>
                  </div>
                  {waAsk ? <a className="b o pdwa" href={waAsk} target="_blank" rel="noopener"><SocIcon n="whatsapp" /> Ask on WhatsApp</a> : null}
                </div>
              </div>
              <div className="box">
                <h3>A little care goes a long way</h3>
                <p><b>Storage — general tip:</b> keep bakery treats covered and away from direct sunlight, and follow any instructions that come with your order.</p>
                <p><b>Reheating — general tip:</b> brownies taste lovely slightly warm; use gentle heat and check before enjoying.</p>
              </div>
              {live.filter((x) => x.id !== p.id && x.category === p.category).length ? (
                <><h2>You might also like</h2><div className="g">{live.filter((x) => x.id !== p.id && x.category === p.category).slice(0, 4).map(card)}</div></>
              ) : null}
              {live.filter((x) => x.id !== p.id && x.category !== p.category).length ? (
                <><h2>Pairs well with</h2><div className="g">{live.filter((x) => x.id !== p.id && x.category !== p.category).slice(0, 4).map(card)}</div></>
              ) : null}
            </>
          );
        })() : page !== "home" && page !== "" ? (
          <div className="box notfound">
            <div className="nf-num">404</div>
            <h2>This page is missing</h2>
            <p>Looks like this sweet little corner does not exist. Let us get you back home.</p>
            <a className="b" href="/home"><Icon n="home" /> Back to Home</a>
          </div>
        ) : (
          <>
            {banners.length ? (
              <div className="bn">
                <div className="bs" id="bs" ref={bannerRef}>
                  {banners.map((x) => (
                    <a key={x.id} className="bi" href={x.link || undefined} target={/^https?:/.test(x.link || "") ? "_blank" : undefined} rel="noopener">
                      <img src={x.image} alt="Mukuberry banner" loading="lazy" />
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
                  <a className="b" href="/shop"><Icon n="bag" /> Shop now</a>{" "}
                  <a className="b o" href="/cart">Book in advance</a>
                </div>
                <img src="/logo.png" alt="Mukuberry logo" />
              </div>
            )}
            <h2>Shop by category</h2>
            <div className="tiles">
              {Object.keys(CATN).map((c) => (
                <div key={c} className="tile" onClick={() => { setCat(c); go("shop"); }}>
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
                    <a className="b" href="/shop" onClick={() => setCat("cake")}>See cakes</a>{" "}
                    <a className="b o" href="/designer">Design your cake</a>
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
              <img src="/logo.png" alt="Mukuberry logo" />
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
          <a href="/track">Track order</a>
          <a href="/account">My account</a>
          <a href="/help">Help &amp; guides</a>
          <a href="/policies">Policies</a>
          <a href="/events">Events &amp; bulk</a>
          <a href="/links">All links</a>
          <a href="/designer">Cake designer</a>
          {footerLinks.map((l, i) => (
            <a key={i} href={l.b} target={/^https?:/.test(l.b) ? "_blank" : undefined} rel="noopener">{esc(l.a)}</a>
          ))}
        </div>
        {s.phone ? <p><Icon n="phone" />{esc(s.phone)}</p> : null}
        <small>{esc(s.footerText ?? "")}</small>
        <p className="powered">Powered by <a href="https://hannanmoorad.com" target="_blank" rel="noopener">HM Dev</a></p>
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
        <a href="/home" className={page === "home" ? "on" : ""}><Icon n="home" /><span>Home</span></a>
        <a href="/shop" className={page === "shop" ? "on" : ""}><Icon n="bag" /><span>Shop</span></a>
        <a href="/fav" className={page === "fav" ? "on" : ""}><Icon n="heart" /><span>Favourites{favCount ? ` (${favCount})` : ""}</span></a>
        <a href="/cart" className={page === "cart" ? "on" : ""}><Icon n="cart" /><span>Cart{cartCount ? ` (${cartCount})` : ""}</span></a>
      </nav>

      {quick ? (
        <div className="mdl" onClick={(e) => { if (e.target === e.currentTarget) setQuick(null); }}>
          <div className="sheet qv" role="dialog" aria-modal="true" aria-label={quick.name}>
            <button className="x" onClick={() => setQuick(null)} aria-label="Close">×</button>
            <div className="pi qvimg">{quick.image ? <img src={quick.image} alt={quick.name} loading="lazy" /> : <Icon n={quick.category} />}</div>
            <small className="qvcat">{CATN[quick.category]}</small>
            <h3>{esc(quick.name)}</h3>
            <p>{esc(quick.description)}</p>
            <div className="pcmeta"><span>Min {quick.minQty}</span><span>{esc(quick.unit)}</span>{quick.category === "cake" ? <span>Made to order</span> : null}</div>
            {quick.category === "cake" ? <small className="prep"><Icon n="clock" /> Order {leadDays} days ahead</small> : null}
            <div className="pr">
              <span>Rs. {quick.price}<small className="forn"> / {esc(quick.unit)}</small></span>
              {cart[quick.id] ? (
                <span className="st">
                  <button onClick={() => chg(quick.id, -1)} aria-label="Decrease">−</button>
                  {cart[quick.id]}
                  <button onClick={() => chg(quick.id, 1)} aria-label="Increase">+</button>
                </span>
              ) : (
                <button className="b" onClick={() => add(quick.id)}>Add {quick.minQty} · Rs. {quick.price * quick.minQty}</button>
              )}
            </div>
            <div className="qvrow">
              <button className="b o" onClick={() => toggleFav(quick.id)}><Icon n="heart" /> {fav[quick.id] ? "Favourited" : "Favourite"}</button>
              <button className="b o" onClick={() => shareProduct(quick)}><Icon n="share" /> Share</button>
            </div>
          </div>
        </div>
      ) : null}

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
                  <a className="b" href="/shop" onClick={() => setHw(null)}>Shop now</a>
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
  lastOrder: { id: string; total: number; items: { n: string; q: number; p: number }[]; n: string; p: string; a: string; t: string; d: string; m: string } | null;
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
  landmark: string;
  setLandmark: (v: string) => void;
  policyOk: boolean;
  setPolicyOk: (v: boolean) => void;
  formErr: Record<string, string>;
  extra: { fulfil: string; cashNote: string; rider: string; locLink: string; callBefore: boolean };
  setExtra: (e: { fulfil: string; cashNote: string; rider: string; locLink: string; callBefore: boolean }) => void;
  orderError: string;
}) {
  const { done, lastOrder, waLink, cartIds, cart, byId, cartTotal, hasCake, form, setForm, leadDays, placing, onPlace, onChg, onKeepShopping, landmark, setLandmark, policyOk, setPolicyOk, formErr, extra, setExtra, orderError } = props;
  if (done) {
    return (
      <div className="box" style={{ textAlign: "center" }}>
        <div className="confetti" aria-hidden="true">{Array.from({ length: 24 }, (_, i) => <span key={i} style={{ left: `${(i * 37) % 100}%`, animationDelay: `${(i % 8) * 0.08}s` }} />)}</div>
        <h2><Icon n="check" /> Order placed!</h2>
        <p>Thank you for choosing Mukuberry!</p>
        <div className="oid"><small>YOUR ORDER ID</small><b>#{done}</b></div>
        <div style={{ textAlign: "left", margin: "14px 0" }}>
          <b>What happens next?</b>
          <p>1. Order received — we have your details.<br />2. Confirmation — we will call or WhatsApp you to confirm.<br />3. Stay reachable — please keep your phone nearby.</p>
        </div>
        <p>
          {lastOrder && waLink ? <a className="b" target="_blank" rel="noopener" href={waLink}>Send order on WhatsApp</a> : null}{" "}
          <a className="b o" href="/shop" onClick={onKeepShopping}>Keep shopping</a>
        </p>
        <small>Your order ID helps us identify your order on WhatsApp.</small>
        {lastOrder?.t === "adv" ? <div className="osum" style={{ textAlign: "left", marginTop: 12 }}><b>Advance payment reminder</b><p>Please complete advance payment after bakery confirmation so your date stays booked. The bakery will confirm amount and details on WhatsApp.</p></div> : null}
        {lastOrder ? (
          <>
            <div className="receipt" id="mb-print-receipt">
              <h3 style={{ textAlign: "center" }}>Mukuberry — Order Receipt</h3>
              <div className="cdrow"><span>Order ID</span><b>#{lastOrder.id}</b></div>
              <div className="cdrow"><span>Customer</span><b>{esc(lastOrder.n)}</b></div>
              <div className="cdrow"><span>Phone</span><b>{esc(lastOrder.p)}</b></div>
              <div className="cdrow"><span>Address</span><b>{esc(lastOrder.a)}</b></div>
              {lastOrder.d ? <div className="cdrow"><span>Needed on</span><b>{lastOrder.d}</b></div> : null}
              {lastOrder.items.map((i, ix) => <div className="cdrow" key={ix}><span>{esc(i.n)} × {i.q}</span><b>Rs. {i.p * i.q}</b></div>)}
              <div className="cdrow"><span>Total</span><b>Rs. {lastOrder.total}</b></div>
              <small>Thank you for choosing Mukuberry.</small>
            </div>
            <button className="b o" onClick={() => window.print()}>Download / Print receipt</button>
          </>
        ) : null}
      </div>
    );
  }
  if (!cartIds.length) {
    return (
      <>
        <h2><Icon n="cart" /> Your cart</h2>
        <div className="box" style={{ textAlign: "center" }}>
          <h3>Your cart is feeling lonely</h3>
          <p>Discover something delicious and make your day sweeter.</p>
          <a className="b" href="/shop">Explore the bakery</a>{" "}
          <a className="b o" href="/fav">View favourites</a>
        </div>
      </>
    );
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
                <div><b>{esc(p.name)}</b><br /><small>Rs. {p.price} each · Min {p.minQty} {esc(p.unit)}</small>
                  {cart[id] < p.minQty ? <><br /><small className="minwarn">Please order at least {p.minQty}</small></> : null}
                </div>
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
          <h3>Delivery details <span className="chip">No account needed</span></h3>
          <div className="osum">
            {cartIds.map((id) => <div className="cdrow" key={id}><span>{esc(byId.get(id)!.name)} × {cart[id]}</span><b>Rs. {byId.get(id)!.price * cart[id]}</b></div>)}
            <div className="cdrow"><span>Payment</span><b>{form.type === "cod" ? "Cash on Delivery" : "Advance Booking"}</b></div>
            {form.type === "adv" && form.date ? <div className="cdrow"><span>Needed on</span><b>{form.date}</b></div> : null}
            <div className="cdrow"><span>Total</span><b>Rs. {cartTotal}</b></div>
          </div>
          <label>Name</label>
          <input value={form.name} onChange={(e) => set("name", e.target.value)} />
          {formErr.name ? <p className="ferr">{formErr.name}</p> : null}
          <label>Phone</label>
          <input type="tel" inputMode="tel" placeholder="03001234567" value={form.phone} onChange={(e) => set("phone", e.target.value)} />
          {formErr.phone ? <p className="ferr">{formErr.phone}</p> : null}
          <label>Address</label>
          <textarea rows={2} value={form.address} onChange={(e) => set("address", e.target.value)} />
          {formErr.address ? <p className="ferr">{formErr.address}</p> : null}
          <label>Nearby landmark (optional)</label>
          <input value={landmark} placeholder="e.g. Near a well-known building" onChange={(e) => setLandmark(e.target.value)} />
          <label>Order type</label>
          <select value={form.type} onChange={(e) => set("type", e.target.value)}>
            <option value="cod">Cash on Delivery (COD)</option>
            <option value="adv">Advance Booking (pay advance)</option>
          </select>
          {hasCake ? <small>Your cart has a cake, so Advance Booking is needed.</small> : null}
          <div className="osum">
            {form.type === "adv" ? <><b>Advance Booking</b><p>Advance payment details and amount are confirmed by the bakery on WhatsApp before your order is confirmed.</p><div className="cdrow"><span>Advance amount</span><b>To be confirmed</b></div><div className="cdrow"><span>Remaining amount</span><b>To be confirmed</b></div></>
            : <><b>Cash on Delivery</b><p>Pay in cash when your order arrives.</p></>}
          </div>
          {form.type === "cod" ? <><label>Cash change note (optional)</label><input value={extra.cashNote} placeholder="I will pay with Rs. 5000 note" maxLength={100} onChange={(e) => setExtra({ ...extra, cashNote: e.target.value })} /></> : null}
          <label>Delivery or Pickup?</label>
          <div className="cats">
            <button className={`chip ${extra.fulfil === "delivery" ? "on" : ""}`} onClick={() => setExtra({ ...extra, fulfil: "delivery" })}>Delivery</button>
            <button className={`chip ${extra.fulfil === "pickup" ? "on" : ""}`} onClick={() => setExtra({ ...extra, fulfil: "pickup" })}>Pickup</button>
          </div>
          {extra.fulfil === "pickup" ? <p><small>Pickup address will be shared by the bakery on confirmation. Address above is not needed.</small></p> : <>
            <label>Google Maps location link (optional)</label>
            <input type="url" value={extra.locLink} placeholder="Paste your Google Maps link" onChange={(e) => setExtra({ ...extra, locLink: e.target.value })} />
            <label className="giftcheck"><input type="checkbox" checked={extra.callBefore} onChange={(e) => setExtra({ ...extra, callBefore: e.target.checked })} /> Please call me before delivery</label>
          </>}
          <label>Delivery instructions (optional)</label>
          <textarea rows={2} value={extra.rider} placeholder="Any special delivery instructions..." maxLength={500} onChange={(e) => setExtra({ ...extra, rider: e.target.value })} />
          <div className="osum"><b>Before placing your order</b><p>{hasCake ? `Cake orders need at least ${leadDays} days advance notice.` : "Timing for other items will be confirmed by the bakery."}</p></div>
          {hasCake ? <div className="osum"><b>Cake care (general advice)</b><p>Keep the cake flat, store in a cool place, carry from its base.</p></div> : null}
          <div style={{ display: form.type === "adv" ? "block" : "none" }}>
            <label>Needed on (date)</label>
            <input type="date" min={ymd(leadDays)} value={form.date} onChange={(e) => set("date", e.target.value)} />
          </div>
          <label>Notes (message on cake, allergies…)</label>
          <textarea rows={2} value={form.notes} onChange={(e) => set("notes", e.target.value)} />
          <label className="giftcheck"><input type="checkbox" checked={policyOk} onChange={(e) => setPolicyOk(e.target.checked)} /> I agree to be contacted to confirm my order</label>
          {formErr.policy ? <p className="ferr">{formErr.policy}</p> : null}
          <div className="pdacts"><a href="/shop">Back to shop</a>
            <button className="chip" onClick={() => { setForm({ name: "", phone: "", address: "", type: form.type, date: "", notes: "" }); setLandmark(""); try { localStorage.removeItem("mukuberry_checkout_details"); } catch { /* ignore */ } }}>Clear saved details</button>
          </div>
          {orderError ? <div className="osum" role="alert"><b>We couldn&apos;t complete your order</b><p>{orderError}</p><button className="b o" disabled={placing} onClick={onPlace}>Try again</button></div> : null}
          <button className="b" onClick={onPlace} disabled={placing}>{placing ? <><span className="spin" /> Placing your order...</> : "Place order"}</button>
          <small style={{ display: "block", marginTop: 8, opacity: 0.65 }}>Your details are saved on this device only, to make checkout easier.</small>
        </div>
      </div>
    </div>
  );
}

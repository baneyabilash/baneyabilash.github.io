/* Baneya Bilash — shared data layer (shop + admin)
   Live mode: Google Apps Script web app (Google Sheets + Drive).
   Demo mode (no API_URL): data kept in this browser, seeded with sample content. */
(function () {
  const CFG = window.BB_CONFIG || {};
  const API = (CFG.API_URL || "").trim();
  const DEMO_KEY = "bb-demo-v2";
  const CACHE_KEY = "bb-cache-v2";

  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const uid = p => p + "-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const BN = "০১২৩৪৫৬৭৮৯";
  const bnNum = s => String(s).replace(/\d/g, d => BN[d]);
  const money = (n, lang) => { const t = "৳" + Number(n || 0).toLocaleString("en-IN"); return lang === "bn" ? bnNum(t) : t; };
  const store = {
    get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
    del(k) { try { localStorage.removeItem(k); } catch (e) {} }
  };

  /* ---------- drawn placeholder pictures: "art:kind:colour1:colour2" ---------- */
  function art(spec) {
    const [, kind = "plant", a = "#16a34a", b = "#f0743e"] = String(spec).split(":");
    let body;
    if (kind === "dress") body = `<rect width="400" height="400" fill="#ffd1e3"/><circle cx="320" cy="80" r="56" fill="#fff" opacity=".6"/>
      <path d="M140 60 Q200 20 260 60" stroke="#7a5a48" stroke-width="7" fill="none"/>
      <path d="M160 70 L240 70 L262 140 L300 350 L100 350 L138 140Z" fill="${a}"/><path d="M160 70 L240 70 L250 110 L150 110Z" fill="${b}"/>
      <path d="M112 280 L288 280" stroke="${b}" stroke-width="12"/><path d="M106 312 L294 312" stroke="#fff" stroke-width="4" stroke-dasharray="7 9"/>
      <path d="M150 80 C80 140 85 270 110 360 L130 360 C120 270 125 160 180 100Z" fill="#1fa8f0" opacity=".75"/>`;
    else if (kind === "pot") body = `<rect width="400" height="400" fill="#ffd6c2"/><ellipse cx="200" cy="330" rx="120" ry="14" fill="#000" opacity=".1"/>
      <path d="M110 170 L290 170 L268 320 Q200 338 132 320Z" fill="${b}"/><rect x="98" y="150" width="204" height="34" rx="8" fill="${a}"/>
      <path d="M140 230 L260 230" stroke="#fde047" stroke-width="7" stroke-dasharray="8 8"/>`;
    else if (kind === "craft") body = `<rect width="400" height="400" fill="#ffe58a"/><ellipse cx="200" cy="330" rx="130" ry="16" fill="#000" opacity=".1"/>
      <path d="M90 170 Q200 120 310 170 L290 310 Q200 340 110 310Z" fill="${b}"/>
      ${[0, 1, 2, 3, 4].map(i => `<path d="M100 ${195 + i * 24} Q200 ${175 + i * 24} 300 ${195 + i * 24}" stroke="${a}" stroke-width="8" fill="none"/>`).join("")}`;
    else if (kind === "decor") body = `<rect width="400" height="400" fill="#bfe6fb"/><ellipse cx="200" cy="330" rx="90" ry="12" fill="#000" opacity=".1"/>
      <path d="M200 80 C150 80 140 140 160 180 C120 220 130 320 200 325 C270 320 280 220 240 180 C260 140 250 80 200 80Z" fill="${b}"/>
      <path d="M150 230 Q200 210 250 230" stroke="${a}" stroke-width="8" fill="none"/><circle cx="200" cy="270" r="14" fill="${a}"/>`;
    else if (kind === "food") body = `<rect width="400" height="400" fill="#d8f5b8"/><ellipse cx="200" cy="330" rx="110" ry="14" fill="#000" opacity=".1"/>
      <rect x="130" y="130" width="140" height="200" rx="26" fill="${b}"/><rect x="148" y="104" width="104" height="36" rx="8" fill="${a}"/>
      <rect x="150" y="200" width="100" height="70" rx="8" fill="#fff"/><circle cx="200" cy="235" r="18" fill="${a}"/>`;
    else if (kind === "gift") body = `<rect width="400" height="400" fill="#ffd1e3"/><rect x="110" y="170" width="180" height="150" rx="10" fill="${b}"/>
      <rect x="100" y="140" width="200" height="40" rx="8" fill="${a}"/><rect x="190" y="140" width="20" height="180" fill="#fde047"/>
      <path d="M200 140 C170 90 120 110 150 140 M200 140 C230 90 280 110 250 140" stroke="#fde047" stroke-width="12" fill="none"/>`;
    else {
      const leaves = [-62, -35, -10, 14, 38, 64].map((r, i) =>
        `<g transform="rotate(${r} 200 230)"><path d="M200 230 C ${170 - (i % 2) * 10} 170, 180 ${100 + (i % 3) * 10}, 200 ${70 + (i % 3) * 18} C 220 ${100 + (i % 3) * 10}, ${230 + (i % 2) * 10} 170, 200 230Z" fill="${a}" opacity="${0.8 + (i % 3) * 0.08}"/></g>`).join("");
      body = `<rect width="400" height="400" fill="#c8f0d6"/><circle cx="315" cy="85" r="55" fill="#fff" opacity=".7"/>${leaves}
      <ellipse cx="200" cy="350" rx="100" ry="12" fill="#000" opacity=".1"/>
      <path d="M128 232 L272 232 L254 344 Q200 356 146 344Z" fill="${b}"/><rect x="120" y="222" width="160" height="26" rx="7" fill="${b}"/>
      <path d="M150 290 L250 290" stroke="#fde047" stroke-width="5" stroke-dasharray="6 7"/>`;
    }
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400">${body}</svg>`);
  }
  const img = src => !src ? art("art:plant") : String(src).startsWith("art:") ? art(src) : src;

  /* ---------- coupon maths (same rules as the backend) ---------- */
  function applyCoupon(c, subtotal, isFirstOrder) {
    if (!c || !c.active) return { ok: false, reason: "invalid" };
    if (c.expires && new Date(c.expires) < new Date(new Date().toDateString())) return { ok: false, reason: "expired" };
    if (Number(c.min_order) && subtotal < Number(c.min_order)) return { ok: false, reason: "min", min: Number(c.min_order) };
    if (c.first_order && !isFirstOrder) return { ok: false, reason: "first" };
    const v = Number(c.value) || 0;
    const discount = Math.min(subtotal, Math.round(c.type === "flat" ? v : subtotal * v / 100));
    return { ok: true, discount, code: String(c.code).toUpperCase() };
  }

  /* ---------- sample data (demo mode only) ---------- */
  const SEED = {
    settings: {
      shop_name: "Baneya Bilash", shop_name_bn: "বেনীয়া বিলাস",
      headline: "Bring the beauty of green home", headline_bn: "ঘরে আনুন সবুজের বিলাস",
      tagline: "To decorate your own home or to gift someone you love — everything green and beautiful in one place.",
      tagline_bn: "নিজের ঘর সাজাতে বা প্রিয়জনকে উপহার দিতে — সবুজ আর সুন্দরের সবকিছু এক জায়গায়।",
      about: "A beautiful home, a green mind — making your every day a little more beautiful is our work.",
      about_bn: "সুন্দর ঘর, সবুজ মন — আপনার প্রতিদিনকে একটু সুন্দর করাই আমাদের কাজ।",
      announcement: "Cash on delivery all over Bangladesh · Pay with bKash and Nagad · Orders for offices and gifts",
      announcement_bn: "সারা বাংলাদেশে ক্যাশ অন ডেলিভারি · বিকাশ ও নগদে পেমেন্ট · অফিস ও উপহারের অর্ডার নেওয়া হয়",
      offer_show: true, offer_title: "10% off your first order", offer_title_bn: "প্রথম অর্ডারে ১০% ছাড়",
      offer_text: "Enter the code at checkout", offer_text_bn: "চেকআউটে কোডটি লিখুন", offer_code: "BILASH10",
      gift_title: "Offices & gifts", gift_title_bn: "অফিস ও উপহার",
      gift_text: "Office desks, reception or a loved one's birthday — we put together gift packages of plants, pots and handmade items.",
      gift_text_bn: "অফিসের ডেস্ক, রিসেপশন বা প্রিয়জনের জন্মদিন — গাছ, টব আর হাতের কাজ মিলিয়ে উপহার প্যাকেজ বানিয়ে দেওয়া হয়।",
      whatsapp: "", phone: "", messenger: "", facebook: "", instagram: "", email: "",
      address: "Zirabo, Savar, Dhaka", address_bn: "জিরাবো, সাভার, ঢাকা",
      bkash: "", nagad: "", pay_cod: true, pay_bkash: true, pay_nagad: true, advance_outside: true,
      delivery_dhaka: 70, delivery_outside: 130, free_delivery_over: 0,
      delivery_policy: "", delivery_policy_bn: "", return_policy: "", return_policy_bn: "",
      logo: "", hero_image: "", credit_name: "Md. Abid Hassan Mitul", credit_url: "https://abid-mitul.github.io"
    },
    categories: [
      { id: "cat-plants", name: "Indoor Plants", name_bn: "ইনডোর গাছ", art: "plant", image: "", sort: 1, active: true, coming_soon: false },
      { id: "cat-care", name: "Pots, Soil & Care", name_bn: "টব, মাটি ও যত্ন", art: "pot", image: "", sort: 2, active: true, coming_soon: false },
      { id: "cat-dress", name: "Ladies' Dresses", name_bn: "মেয়েদের পোশাক", art: "dress", image: "", sort: 3, active: true, coming_soon: false },
      { id: "cat-craft", name: "Handicraft", name_bn: "হস্তশিল্প", art: "craft", image: "", sort: 4, active: true, coming_soon: false },
      { id: "cat-decor", name: "Home Décor", name_bn: "ঘর সাজানো", art: "decor", image: "", sort: 5, active: true, coming_soon: false },
      { id: "cat-food", name: "Agro Food", name_bn: "কৃষিপণ্য", art: "food", image: "", sort: 6, active: true, coming_soon: false },
      { id: "cat-gift", name: "Gift Packages", name_bn: "উপহার প্যাকেজ", art: "gift", image: "", sort: 7, active: true, coming_soon: false }
    ],
    products: [
      { id: "p-snake", name: "Snake Plant in clay pot", name_bn: "স্নেক প্ল্যান্ট, মাটির টবে", category: "cat-plants", price: 650, sale_price: "", stock: 12, images: ["art:plant:#16a34a:#f0743e"], option_label: "Pot size", option_label_bn: "টবের মাপ", options: "6 inch, 8 inch", details: "Light: Low to bright indirect\nWater: Every 2–3 weeks", details_bn: "আলো: কম থেকে উজ্জ্বল পরোক্ষ\nপানি: ২–৩ সপ্তাহ পরপর", description: "Hardy, upright leaves; very easy to keep.", description_bn: "শক্তপোক্ত খাড়া পাতা, যত্ন খুব সহজ।", featured: true, is_new: false, active: true, sort: 1 },
      { id: "p-pothos", name: "Money Plant, hanging pot", name_bn: "মানি প্ল্যান্ট, ঝুলন্ত টব", category: "cat-plants", price: 350, sale_price: 300, stock: 20, images: ["art:plant:#65c22b:#f89a6a"], option_label: "", option_label_bn: "", options: "", details: "Light: Medium indirect\nWater: When top soil is dry", details_bn: "আলো: মাঝারি পরোক্ষ\nপানি: ওপরের মাটি শুকালে", description: "Trailing leaves for shelves and windows.", description_bn: "তাক আর জানালার জন্য লতানো পাতা।", featured: true, is_new: false, active: true, sort: 2 },
      { id: "p-three", name: "Cotton three-piece, hand-stitched", name_bn: "সুতি থ্রি-পিস, হাতের কাজ", category: "cat-dress", price: 1850, sale_price: 1650, stock: 6, images: ["art:dress:#16a34a:#fbbf24"], option_label: "Size", option_label_bn: "সাইজ", options: "M, L, XL", details: "Fabric: Cotton\nPieces: Kameez, salwar, dupatta", details_bn: "কাপড়: সুতি\nপিস: কামিজ, সালোয়ার, ওড়না", description: "Soft cotton three-piece for everyday wear.", description_bn: "প্রতিদিন পরার আরামদায়ক সুতি থ্রি-পিস।", featured: true, is_new: true, active: true, sort: 3 },
      { id: "p-basket", name: "Cane basket, nakshi weave", name_bn: "বেতের ঝুড়ি, নকশি বুনন", category: "cat-craft", price: 550, sale_price: "", stock: 8, images: ["art:craft:#e91e74:#f0743e"], option_label: "", option_label_bn: "", options: "", details: "Material: Cane\nSize: Medium", details_bn: "উপকরণ: বেত\nমাপ: মাঝারি", description: "Handwoven basket for plants or storage.", description_bn: "গাছ বা জিনিস রাখার হাতে বোনা ঝুড়ি।", featured: true, is_new: true, active: true, sort: 4 },
      { id: "p-pot", name: "Painted clay pot", name_bn: "রং করা মাটির টব", category: "cat-care", price: 250, sale_price: "", stock: 15, images: ["art:pot:#1fa8f0:#f0743e"], option_label: "Size", option_label_bn: "মাপ", options: "6 inch, 8 inch", details: "", details_bn: "", description: "Hand-painted clay pot with drainage hole.", description_bn: "ড্রেনেজসহ হাতে রং করা মাটির টব।", featured: false, is_new: false, active: true, sort: 5 },
      { id: "p-honey", name: "Sundarbans honey, 500 g", name_bn: "সুন্দরবনের মধু, ৫০০ গ্রাম", category: "cat-food", price: 750, sale_price: "", stock: 10, images: ["art:food:#16a34a:#fbbf24"], option_label: "", option_label_bn: "", options: "", details: "", details_bn: "", description: "Natural honey in a glass jar.", description_bn: "কাচের বোতলে প্রাকৃতিক মধু।", featured: false, is_new: false, active: true, sort: 6 },
      { id: "p-vase", name: "Terracotta vase", name_bn: "টেরাকোটা ফুলদানি", category: "cat-decor", price: 480, sale_price: "", stock: 0, images: ["art:decor:#16a34a:#f0743e"], option_label: "", option_label_bn: "", options: "", details: "", details_bn: "", description: "Handmade terracotta vase.", description_bn: "হাতে তৈরি টেরাকোটা ফুলদানি।", featured: false, is_new: false, active: true, sort: 7 },
      { id: "p-gift", name: "Desk plant gift box", name_bn: "ডেস্ক প্ল্যান্ট উপহার বক্স", category: "cat-gift", price: 1200, sale_price: "", stock: "", images: ["art:gift:#16a34a:#f0428a"], option_label: "", option_label_bn: "", options: "", details: "", details_bn: "", description: "A small plant, pot and card, gift-wrapped.", description_bn: "ছোট গাছ, টব আর কার্ড — উপহারের মোড়কে।", featured: false, is_new: true, active: true, sort: 8 }
    ],
    coupons: [{ id: "c-bilash10", code: "BILASH10", type: "percent", value: 10, min_order: 0, first_order: true, expires: "", active: true }],
    posts: [],
    reviews: [],
    orders: []
  };

  const demoDB = () => { let d = store.get(DEMO_KEY); if (!d) { d = JSON.parse(JSON.stringify(SEED)); store.set(DEMO_KEY, d); } d.reviews = d.reviews || []; return d; };
  const publicReview = r => ({ id: r.id, date: r.date, name: r.name, rating: r.rating, text: r.text, photo: r.photo, product: r.product, featured: r.featured });
  const saveDemo = d => store.set(DEMO_KEY, d);

  async function call(action, payload = {}) {
    const res = await fetch(API, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ action, ...payload }) });
    const out = await res.json();
    if (!out.ok) throw new Error(out.error || "Request failed");
    return out.data;
  }
  const bySort = (a, b) => (Number(a.sort) || 0) - (Number(b.sort) || 0);
  const normalise = d => {
    d.categories = (d.categories || []).sort(bySort); d.products = (d.products || []).sort(bySort);
    d.posts = (d.posts || []).sort((a, b) => String(b.date).localeCompare(String(a.date)));
    d.reviews = (d.reviews || []).sort((a, b) => String(b.date).localeCompare(String(a.date)));
    return d;
  };
  const firstOrder = (orders, phone) => !orders.some(o => o.phone === phone && o.status !== "Cancelled");
  const unitPrice = p => Number(p.sale_price) > 0 && Number(p.sale_price) < Number(p.price) ? Number(p.sale_price) : Number(p.price);

  const BB = {
    demo: !API, esc, uid, money, bnNum, img, art, store, applyCoupon, unitPrice,
    cached() { return API ? store.get(CACHE_KEY) : null; },

    async load() {
      if (!API) {
        const d = demoDB();
        return normalise({ settings: d.settings, categories: d.categories.filter(c => c.active), products: d.products.filter(p => p.active), posts: d.posts.filter(p => p.published), reviews: d.reviews.filter(r => r.status === "Approved").map(publicReview) });
      }
      const res = await fetch(API + "?action=catalog"); const out = await res.json();
      if (!out.ok) throw new Error(out.error);
      store.set(CACHE_KEY, out.data); return normalise(out.data);
    },

    async checkCoupon(code, subtotal, phone) {
      if (!API) {
        const d = demoDB(); const c = d.coupons.find(x => String(x.code).toUpperCase() === String(code).trim().toUpperCase());
        return applyCoupon(c, subtotal, firstOrder(d.orders, phone));
      }
      return call("checkCoupon", { code, subtotal, phone });
    },

    async placeOrder(order) {
      if (!API) {
        const d = demoDB(), s = d.settings;
        order.items.forEach(i => { const p = d.products.find(x => x.id === i.id); if (p) { i.price = unitPrice(p); if (p.stock !== "" && p.stock != null) p.stock = Math.max(0, Number(p.stock) - i.qty); } });
        const sub = order.items.reduce((t, i) => t + i.price * i.qty, 0);
        let discount = 0, coupon = "";
        if (order.coupon) {
          const c = d.coupons.find(x => String(x.code).toUpperCase() === order.coupon.toUpperCase());
          const r = applyCoupon(c, sub, firstOrder(d.orders, order.phone));
          if (!r.ok) throw new Error("coupon:" + r.reason); discount = r.discount; coupon = r.code;
        }
        const free = Number(s.free_delivery_over) > 0 && sub >= Number(s.free_delivery_over);
        const delivery = free ? 0 : Number(order.area === "outside" ? s.delivery_outside : s.delivery_dhaka) || 0;
        const rec = { ...order, id: "BB" + String(Date.now()).slice(-7), date: new Date().toISOString(), source: "Website", status: "New",
          payment_status: "Unpaid", subtotal: sub, discount, coupon, delivery, total: sub - discount + delivery };
        d.orders.unshift(rec); saveDemo(d); return rec;
      }
      return call("placeOrder", { order });
    },

    async submitReview(r, file) {
      const rec = { name: String(r.name || "").trim().slice(0, 60), rating: Math.max(1, Math.min(5, parseInt(r.rating, 10) || 5)),
        text: String(r.text || "").trim().slice(0, 1000), product: String(r.product || "") };
      if (!API) {
        const d = demoDB();
        d.reviews.unshift({ ...rec, id: uid("r"), date: new Date().toISOString(), status: "Pending", featured: false, photo: file ? await shrink(file, 700, 0.75) : "" });
        saveDemo(d); return true;
      }
      if (file) rec.photo_data = (await shrink(file, 1000, 0.8)).split(",")[1];
      return call("submitReview", { review: rec });
    },

    resetDemo() { store.del(DEMO_KEY); },
    shrink,
    _demo: { get: () => demoDB(), save: d => saveDemo(d) }
  };

  function shrink(file, max, q) {
    return new Promise((ok, bad) => {
      const r = new FileReader(); r.onerror = bad;
      r.onload = () => {
        const im = new Image(); im.onerror = () => bad(new Error("Not an image"));
        im.onload = () => {
          const k = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement("canvas");
          c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
          const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height);
          ok(c.toDataURL("image/jpeg", q));
        };
        im.src = r.result;
      };
      r.readAsDataURL(file);
    });
  }
  window.BB = BB;
})();

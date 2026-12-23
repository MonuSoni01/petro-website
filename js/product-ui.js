/* PETRO PRODUCT PARTS shared by the home page, Our Products and the product page:
   helpers, the product card, and the enquiry list (add several products, send one enquiry).
   Product data comes from product-api-list.js and is never changed here. */
import products from './product-api-list.js';

export { products };

export const LABELS = {
  "stainless-steel": "Stainless Steel",
  "bath-accessories": "Bath Accessories",
  "hardware": "Hardware"
};

export const safe = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

export const slugify = text => String(text).toLowerCase().trim().replace(/\s+/g, "-").replace(/[^\w\-]+/g, "").replace(/\-\-+/g, "-");
export const slugOf = p => slugify(p.slug || p.title);
export const urlOf = p => "/bath-products/product.html?" + slugOf(p);
export const labelOf = p => LABELS[p.category] || "Products";
export const plain = v => String(v ?? "").replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
export const priceOf = p => Number(String(p.newPrice ?? "").replace(/[^\d.]/g, "").replace(/\.$/, "")) || 0;
export const priceText = p => {
  const n = priceOf(p);
  return n ? "₹" + n.toLocaleString("en-IN", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2 }) : String(p.newPrice || "Price on request");
};
export const imageOf = p => p.main_image || Object.values(p.images || {}).find(v => v && v.length)?.[0] || "";

export function codeOf(p) {
  const row = (p.table || []).find(r => ["itemcode", "productcode", "code", "sku"].includes(plain(r.label).toLowerCase().replace(/[^a-z]/g, "")));
  return row ? plain(row.value) : "";
}

export function card(p, i = 0, opts = {}) {
  const url = urlOf(p), stars = Number(p.ratingStars), code = codeOf(p), on = has(slugOf(p));
  const media = p.main_image
    ? `<img src="${safe(p.main_image)}" alt="${safe(plain(p.title))}" loading="lazy">`
    : p.main_video ? `<video src="${safe(p.main_video)}" autoplay muted loop playsinline></video>` : `<img src="${safe(imageOf(p))}" alt="${safe(plain(p.title))}" loading="lazy">`;
  return `
<article class="ph-prod" style="animation-delay:${Math.min(i, 11) * 45}ms">
  <a class="ph-prod__pic" href="${url}" tabindex="-1" aria-hidden="true">${media}<span class="ph-prod__cat">${labelOf(p)}</span></a>
  <div class="ph-prod__body">
    ${opts.code && code && code.length < 24 ? `<span class="ph-prod__code">${safe(code)}</span>` : ""}
    <h3><a href="${url}">${safe(plain(p.title))}</a></h3>
    ${stars ? `<span class="ph-prod__rate"><i class="fa-solid fa-star" aria-hidden="true"></i><b>${stars.toFixed(1)}</b> (${safe(p.ratingReviews)} reviews)</span>` : ""}
    <div class="ph-prod__foot">
      <span class="ph-prod__price"><small>MRP</small>${priceText(p)}</span>
      <a class="ph-prod__go" href="${url}" tabindex="-1" aria-hidden="true"><i class="fa-solid fa-arrow-right"></i></a>
    </div>
    ${opts.add ? `<button type="button" class="ph-prod__add${on ? " is-on" : ""}" data-add="${slugOf(p)}" aria-pressed="${on}">${addLabel(on)}</button>` : ""}
  </div>
</article>`;
}
const addLabel = on => on ? '<i class="fa-solid fa-check"></i> In enquiry list' : '<i class="fa-solid fa-plus"></i> Add to enquiry';

/* The menu becomes fixed on scroll. Bars that stick under it use its real height: var(--menu-h) */
const menuHeight = () => { const n = document.querySelector(".top-nav"); if (n) document.documentElement.style.setProperty("--menu-h", n.offsetHeight + "px"); };
["scroll", "resize", "load"].forEach(n => addEventListener(n, menuHeight, { passive: true }));
if (window.ResizeObserver && document.querySelector(".top-nav")) new ResizeObserver(menuHeight).observe(document.querySelector(".top-nav"));
menuHeight();

/* ---------- Enquiry list ---------- */
const KEY = "petro_enquiry_list";
let list = [];
try { list = JSON.parse(localStorage.getItem(KEY)) || []; } catch (_) { list = []; }
if (!Array.isArray(list)) list = [];
const bySlug = s => products.find(p => slugOf(p) === s);
list = list.filter(x => x && bySlug(x.s));
export const has = s => list.some(x => x.s === s);

function save() {
  try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (_) { /* private window: list lasts until the page closes */ }
  paint();
}
export function add(slug, qty = "") {
  const old = list.find(x => x.s === slug);
  if (old) { if (qty) old.q = qty; } else list.push({ s: slug, q: qty });
  save();
}
export function remove(slug) { list = list.filter(x => x.s !== slug); save(); }

let tray, dialog;
function paint() {
  document.querySelectorAll("[data-add]").forEach(b => {
    const on = has(b.dataset.add);
    b.classList.toggle("is-on", on);
    b.setAttribute("aria-pressed", on);
    b.innerHTML = addLabel(on);
  });
  if (!tray) return;
  tray.hidden = !list.length;
  document.body.classList.toggle("has-tray", !!list.length);
  tray.querySelector("b").textContent = list.length + (list.length === 1 ? " product" : " products");
  const box = dialog.querySelector(".pl-items");
  box.innerHTML = list.map(x => {
    const p = bySlug(x.s);
    return `<li><img src="${safe(imageOf(p))}" alt=""><span><a href="${urlOf(p)}">${safe(plain(p.title))}</a><small>${safe(codeOf(p))}</small></span>
      <label>Qty<input type="number" min="1" inputmode="numeric" value="${safe(x.q)}" data-qty="${x.s}" placeholder="Any"></label>
      <button type="button" data-remove="${x.s}" aria-label="Remove ${safe(plain(p.title))}"><i class="fa-solid fa-trash-can"></i></button></li>`;
  }).join("");
  if (!list.length && dialog.open) dialog.close();
}

export function startEnquiryList(send = sendEnquiry) {
  tray = document.createElement("div");
  tray.className = "pl-tray";
  tray.hidden = true;
  tray.innerHTML = `<span><b></b> in your enquiry list</span><button type="button" class="ph-btn ph-btn--gold">View &amp; Send</button>`;
  dialog = document.createElement("dialog");
  dialog.className = "pl-dialog";
  dialog.setAttribute("aria-labelledby", "plTitle");
  dialog.innerHTML = `<button type="button" class="ph-enq__x" data-shut aria-label="Close"><i class="fa-solid fa-xmark"></i></button>
    <h2 id="plTitle">Your enquiry list</h2><ul class="pl-items"></ul>
    <button type="button" class="ph-btn ph-btn--gold" data-send>Continue <i class="fa-solid fa-arrow-right"></i></button>`;
  document.body.append(tray, dialog);

  tray.querySelector("button").addEventListener("click", () => dialog.showModal());
  dialog.addEventListener("click", e => {
    if (e.target === dialog || e.target.closest("[data-shut]")) dialog.close();
    const r = e.target.closest("[data-remove]");
    if (r) remove(r.dataset.remove);
    if (e.target.closest("[data-send]")) {
      dialog.close();
      send(list.map((x, n) => {
        const p = bySlug(x.s);
        return `${n + 1}. ${plain(p.title)}${codeOf(p) ? " (" + codeOf(p) + ")" : ""}${x.q ? " - Qty: " + x.q : ""}`;
      }).join("\n"));
    }
  });
  dialog.addEventListener("input", e => {
    const q = e.target.dataset.qty;
    if (!q) return;
    list.find(x => x.s === q).q = e.target.value;
    try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (_) { /* see save() */ }
  });
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-add]");
    if (!b) return;
    has(b.dataset.add) ? remove(b.dataset.add) : add(b.dataset.add);
  });
  document.addEventListener("petro:lead-sent", () => { list = []; save(); });
  paint();
}

/* Opens the step form from /js/enquiry.js with the products already written in */
export function sendEnquiry(note) {
  document.dispatchEvent(new CustomEvent("petro:enquire", { detail: { type: "Request Product Price / Quotation", note } }));
}

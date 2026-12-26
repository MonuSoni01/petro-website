/* OUR PRODUCTS, and the Stainless Steel / Bath Accessories / Hardware pages.
   <main class="pc" data-only="hardware"> shows one category; without data-only all products are shown.
   Search, product types, sort, reset and a shareable address (?type=Hook&q=soap). */
import { products, LABELS, safe, plain, codeOf, priceOf, imageOf, card, startEnquiryList } from './product-ui.js';

const $ = id => document.getElementById(id);
const ONLY = document.querySelector("main.pc").dataset.only || "";      // page of one category
const PER_PAGE = 16;

// Premium collections are virtual filters, not new database categories.
const COLLECTIONS = {
  "luxe-gold": { label: "Luxe Gold", codes: [1521,1522,1523,1524,1525,1527,1529,1530,1531,1532] },
  "riva-rose-gold": { label: "Riva Rose Gold", codes: [1541,1542,1543,1544,1545,1547,1549,1550,1551,1552] }
};
const itemNumber = p => Number(plain(codeOf(p)).replace(/^SS[\s-]*/i, ""));
const inCollection = (p, key) => p.category === "stainless-steel" && !!COLLECTIONS[key]?.codes.includes(itemNumber(p));
const categoryLabel = key => COLLECTIONS[key]?.label || LABELS[key] || key;
const validCategory = key => Object.hasOwn(LABELS, key) || Object.hasOwn(COLLECTIONS, key);
const recentCodes = new Set([
  ...COLLECTIONS["luxe-gold"].codes, ...COLLECTIONS["riva-rose-gold"].codes,
  1160,1161,1162,1163,1164,1165,1201,1202,1203,1205,1207,1208,1209,1211,1212,1213,1214
]);
// Alternate finishes and product types so each desktop row showcases both collections.
const premiumOrder = [
  1521,1543,1529,1551,
  1523,1541,1531,1549,
  1522,1545,1527,1552,
  1525,1542,1530,1547,
  1532,1544,1524,1550
];
const premiumRank = new Map(premiumOrder.map((code, index) => [code, index]));
const featuredRank = p => {
  const code = itemNumber(p);
  if (p.category === "stainless-steel" && premiumRank.has(code)) return premiumRank.get(code);
  if (p.category === "stainless-steel" && recentCodes.has(code)) return premiumOrder.length;
  return premiumOrder.length + 1;
};
const POPULAR = ["Toilet Paper Holder", "Soap Dispenser", "Towel Rack", "SS-1251", "Glass Shelf", "Wall Plug"];

/* Product types, worked out from the product name. First match wins. */
const TYPES = [
  ["Soap Dispenser", /dispenser/i], ["Soap Dish", /soap dish/i], ["Tumbler Holder", /tumbler/i],
  ["Paper Holder", /paper/i], ["Towel Rod, Ring & Rack", /towel/i], ["Shelf & Corner Set", /shelf|corner/i],
  ["Hook", /hook|robe/i], ["Health Faucet", /faucet|jet/i], ["Nylon Sleeve & Wall Plug", /sleeve|plug|anchor|insert|gitti/i],
  ["Kit", /kit|set/i], ["Pipe", /pipe|tube/i]
];
/* Hardware is all sleeves and plugs, so there the groups are sizes: "38 mm" */
const sizeOf = p => { const m = p.title.match(/(\d+)(?:\s*×\s*\d+)?\s*mm/i); return m ? m[1] + " mm" : "Other"; };
const typeOf = p => ONLY === "hardware" ? sizeOf(p) : (TYPES.find(([, r]) => r.test(p.title)) || ["Other"])[0];

const norm = v => plain(v).toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, " ").trim();
const items = products.filter(p => !ONLY || p.category === ONLY).map((p, i) => {
  const text = norm([p.title, p.slug, LABELS[p.category], codeOf(p), p.description, p.mtitle, p.mdescription,
    ...[].concat(p.keyword || []), ...(p.features || []), ...(p.table || []).flatMap(r => [r.label, r.value])].join(" "));
  return { p, i, type: typeOf(p), text, tight: text.replace(/ /g, "") };
});

/* ---------- State, read from the address ---------- */
const url = new URLSearchParams(location.search);
const state = {
  q: url.get("q") || "",
  cat: !ONLY && validCategory(url.get("category")) ? url.get("category") : "all",
  type: url.get("type") || "all",
  sort: "featured", limit: PER_PAGE, view: "grid", two: false
};

function found(x, skipType) {
  if (state.cat !== "all" && (COLLECTIONS[state.cat] ? !inCollection(x.p, state.cat) : x.p.category !== state.cat)) return false;
  if (!skipType && state.type !== "all" && x.type !== state.type) return false;
  const q = norm(state.q);
  if (!q) return true;
  return x.tight.includes(q.replace(/ /g, "")) || q.split(" ").every(w => x.text.includes(w));
}
const SORT = {
  featured: (a, b) => featuredRank(a.p) - featuredRank(b.p) || a.i - b.i,
  name: (a, b) => plain(a.p.title).localeCompare(plain(b.p.title)),
  priceLow: (a, b) => priceOf(a.p) - priceOf(b.p),
  priceHigh: (a, b) => priceOf(b.p) - priceOf(a.p),
  rating: (a, b) => b.p.ratingStars - a.p.ratingStars
};

function render(keepLimit) {
  clearSearch.hidden = !$("pcQuery").value;
  if (!keepLimit) state.limit = PER_PAGE;
  const pool = items.filter(x => found(x, true));
  const types = [...pool.reduce((m, x) => m.set(x.type, (m.get(x.type) || 0) + 1), new Map())].sort((a, b) => ONLY === "hardware" ? parseInt(a[0]) - parseInt(b[0]) : b[1] - a[1]);
  if (state.type !== "all" && !types.some(t => t[0] === state.type)) state.type = "all";
  const result = items.filter(x => found(x));
  if (SORT[state.sort]) result.sort(SORT[state.sort]);
  const shown = result.slice(0, state.limit);

  $("pcItems").classList.toggle("is-list", state.view === "list");
  $("pcItems").classList.toggle("is-two", state.two);
  $("pcItems").innerHTML = shown.map((x, i) => card(x.p, keepLimit ? Math.max(0, i - (state.limit - PER_PAGE)) : i, { add: true, code: true })).join("");
  $("pcCount").textContent = result.length ? `Showing ${shown.length} of ${result.length} products` : "";
  $("pcEmpty").hidden = !!result.length;
  $("pcMore").hidden = shown.length >= result.length;
  $("pcMore").textContent = `See More Products (${result.length - shown.length} left)`;

  $("pcTypes").innerHTML = [["all", pool.length], ...types].map(([t, n]) =>
    `<button type="button" data-type="${safe(t)}" class="${t === state.type ? "active" : ""}" aria-pressed="${t === state.type}">${t === "all" ? "All" : safe(t)}<small>(${n})</small></button>`).join("");
  document.querySelectorAll("[data-tile]").forEach(b => b.setAttribute("aria-pressed", b.dataset.tile === (ONLY ? state.type : state.cat)));
  $("pcOne").setAttribute("aria-pressed", !state.two);
  $("pcTwo").setAttribute("aria-pressed", state.two);

  /* What is selected right now, each with a cross, and one button to clear all */
  const on = [state.cat !== "all" && ["cat", categoryLabel(state.cat)], state.type !== "all" && ["type", state.type], state.q.trim() && ["q", "“" + state.q.trim() + "”"], state.sort !== "featured" && ["sort", $("pcSort").selectedOptions[0].textContent]].filter(Boolean);
  $("pcOn").hidden = !on.length;
  $("pcOn").innerHTML = on.map(([k, t]) => `<button type="button" data-off="${k}" aria-label="Remove ${safe(t)}">${safe(t)} <i class="fa-solid fa-xmark"></i></button>`).join("") + '<button type="button" class="pc-reset" data-off="all"><i class="fa-solid fa-rotate-left"></i> Reset</button>';
  $("pcGrid").setAttribute("aria-pressed", state.view === "grid");
  $("pcList").setAttribute("aria-pressed", state.view === "list");

  const u = new URLSearchParams();
  if (state.cat !== "all") u.set("category", state.cat);
  if (state.type !== "all") u.set("type", state.type);
  if (state.q) u.set("q", state.q);
  history.replaceState(null, "", location.pathname + (u.size ? "?" + u : ""));
}
function off(k) {
  if (k === "q" || k === "all") { clearTimeout(wait); state.q = $("pcQuery").value = ""; }
  if (k === "cat" || k === "all") state.cat = "all";
  if (k === "type" || k === "cat" || k === "all") state.type = "all";
  if (k === "sort" || k === "all") state.sort = $("pcSort").value = "featured";
  render();
}
const toResults = () => $("pcBar").scrollIntoView({ behavior: "smooth", block: "start" });

/* ---------- Category tiles ---------- */
const first = list => imageOf(list.find(p => p.main_image) || {});
const premiumTiles = Object.entries(COLLECTIONS).map(([key, collection]) => {
  const list = products.filter(p => inCollection(p, key));
  return [key, collection.label, list.length, first(list)];
}).filter(tile => tile[2] > 0);
const tiles = ONLY
  ? [...items.reduce((m, x) => m.set(x.type, [...(m.get(x.type) || []), x.p]), new Map())].sort((a, b) => ONLY === "hardware" ? parseInt(a[0]) - parseInt(b[0]) : b[1].length - a[1].length).map(([t, l]) => [t, t, l.length, first(l)])
  : [["all", "All Products", products.length, first(products)], ...premiumTiles,
    ...Object.keys(LABELS).map(k => { const l = products.filter(p => p.category === k); return [k, LABELS[k], l.length, first(l.slice(1))]; })];
// Six cards fit neatly in two rows on desktop; retain the original mobile CSS.
if (!ONLY && premiumTiles.length === 2) {
  $("pcTiles").classList.add("pc-tiles--premium");
  const style = document.createElement("style");
  style.textContent = "@media (min-width:1200px){.pc-top .pc-tiles--premium{grid-template-columns:repeat(3,minmax(0,1fr))}}";
  document.head.appendChild(style);
}
$("pcTiles").innerHTML = tiles.map(([k, t, n, img]) => `<button type="button" data-tile="${safe(k)}"><img src="${safe(img)}" alt=""><span><b>${safe(t)}</b>${n} product${n > 1 ? "s" : ""}</span></button>`).join("");
$("pcTiles").addEventListener("click", e => {
  const b = e.target.closest("[data-tile]");
  if (!b) return;
  if (ONLY) state.type = state.type === b.dataset.tile ? "all" : b.dataset.tile;
  else { state.cat = b.dataset.tile; state.type = "all"; }
  render(); toResults();
});

/* ---------- Search ---------- */
const queryInput = $("pcQuery");
const searchForm = $("pcSearch");
queryInput.value = state.q;
let wait;
const clearSearch = document.createElement("button");
clearSearch.type = "button";
clearSearch.id = "pcClearSearch";
clearSearch.className = "pc-search-clear";
clearSearch.setAttribute("aria-label", "Clear search");
clearSearch.title = "Clear search";
clearSearch.innerHTML = '<i class="fa-solid fa-xmark" aria-hidden="true"></i>';
clearSearch.hidden = !queryInput.value;
searchForm.insertBefore(clearSearch, searchForm.querySelector('button[type="submit"]'));
clearSearch.addEventListener("click", () => { off("q"); queryInput.focus(); });
queryInput.addEventListener("input", e => {
  clearSearch.hidden = !e.target.value;
  clearTimeout(wait);
  wait = setTimeout(() => { state.q = e.target.value; state.type = "all"; render(); }, 150);
});
// Scoped styles: do not overwrite the site's existing products.css or compact layout.
const detailStyle = document.createElement("style");
detailStyle.textContent = `
.pc-search #pcQuery::-webkit-search-cancel-button { display:none; }
.pc-search .pc-search-clear { flex:0 0 36px; width:36px; height:36px; border:0; border-radius:50%; background:#eef4f4; color:var(--ph-teal,#108082); display:inline-flex; align-items:center; justify-content:center; cursor:pointer; padding:0; font-size:17px; }
.pc-search .pc-search-clear[hidden] { display:none; }
.pc-search .pc-search-clear:hover { background:#dcecec; }
.pc-search .pc-search-clear:focus-visible { outline:2px solid var(--ph-teal,#108082); outline-offset:2px; }
.pc .ph-prod__meta { display:flex; align-items:center; justify-content:space-between; gap:4px 8px; flex-wrap:wrap; margin-bottom:6px; }
.pc .ph-prod__meta .ph-prod__code { font-size:12px; margin:0; }
.pc .ph-prod__meta .ph-prod__rate { font-size:12px; margin:0 0 0 auto; white-space:nowrap; }
.pc .ph-prod__meta .ph-prod__rate i { margin-right:2px; }
@media (max-width:767.98px) { .pc-search .pc-search-clear { flex-basis:30px; width:30px; height:30px; font-size:15px; } .pc .ph-prod__meta .ph-prod__code,.pc .ph-prod__meta .ph-prod__rate { font-size:11px; } }
`;
document.head.appendChild(detailStyle);
$("pcSearch").addEventListener("submit", e => { e.preventDefault(); clearTimeout(wait); state.q = $("pcQuery").value; render(); toResults(); });
if ($("pcPopular")) $("pcPopular").innerHTML = "<span>Popular:</span>" + POPULAR.map(t => `<button type="button">${t}</button>`).join("");
$("pcPopular")?.addEventListener("click", e => {
  if (e.target.tagName !== "BUTTON") return;
  clearTimeout(wait);
  state.q = $("pcQuery").value = e.target.textContent;
  state.cat = state.type = "all";
  render(); toResults();
});

/* ---------- Toolbar ---------- */
$("pcTypes").addEventListener("click", e => { const b = e.target.closest("[data-type]"); if (b) { state.type = b.dataset.type; render(); } });
$("pcSort").addEventListener("change", e => { state.sort = e.target.value; render(); });
$("pcGrid").addEventListener("click", () => { state.view = "grid"; render(true); });
$("pcList").addEventListener("click", () => { state.view = "list"; render(true); });
$("pcMore").addEventListener("click", () => { state.limit += PER_PAGE; render(true); });
$("pcOne").addEventListener("click", () => { state.two = false; render(true); });     // phones: 1 or 2 in a row
$("pcTwo").addEventListener("click", () => { state.two = true; render(true); });
$("pcReset").addEventListener("click", () => off("all"));
$("pcOn").addEventListener("click", e => { const b = e.target.closest("[data-off]"); if (b) off(b.dataset.off); });

startEnquiryList();
render();

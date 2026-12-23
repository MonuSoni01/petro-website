/* DEALER PAGE: every price request goes to this dealer's own WhatsApp.
   For a new dealer copy the page and change its text and, on <main>, data-dealer and data-phone (91 + number). */
import { products, LABELS, plain, codeOf, card, startEnquiryList } from './product-ui.js';

const main = document.querySelector("main.dl"), { dealer, phone } = main.dataset;
const $ = id => document.getElementById(id);
const STEP = 8;
let cat = "stainless-steel", shown = STEP;
const track = label => window.petroTrackEvent && window.petroTrackEvent("dealer_whatsapp_click", label);

function draw() {
  const q = $("dlQuery").value.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim().split(" ").filter(Boolean);
  const list = products.filter(p => {
    if (!q.length) return p.category === cat;                       // a search looks in every category
    const t = (plain(p.title) + " " + codeOf(p) + " " + p.slug + " " + LABELS[p.category]).toLowerCase().replace(/[^a-z0-9]+/g, " ");
    return q.every(w => t.includes(w));
  });
  $("dlItems").innerHTML = list.slice(0, shown).map((p, i) => card(p, i % STEP, { add: true, code: true })).join("");
  $("dlNone").hidden = !!list.length;
  $("dlMore").hidden = list.length <= shown;
  $("dlMore").textContent = `Show More Products (${list.length - shown} left)`;
  $("dlCats").innerHTML = Object.keys(LABELS).map(k => `<button type="button" data-cat="${k}" class="${!q.length && k === cat ? "active" : ""}">${LABELS[k]}</button>`).join("");
}
$("dlCats").addEventListener("click", e => { const b = e.target.closest("[data-cat]"); if (b) { cat = b.dataset.cat; $("dlQuery").value = ""; shown = STEP; draw(); } });
$("dlQuery").addEventListener("input", () => { shown = STEP; draw(); });
$("dlMore").addEventListener("click", () => { shown += STEP; draw(); });
draw();

startEnquiryList(text => {
  track("List_" + dealer.replace(/\W+/g, "_"));
  window.open(`https://wa.me/${phone}?text=` + encodeURIComponent(`Hello ${dealer}, please share price and stock:\n${text}`), "_blank", "noopener");
});
document.querySelector(".pl-dialog [data-send]").innerHTML = '<i class="fa-brands fa-whatsapp"></i> Send on WhatsApp';

/* The phone bar at the bottom calls this dealer, not the head office */
const call = document.querySelector(".mobile-bottom-bar .call-highlight"), wa = document.querySelector(".mobile-bottom-bar .whatsapp-highlight");
if (call) call.href = "tel:+" + phone;
if (wa) wa.href = `https://wa.me/${phone}?text=` + encodeURIComponent(`Hello ${dealer}, I want Petro product prices.`);

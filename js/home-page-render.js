import { products, LABELS, slugOf, card } from './product-ui.js';

const container = document.getElementById("product-sections");

// ===============================
// HOME PAGE PRODUCTS
// To change what shows on the home page, edit this list (top to bottom = order).
// The slug is the part after "?" in the product page address:
//   /bath-products/product.html?ss-robe-hook-1253
// ===============================

const HOME_PRODUCT_SLUGS = [
    "ss-single-soap-dish-1252",
    "ss-robe-hook-1253",
    "ss-towel-ring-round-1255",
    "ss-double-soap-dish-1259",
    "ss-soap-dish-tumbler-holder-1260",
    "liquid-soap-dispenser-2",
    "38mm-high-strength-nylon-wall-plug",
    "waste-pipe"
];

const SHOW = 8;   // cards per category tab

const lists = { all: HOME_PRODUCT_SLUGS.map(slug => products.find(p => slugOf(p) === slug)).filter(Boolean) };
Object.keys(LABELS).forEach(key => { lists[key] = products.filter(p => p.category === key).slice(0, SHOW); });

function show(key) {
    container.innerHTML = `<div class="ph-prods">${lists[key].map((p, i) => card(p, i)).join("")}</div>`;
}

const tabs = document.getElementById("productCats");

if (container && tabs) {
    tabs.innerHTML = `<button type="button" class="active" data-cat="all" aria-pressed="true">Popular</button>` +
        Object.entries(LABELS).map(([key, text]) =>
            `<button type="button" data-cat="${key}" aria-pressed="false">${text}<small>(${products.filter(p => p.category === key).length})</small></button>`
        ).join("");

    tabs.addEventListener("click", event => {
        const button = event.target.closest("[data-cat]");
        if (!button) return;
        tabs.querySelectorAll("button").forEach(b => {
            b.classList.toggle("active", b === button);
            b.setAttribute("aria-pressed", b === button);
        });
        show(button.dataset.cat);
    });

    show("all");
}

/* 404 page: reads the words in the wrong address and suggests the closest products */
import { products, slugOf, plain, card } from './product-ui.js';

const words = decodeURIComponent((location.pathname + " " + location.search).replace(/%(?![0-9a-f]{2})/gi, "")).toLowerCase()
  .replace(/\.(html?|php)/g, " ").split(/[^a-z0-9]+/).filter(w => w.length > 2 && !/^(404|bath|products?|www|html|petro|and|the|for|category|blogs?)$/.test(w));
const seen = new Set();
const ranked = products
  .map((p, i) => { const t = plain(p.title).toLowerCase() + " " + slugOf(p); return { p, i, n: words.filter(w => t.includes(w)).length }; })
  .sort((a, b) => b.n - a.n || a.i - b.i)
  .filter(x => !seen.has(slugOf(x.p)) && seen.add(slugOf(x.p)));
if (!ranked[0].n) document.getElementById("nfTitle").textContent = "Popular products";
document.getElementById("nfItems").innerHTML = ranked.slice(0, 4).map((x, i) => card(x.p, i)).join("");

/* A click on the towel ring gives it a fast spin */
const ring = document.getElementById("nfTurn");
ring.addEventListener("click", () => ring.classList.add("is-fast"));
ring.addEventListener("animationend", e => { if (e.animationName === "nfFast") ring.classList.remove("is-fast"); });

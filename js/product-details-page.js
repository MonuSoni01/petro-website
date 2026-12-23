/* PRODUCT PAGE. Everything shown comes from product-api-list.js; the data itself is not changed. */
import { products, safe, slugify, slugOf, urlOf, labelOf, plain, priceOf, priceText, codeOf, card, add, startEnquiryList, sendEnquiry } from './product-ui.js';

const root = document.getElementById("productPage");
const SITE = "https://www.petroindustech.com";

/* The address is ?product-slug. Extra parts from ads (&fbclid=..., &utm_source=...) are ignored. */
const parts = location.search.slice(1).split("&").map(x => { try { return slugify(decodeURIComponent(x.replace(/\+/g, " "))); } catch (_) { return slugify(x); } });
const product = parts.map(s => s && products.find(p => slugOf(p) === s)).find(Boolean);

product ? show(product) : notFound();
startEnquiryList();   // after the page is drawn, so its buttons show the right state

function notFound() {
  document.title = "Product not found | Petro Industech";
  root.innerHTML = `<div class="container pd-miss"><h1>Product Not Found</h1><p>Sorry, this product does not exist. You may like one of these.</p>
    <div class="ph-prods">${products.slice(0, 4).map((p, i) => card(p, i)).join("")}</div>
    <div class="ph-center"><a class="ph-btn ph-btn--teal" href="/our-products.html">See All Products</a></div></div>`;
}

function show(p) {
  const title = plain(p.heading || p.title), slug = slugOf(p), code = codeOf(p);
  const rows = (p.table || []).map(r => ({ label: plain(r.label).replace(/\s*:$/, ""), value: String(r.value).trim() }));
  const cell = re => { const r = rows.find(x => re.test(x.label)); return r ? plain(r.value) : ""; };

  /* ---------- Photos: one set per colour (or per piece, for kits) ---------- */
  const NAMES = { woodenkit: "Full Kit", towelrod: "Towel Rod", tumblerholder: "Tumbler Holder", soapdish: "Soap Dish", towelring: "Towel Ring", frontshelf: "Front Shelf" };
  const sets = p.colors.filter(c => p.images[c]?.length).map(c => ({ key: c, name: NAMES[c] || c.charAt(0).toUpperCase() + c.slice(1), pics: [...new Set(p.images[c])] }));
  const isKit = p.colors.some(c => NAMES[c]);
  let set = 0, pic = 0;

  /* ---------- Quantity helper: only when the data has a clear "pieces per parcel" ---------- */
  const m = cell(/^(qty|quantity) per (parcel|carton)$/i).match(/^(\d[\d,]*)\s*(pcs?|pieces|sets?)?\.?$/i);
  const perParcel = m ? Number(m[1].replace(/,/g, "")) : 0;
  const word = m && /set/i.test(m[2] || "") ? "sets" : "pcs";
  const unit = rows.some(x => /per parcel/i.test(x.label) && plain(x.value) === cell(/per parcel/i)) && cell(/per parcel/i) ? "parcel" : "carton";

  /* ---------- Text ---------- */
  const html = s => /<[a-z]/i.test(s);
  const ICONS = [[/rust|corrosion|water|moist|humid|drain/i, "droplet"], [/clean|hygien|mainten/i, "spray-can-sparkles"], [/install|mount|fixing|screw/i, "screwdriver-wrench"], [/eco|environment|recycl/i, "leaf"],
    [/space|compact|storage|capacity|organi/i, "box-open"], [/grip|strong|heavy|load|strength|sturdy|secure|anti/i, "shield-halved"], [/size|length|mm\b|inch|dual|double/i, "ruler-combined"], [/design|finish|style|elegant|modern|look|polish|interior/i, "gem"],
    [/durab|material|quality|premium|steel|nylon|plastic|long/i, "medal"], [/home|hotel|office|commercial|residential|suitable|ideal|versatile|use/i, "house"]];
  const feature = f => {
    const t = f.replace(/^[✔✓•\-\s]+/, "").replace(/,\s*$/, "");
    const k = t.match(/^([^:–]{3,42})(:| –)\s+(.+)$/);
    const icon = (ICONS.find(x => x[0].test(k ? k[1] : t)) || ICONS.find(x => x[0].test(t)) || [0, "check"])[1];
    return `<li><i class="fa-solid fa-${icon}" aria-hidden="true"></i><span>${k ? `<b>${safe(k[1].trim())}</b>${safe(k[3])}` : safe(t)}</span></li>`;
  };
  const features = p.features || [], rich = features.filter(html), simple = features.filter(f => !html(f));
  const wa = "https://wa.me/918000007336?text=" + encodeURIComponent(`Hello PETRO, I want details about ${title}${code ? " (" + code + ")" : ""}\n${SITE}${urlOf(p)}`);
  const quick = [["Finish", cell(/^finish$/i)], ["Size", cell(/^(size|length|tube length)$/i)], ["Material", cell(/^material$/i)], ["Per box", cell(/^qty per box$/i)], ["Per packet", cell(/^quantity per packet$/i)], ["Packing", cell(/^packing$/i)], [`Per ${unit}`, cell(/^(qty|quantity) per (parcel|carton)$/i)], ["Outer packing", cell(/^outer packing$/i)]].filter(x => x[1]).slice(0, 4);
  const stars = Number(p.ratingStars);

  root.innerHTML = `
  <div class="container">
    <nav class="pd-crumb" aria-label="Breadcrumb"><a href="${SITE}">Home</a><i class="fa-solid fa-chevron-right"></i><a href="/our-products.html">Our Products</a><i class="fa-solid fa-chevron-right"></i><a href="/our-products.html?category=${p.category}">${labelOf(p)}</a><i class="fa-solid fa-chevron-right"></i><span>${safe(title)}</span></nav>

    <div class="pd-main">
      <div class="pd-gal">
        <div class="pd-stage" id="pdStage">
          <button type="button" class="pd-zoom" id="pdOpen" aria-label="Open photo in full screen"><img id="pdImg" alt=""></button>
          <span class="pd-num" id="pdNum"></span>
          <button type="button" class="ph-arrow pd-prev" id="pdPrev" aria-label="Previous photo"><i class="fa-solid fa-chevron-left"></i></button>
          <button type="button" class="ph-arrow pd-next" id="pdNext" aria-label="Next photo"><i class="fa-solid fa-chevron-right"></i></button>
        </div>
        <div class="pd-thumbs" id="pdThumbs"></div>
      </div>

      <div class="pd-info" id="pdInfo">
        <p class="pd-tag"><a href="/our-products.html?category=${p.category}">${labelOf(p)}</a>${code && code.length < 40 ? `<span>Item Code: <b>${safe(code)}</b></span>` : ""}</p>
        <h1>${safe(title)}</h1>
        ${stars ? `<p class="pd-rate"><span aria-hidden="true">${[1, 2, 3, 4, 5].map(n => `<i class="fa-${stars >= n - .25 ? "solid fa-star" : stars >= n - .75 ? "solid fa-star-half-stroke" : "regular fa-star"}"></i>`).join("")}</span><b>${stars.toFixed(1)}</b> (${safe(p.ratingReviews)} reviews)</p>` : ""}
        <p class="pd-price"><small>MRP</small>${priceText(p)}</p>
        ${quick.length ? `<dl class="pd-quick">${quick.map(([a, b]) => `<div><dt>${a}</dt><dd>${safe(b)}</dd></div>`).join("")}</dl>` : ""}
        ${sets.length > 1 ? `<div class="pd-sets"><p>${isKit ? "See each piece" : "Colour"}: <b id="pdSet"></b></p><div role="group" aria-label="${isKit ? "Piece" : "Colour"}">${sets.map((s, i) => isKit
          ? `<button type="button" class="pd-piece" data-set="${i}">${safe(s.name)}</button>`
          : `<button type="button" class="pd-dot pd-dot--${slugify(s.key)}" data-set="${i}" aria-label="${safe(s.name)}"></button>`).join("")}</div></div>` : ""}
        <div class="pd-buy">
          <label for="pdQty">Quantity<input type="number" id="pdQty" min="1" inputmode="numeric" placeholder="e.g. ${perParcel || 100}"></label>
          <p id="pdCalc">${perParcel ? `1 ${unit} = <b>${perParcel.toLocaleString("en-IN")} ${word}</b>` : ""}</p>
        </div>
        <div class="pd-act">
          <button type="button" class="ph-btn ph-btn--gold" id="pdAsk">Get Best Price <i class="fa-solid fa-arrow-right"></i></button>
          <a class="ph-btn pd-wa" href="${wa}" target="_blank" rel="noopener"><i class="fa-brands fa-whatsapp"></i> WhatsApp</a>
        </div>
        <div class="pd-more">
          <button type="button" class="ph-prod__add" data-add="${slug}"></button>
          <div class="pd-share">
            <button type="button" id="pdShare" aria-expanded="false" aria-controls="pdShareMenu"><i class="fa-solid fa-share-nodes"></i> Share</button>
            <div id="pdShareMenu" hidden>
              <a href="https://wa.me/?text=${encodeURIComponent(title + "\n" + SITE + urlOf(p))}" target="_blank" rel="noopener"><i class="fa-brands fa-whatsapp"></i> WhatsApp</a>
              <a href="https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(SITE + urlOf(p))}" target="_blank" rel="noopener"><i class="fa-brands fa-facebook"></i> Facebook</a>
              <a href="mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(SITE + urlOf(p))}"><i class="fa-solid fa-envelope"></i> Email</a>
              <button type="button" id="pdCopy"><i class="fa-solid fa-link"></i> <span>Copy link</span></button>
              <button type="button" id="pdNative" hidden><i class="fa-solid fa-ellipsis"></i> More apps</button>
            </div>
          </div>
          <a href="/catalogue.html"><i class="fa-regular fa-file-pdf"></i> Catalogue</a>
        </div>
      </div>
    </div>
  </div>

  <div class="pd-text"><div class="container">
    <section class="pd-about">
      <div>
        <h2>Description</h2>
        <div class="pd-desc">${html(p.description) ? p.description : `<p>${safe(p.description)}</p>`}</div>
        <div class="pd-ask"><p>Need this for a shop, project or hotel?</p><button type="button" class="ph-btn ph-btn--gold" id="pdAsk3">Get Best Price <i class="fa-solid fa-arrow-right"></i></button></div>
      </div>
      <div class="pd-spec">
        <header><img src="${safe(sets[0]?.pics[1] || sets[0]?.pics[0] || "")}" alt=""><h2>Product Details</h2></header>
        <table><tbody>${rows.map(r => `<tr><th scope="row">${safe(r.label)}</th><td>${r.value}</td></tr>`).join("")}</tbody></table>
      </div>
    </section>
    <section class="pd-why">
      <h2>Features</h2>
      ${simple.length ? `<ul class="pd-feat">${simple.map(feature).join("")}</ul>` : ""}
      ${rich.length ? `<div class="pd-desc">${rich.join("")}</div>` : ""}
    </section>
  </div></div>

  <section class="ph-section pd-rel" id="pdRel"><div class="container">
    <div class="ph-head ph-head--row"><h2>More in ${labelOf(p)}</h2><div class="ph-navs"><button type="button" class="ph-arrow" id="relPrev" aria-label="Previous products"><i class="fa-solid fa-chevron-left"></i></button><button type="button" class="ph-arrow" id="relNext" aria-label="More products"><i class="fa-solid fa-chevron-right"></i></button></div></div>
    <div class="pd-row" id="relRow">${related(p).map((x, i) => card(x, i)).join("")}</div>
    <div class="ph-center"><a class="ph-btn ph-btn--line" href="/our-products.html?category=${p.category}">See All ${labelOf(p)} <i class="fa-solid fa-arrow-right"></i></a></div>
  </div></section>

  <div class="pd-stick" id="pdStick" inert><div class="container"><img src="${safe(sets[0]?.pics[0] || "")}" alt=""><span><b>${safe(title)}</b>MRP ${priceText(p)}</span><button type="button" class="ph-btn ph-btn--gold" id="pdAsk2">Get Best Price</button></div></div>
  <dialog class="pd-full" id="pdFull" aria-label="${safe(title)} photos"><button type="button" aria-label="Close"><i class="fa-solid fa-xmark"></i></button><img alt=""><button type="button" class="ph-arrow pd-prev" aria-label="Previous photo"><i class="fa-solid fa-chevron-left"></i></button><button type="button" class="ph-arrow pd-next" aria-label="Next photo"><i class="fa-solid fa-chevron-right"></i></button></dialog>`;

  const $ = id => document.getElementById(id);

  /* ---------- Gallery ---------- */
  const img = $("pdImg"), full = $("pdFull"), fullImg = full.querySelector("img"), thumbs = $("pdThumbs");
  function draw() {
    const s = sets[set], alt = `${title}${sets.length > 1 ? " - " + s.name : ""} - photo ${pic + 1}`;
    img.src = fullImg.src = s.pics[pic];
    img.alt = fullImg.alt = alt;
    img.classList.remove("is-in"); void img.offsetWidth; img.classList.add("is-in");
    const many = s.pics.length > 1;
    $("pdNum").textContent = many ? `${pic + 1} / ${s.pics.length}` : "";
    root.querySelectorAll(".pd-prev, .pd-next").forEach(b => { b.hidden = !many; });
    thumbs.hidden = !many;
    thumbs.innerHTML = s.pics.map((x, i) => `<button type="button" data-pic="${i}" class="${i === pic ? "is-on" : ""}" aria-label="Photo ${i + 1}"><img src="${safe(x)}" alt="" loading="lazy"></button>`).join("");
    root.querySelectorAll("[data-set]").forEach((b, i) => b.setAttribute("aria-pressed", i === set));
    if ($("pdSet")) $("pdSet").textContent = s.name;
  }
  const move = d => { const n = sets[set].pics.length; pic = (pic + d + n) % n; draw(); };
  root.addEventListener("click", e => {
    if (e.target.closest(".pd-prev")) move(-1);
    if (e.target.closest(".pd-next")) move(1);
    const t = e.target.closest("[data-pic]"); if (t) { pic = +t.dataset.pic; draw(); }
    const c = e.target.closest("[data-set]"); if (c) { set = +c.dataset.set; pic = 0; draw(); }
  });
  const stage = $("pdStage");
  stage.addEventListener("pointermove", e => {               // mouse only: zoom follows the pointer
    if (e.pointerType !== "mouse") return;
    const r = stage.getBoundingClientRect();
    img.style.transformOrigin = `${(e.clientX - r.left) / r.width * 100}% ${(e.clientY - r.top) / r.height * 100}%`;
  });
  [stage, full].forEach(el => {                              // swipe on phones
    let x0 = null;
    el.addEventListener("touchstart", e => { x0 = e.touches[0].clientX; }, { passive: true });
    el.addEventListener("touchend", e => { const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 45 && sets[set].pics.length > 1) move(dx < 0 ? 1 : -1); });
  });
  $("pdOpen").addEventListener("click", () => full.showModal());
  full.addEventListener("click", e => { if (e.target === full || e.target.closest("button:first-child")) full.close(); });
  full.addEventListener("keydown", e => { if (sets[set].pics.length > 1 && /Arrow(Left|Right)/.test(e.key)) move(e.key === "ArrowLeft" ? -1 : 1); });
  draw();

  /* ---------- Quantity and enquiry ---------- */
  const qty = $("pdQty"), n = () => Math.max(0, Math.floor(Number(qty.value) || 0));
  qty.addEventListener("input", () => {
    if (perParcel) {
      const full = Math.floor(n() / perParcel), rest = n() % perParcel;
      $("pdCalc").innerHTML = !n() ? `1 ${unit} = <b>${perParcel.toLocaleString("en-IN")} ${word}</b>`
        : `<b>${[full ? `${full} full ${unit}${full > 1 ? "s" : ""}` : "", rest ? `${rest} ${word}` : ""].filter(Boolean).join(" + ")}</b>${rest ? ` (add ${(perParcel - rest).toLocaleString("en-IN")} ${word} to fill ${full ? "one more" : "a"} ${unit})` : ""}`;
    }
  });
  const ask = () => sendEnquiry(`Product: ${title}${code ? " (" + code + ")" : ""}${sets.length > 1 && !isKit ? "\nColour: " + sets[set].name : ""}${n() ? "\nQuantity: " + n() : ""}`);
  $("pdAsk").addEventListener("click", ask);
  $("pdAsk2").addEventListener("click", ask);
  $("pdAsk3").addEventListener("click", ask);
  root.querySelector("[data-add]").addEventListener("click", () => setTimeout(() => { if (n() && root.querySelector(".pd-more [data-add]").getAttribute("aria-pressed") === "true") add(slug, String(n())); }));

  /* ---------- Share: small menu, works on every browser and also on http ---------- */
  const link = SITE + urlOf(p), menu = $("pdShareMenu"), shareBtn = $("pdShare");
  const openShare = on => { menu.hidden = !on; shareBtn.setAttribute("aria-expanded", on); };
  shareBtn.addEventListener("click", () => openShare(menu.hidden));
  document.addEventListener("click", e => { if (!e.target.closest(".pd-share")) openShare(false); });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && !menu.hidden) { openShare(false); shareBtn.focus(); } });
  $("pdCopy").addEventListener("click", async () => {
    let ok = false;
    try { await navigator.clipboard.writeText(link); ok = true; }
    catch (_) {                                              // http pages and old phones
      const t = document.createElement("textarea");
      t.value = link; t.style.cssText = "position:fixed;top:0;opacity:0";
      document.body.appendChild(t); t.select();
      try { ok = document.execCommand("copy"); } catch (_) { /* shown below */ }
      t.remove();
    }
    const label = $("pdCopy").querySelector("span");
    label.textContent = ok ? "Link copied" : link;
    setTimeout(() => { label.textContent = "Copy link"; }, ok ? 2500 : 9000);
  });
  if (navigator.share) {
    $("pdNative").hidden = false;
    $("pdNative").addEventListener("click", () => navigator.share({ title, url: link }).catch(() => { /* closed by the visitor */ }));
  }

  /* ---------- Small bar once the buttons have scrolled away ---------- */
  const act = root.querySelector(".pd-act"), bar = $("pdStick");
  const stick = () => {
    const on = act.getBoundingClientRect().bottom < 70;
    if (on === bar.classList.contains("is-on")) return;
    bar.classList.toggle("is-on", on);
    bar.inert = !on;
    document.body.classList.toggle("has-stick", on);
  };
  addEventListener("scroll", stick, { passive: true });
  stick();

  /* ---------- Related row ---------- */
  window.PetroUI.row($("relRow"), $("relPrev"), $("relNext"));

  seo(p, title, slug, sets);
}

/* Same category; the most similar names first */
function related(p) {
  const words = s => new Set(plain(s).toLowerCase().split(/[^a-z]+/).filter(w => w.length > 3));
  const mine = words(p.title), me = slugOf(p), seen = new Set([me]);
  return products
    .filter(x => { const s = slugOf(x); if (x.category !== p.category || seen.has(s)) return false; seen.add(s); return true; })
    .map((x, i) => ({ x, i, n: [...words(x.title)].filter(w => mine.has(w)).length }))
    .sort((a, b) => b.n - a.n || a.i - b.i).slice(0, 10).map(o => o.x);
}

function seo(p, title, slug, sets) {
  document.title = p.mtitle || title;
  const meta = (name, value) => {
    let m = document.querySelector(`meta[name="${name}"]`);
    if (!m) { m = document.createElement("meta"); m.name = name; document.head.appendChild(m); }
    m.content = value;
  };
  const d = plain(p.mdescription || p.description);
  meta("description", d.length > 160 ? d.slice(0, 157) + "..." : d);
  meta("keywords", [].concat(p.keyword || []).join(", "));
  document.getElementById("canonicalTag").href = `${SITE}/bath-products/product.html?${slug}`;

  const reviews = Number(String(p.ratingReviews).replace(/\D/g, ""));
  const data = {
    "@context": "https://schema.org/", "@type": "Product", name: title,
    image: [...new Set([p.main_image, ...sets[0].pics].filter(Boolean))].map(x => SITE + x),
    description: plain(p.description), sku: codeOf(p) || slug, category: labelOf(p),
    brand: { "@type": "Brand", name: "PETRO" },
    ...(Number(p.ratingStars) && /^\d+$/.test(String(p.ratingReviews)) && reviews ? { aggregateRating: { "@type": "AggregateRating", ratingValue: String(p.ratingStars), reviewCount: String(reviews) } } : {}),
    ...(priceOf(p) && !/coming soon/i.test(p.description) ? { offers: { "@type": "Offer", url: `${SITE}/bath-products/product.html?${slug}`, priceCurrency: "INR", price: priceOf(p).toFixed(2), itemCondition: "https://schema.org/NewCondition", availability: "https://schema.org/InStock", seller: { "@type": "Organization", name: "Petro Industech" } } } : {})
  };
  const s = document.createElement("script");
  s.type = "application/ld+json";
  s.textContent = JSON.stringify(data);
  document.head.appendChild(s);
}

/* FIND A DEALER
   dealers.json  - the dealer list. To add a dealer copy one block and change it:
       "pincode"   PIN code of the dealer's own city (used to measure distance)
       "districts" districts this dealer serves, spelled as in pincodes.json
       "pincodes"  (optional) use this instead when the dealer serves only a part of a district
   pincodes.json - every Indian PIN code with its district, state and approximate position. */
(function () {
  "use strict";
  const NEAR_KM = 300;            // farther dealers are not suggested as "nearest"
  const $ = id => document.getElementById(id);
  const safe = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const key = s => String(s).toLowerCase().replace(/[^a-z0-9]/g, "");
  const areas = d => d.area.split(/[\n,]+/).map(a => a.trim()).filter(Boolean);
  const track = (e, l) => window.petroTrackEvent && window.petroTrackEvent(e, l);
  const get = u => fetch(u).then(r => { if (!r.ok) throw new Error(u + " " + r.status); return r.json(); });

  let dealers = [], places;

  /* ---------- PIN code data: loaded when the visitor first touches the search ---------- */
  function load() {
    places = places || get("/distributor/pincodes.json").then(j => {
      const pins = new Map(), districts = [];
      j.districts.forEach(([name, state, list]) => {
        const d = { name, state, pins: [] };
        list.split(" ").forEach(x => {
          const pin = x.slice(0, 6), at = { pin, d, lat: 6 + parseInt(x.slice(6, 8), 36) * .03, lng: 68 + parseInt(x.slice(8), 36) * .03 };
          pins.set(pin, at); d.pins.push(at);
        });
        const mid = k => d.pins.map(p => p[k]).sort((a, b) => a - b)[d.pins.length >> 1];
        d.lat = mid("lat"); d.lng = mid("lng");
        districts.push(d);
      });
      $("fdPlaces").innerHTML = [...new Set([...districts.map(d => d.name), ...Object.keys(j.towns)])].sort().map(n => `<option value="${safe(n)}">`).join("");
      return { pins, districts, towns: j.towns };
    }).catch(e => { places = null; throw e; });
    return places;
  }

  /* What the visitor typed -> a place { name, state, district, lat, lng, pin } */
  function locate(text, data) {
    const pin = (text.replace(/\s/g, "").match(/^\d{6}$/) || [])[0];
    const from = p => p && { name: p.d.name, state: p.d.state, district: p.d.name, lat: p.lat, lng: p.lng, pin: p.pin };
    if (pin) return from(data.pins.get(pin));
    const k = key(text);
    if (k.length < 3) return null;
    const town = Object.keys(data.towns).find(n => key(n) === k);
    const exact = data.districts.find(d => key(d.name) === k);
    if (exact) return { name: exact.name, state: exact.state, district: exact.name, lat: exact.lat, lng: exact.lng };
    if (town) return { ...from(data.pins.get(data.towns[town])), name: town, town: true };
    const part = data.districts.find(d => key(d.name).startsWith(k)) || data.districts.find(d => k.length > 3 && key(d.name).includes(k));
    if (part) return { name: part.name, state: part.state, district: part.name, lat: part.lat, lng: part.lng };
    const t2 = Object.keys(data.towns).find(n => key(n).startsWith(k));
    return t2 ? { ...from(data.pins.get(data.towns[t2])), name: t2, town: true } : null;
  }
  const km = (a, b) => {
    const r = Math.PI / 180, h = Math.sin((b.lat - a.lat) * r / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin((b.lng - a.lng) * r / 2) ** 2;
    return 12742 * Math.asin(Math.sqrt(h));
  };
  const serves = (d, place) => (d.districts || []).includes(place.district) || (d.pincodes || []).includes(place.pin);

  /* ---------- One dealer card ---------- */
  function card(d, opts = {}) {
    const id = "Find_Page_Dealer_" + d.name.replace(/\s+/g, "_").replace(/\W/g, "");
    return `<article class="fd-card${opts.main ? " fd-card--main" : ""}">
      ${opts.tag ? `<span class="fd-card__tag">${safe(opts.tag)}</span>` : ""}
      <h3>${safe(d.name)}</h3>
      <p class="fd-card__city"><i class="fa-solid fa-location-dot" aria-hidden="true"></i> ${safe(d.address || d.city + ", " + d.state)}</p>
      <p class="fd-card__area"><span>Serves</span> ${areas(d).map(safe).join(", ")}</p>
      <p class="fd-card__kind">${safe(d.category)}</p>
      <div>
        <a class="ph-btn ph-btn--teal" href="tel:+91${safe(d.phone)}" data-track-event="dealer_call_click" data-track-label="${id}"><i class="fa-solid fa-phone"></i> ${safe(d.phone.replace(/(\d{5})(\d{5})/, "$1 $2"))}</a>
        ${d.url ? `<a class="ph-link" href="/distributor/${safe(d.url)}" data-track-event="dealer_card_click" data-track-label="${id}">See dealer page</a>` : ""}
      </div>
    </article>`;
  }

  /* ---------- Search ---------- */
  const say = t => { $("fdMsg").textContent = t; };
  function show(place) {
    const at = place.pin && !place.town ? place.pin + ", " : "", where = `${at}${place.name}`;
    const here = dealers.filter(d => serves(d, place));
    const far = dealers.map(d => ({ d, km: d.at ? km(place, d.at) : Infinity })).sort((a, b) => a.km - b.km);
    here.sort((a, b) => far.findIndex(x => x.d === a) - far.findIndex(x => x.d === b));
    const near = far.filter(x => x.km <= NEAR_KM).slice(0, 3);
    const note = `My location: ${where}, ${place.state}`;
    const about = n => n < 15 ? "Very close to you" : `About ${Math.round(n / 10) * 10} km away`;

    const shut = '<button type="button" class="fd-clear" data-clear><i class="fa-solid fa-xmark"></i> Clear search</button>';
    $("fdResult").innerHTML = here.length
      ? `<div class="fd-top"><h2>${here.length > 1 ? here.length + " Petro dealers serve" : "Your Petro dealer for"} ${safe(where)}</h2>${shut}</div>
         <div class="${here.length > 1 ? "fd-found" : "fd-one"}">${here.map(d => card(d, { main: true, tag: "Serves your area" })).join("")}
         ${here.length > 1 ? "" : `<div class="fd-help"><h3>Need stock or prices in ${safe(place.name)}?</h3><p>Tell us what you need and our team will call you.</p><button type="button" class="ph-btn ph-btn--gold" data-ask="Request Product Price / Quotation" data-dealer="${safe(here[0].name + ", " + here[0].city)}">Send Requirement</button><a href="/our-products.html">See all products</a></div>`}</div>`
      : `<div class="fd-top"><h2>No Petro dealer in ${safe(where)} yet</h2>${shut}</div>
         ${near.length ? `<p>Nearest dealers to you:</p><div class="fd-found">${near.map(x => card(x.d, { tag: about(x.km) })).join("")}</div>` : ""}
         <div class="fd-two">
           <div><h3>Need Petro products here?</h3><p>Our team will help you directly.</p><button type="button" class="ph-btn ph-btn--teal" data-ask="Find Nearest Dealer / Distributor">Contact Petro</button></div>
           <div class="is-gold"><h3>Run a shop in ${safe(place.name)}?</h3><p>Join as a Petro dealer and serve your area.</p><button type="button" class="ph-btn ph-btn--white" data-ask="Become a Dealer / Distributor">Become a Dealer</button></div>
         </div>`;
    $("fdResult").hidden = false;
    $("fdResult").querySelectorAll("[data-ask]").forEach(b => b.addEventListener("click", () =>
      document.dispatchEvent(new CustomEvent("petro:enquire", { detail: { type: b.dataset.ask, note: note + (b.dataset.dealer ? "\nDealer: " + b.dataset.dealer : "") } }))));
    const go = () => $("fdResult").scrollIntoView({ behavior: "smooth", block: "start" });
    go(); setTimeout(go, 650);          // again, because the page shifts when the menu becomes fixed
    track("dealer_search", `${here.length ? "Found" : "Not_Found"}_${where}`.replace(/[^\w]+/g, "_"));
    history.replaceState(null, "", "?place=" + encodeURIComponent(place.pin && !place.town ? place.pin : place.name));
  }
  async function search(text) {
    text = text.trim();
    if (!text) return;
    if (/^\d+$/.test(text.replace(/\s/g, "")) && text.replace(/\s/g, "").length !== 6) { say("A PIN code has 6 digits. Please check."); return; }
    say("Searching…");
    $("fdClear").hidden = false;
    try {
      const data = await load();
      await ready;
      dealers.forEach(d => { d.at = data.pins.get(d.pincode); });
      const place = locate(text, data);
      if (!place) { $("fdResult").hidden = true; say("We could not find this place. Try the 6-digit PIN code or a nearby city."); return; }
      say("");
      show(place);
    } catch (e) {
      console.error("Dealer search:", e);
      say("Search is not working right now. Please see the dealer list below or call +91-8000007336.");
    }
  }
  $("fdForm").addEventListener("submit", e => { e.preventDefault(); $("fdQuery").blur(); search($("fdQuery").value); });
  $("fdQuery").addEventListener("focus", () => load().catch(() => { /* told on search */ }), { once: true });
  /* Cross: empties the box, hides the result and shows the full list again */
  function clear() {
    $("fdQuery").value = ""; $("fdResult").hidden = true; $("fdClear").hidden = true; say("");
    history.replaceState(null, "", location.pathname);
    scrollTo({ top: 0, behavior: "smooth" });
    $("fdQuery").focus({ preventScroll: true });
  }
  $("fdClear").addEventListener("click", clear);
  $("fdResult").addEventListener("click", e => { if (e.target.closest("[data-clear]")) clear(); });
  $("fdQuery").addEventListener("input", e => { say(""); $("fdClear").hidden = !e.target.value; if (/^\d{6}$/.test(e.target.value.trim())) search(e.target.value); });   // 6 digits: no need to press the button

  /* Phone location: browsers allow it only on https */
  if (window.isSecureContext && navigator.geolocation) {
    $("fdGps").hidden = false;
    $("fdGps").addEventListener("click", () => {
      say("Finding your location…");
      navigator.geolocation.getCurrentPosition(async p => {
        try {
          const data = await load(), me = { lat: p.coords.latitude, lng: p.coords.longitude };
          let best = null, min = Infinity;
          data.pins.forEach(x => { const n = km(me, x); if (n < min) { min = n; best = x; } });
          if (min > 60) { say("We could not match your location. Please enter your PIN code."); return; }
          $("fdQuery").value = best.pin;
          search(best.pin);
        } catch (_) { say("Please enter your PIN code."); }
      }, () => say("Location is off. Please enter your PIN code."), { timeout: 10000 });
    });
  }

  /* ---------- Full list with states ---------- */
  let shown = 24, now = "";         // works the same with 12 or 500 dealers
  function list(state) {
    const states = [...dealers.reduce((m, d) => m.set(d.state, (m.get(d.state) || 0) + 1), new Map())].sort((a, b) => b[1] - a[1]);
    $("fdStates").innerHTML = [["", dealers.length], ...states].map(([s, n]) => `<button type="button" data-state="${safe(s)}" class="${s === state ? "active" : ""}" aria-pressed="${s === state}">${safe(s || "All")}<small>(${n})</small></button>`).join("");
    const all = dealers.filter(d => !state || d.state === state);
    $("fdList").innerHTML = all.slice(0, shown).map(d => card(d)).join("");
    $("fdMore").hidden = all.length <= shown;
    $("fdMore").textContent = `Show More Dealers (${all.length - shown} left)`;
    now = state;
  }
  $("fdMore").addEventListener("click", () => { shown += 24; list(now); });
  $("fdStates").addEventListener("click", e => { const b = e.target.closest("[data-state]"); if (b) { shown = 24; list(b.dataset.state); } });
  const ready = get("/distributor/dealers.json").then(j => { dealers = j; list(""); })
    .catch(e => { console.error("Dealer list:", e); $("fdList").innerHTML = "<p>The dealer list could not be loaded. Please call +91-8000007336.</p>"; });

  const q = new URLSearchParams(location.search).get("place");        // shared link: ?place=332001
  if (q) { $("fdQuery").value = q; search(q); }
})();

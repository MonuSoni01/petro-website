/* PETRO SHARED PARTS: video slider (.ph-vslider), pop-ups (data-open), moving rows (data-row),
   photo viewer (data-viewer) and Our Journey (#companyJourney).
   Each part starts only if the page has it. The video slider also needs Swiper on the page. */
(function () {
  "use strict";
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  function player(id, sound) {
    const f = document.createElement("iframe");
    f.src = "https://www.youtube.com/embed/" + id + "?autoplay=1&rel=0&playsinline=1" +
      (sound ? "" : "&mute=1&loop=1&controls=0&playlist=" + id);
    f.allow = "autoplay; encrypted-media; fullscreen";
    f.allowFullscreen = true;
    f.title = "Petro Industech video";
    return f;
  }

  /* ---------- Pop-up player (with sound) ---------- */
  const modal = document.createElement("dialog");
  modal.className = "ph-modal";
  modal.setAttribute("aria-label", "Video");
  modal.innerHTML = '<button type="button" aria-label="Close video"><i class="fa-solid fa-xmark"></i></button><div></div>';
  document.body.appendChild(modal);
  function openVideo(id) {
    modal.classList.add("is-tall");
    $("div", modal).replaceChildren(player(id, true));
    modal.showModal();
  }
  $("button", modal).addEventListener("click", () => modal.close());
  modal.addEventListener("click", e => { if (e.target === modal) modal.close(); });
  modal.addEventListener("close", () => $("div", modal).replaceChildren());

  /* ---------- Video sliders: only the centre video plays, and only on screen ---------- */
  const SLIDER_DELAY = 8000;
  $$(".ph-vslider").forEach(el => {
    const wrap = $(".swiper-wrapper", el);
    const originals = Array.from(wrap.children);
    while (wrap.children.length < 10) {           // enough slides for an endless loop
      originals.forEach(s => {
        const c = s.cloneNode(true);
        c.setAttribute("aria-hidden", "true");
        $("button", c).tabIndex = -1;
        wrap.appendChild(c);
      });
    }
    let visible = false;
    const stop = () => $$("iframe", el).forEach(f => { f.parentNode.classList.remove("is-playing"); f.remove(); });
    const play = () => {
      stop();
      const card = $(".swiper-slide-active .ph-vcard", el);
      if (!visible || calm || !card) return;
      card.insertBefore(player(card.dataset.yt), $("button", card));
      card.classList.add("is-playing");
    };
    const box = el.parentNode;
    const sw = new Swiper(el, {
      loop: true, centeredSlides: true, slidesPerView: "auto", spaceBetween: 12, speed: 500,
      autoplay: calm ? false : { delay: SLIDER_DELAY, disableOnInteraction: false, pauseOnMouseEnter: true },
      navigation: { prevEl: $(".ph-arrow--prev", box), nextEl: $(".ph-arrow--next", box) },
      on: { slideChangeTransitionStart: stop, slideChangeTransitionEnd: play }
    });
    if (sw.autoplay) sw.autoplay.stop();
    el.addEventListener("click", e => {
      const slide = e.target.closest(".swiper-slide");
      if (!slide) return;
      if (slide.classList.contains("swiper-slide-active")) { openVideo($(".ph-vcard", slide).dataset.yt); return; }
      sw.clickedSlide = slide;
      sw.clickedIndex = sw.slides.indexOf(slide);
      sw.slideToClickedSlide();
    });
    new IntersectionObserver(([x]) => {
      visible = x.isIntersecting;
      if (!calm) sw.autoplay[visible ? "start" : "stop"]();
      visible ? play() : stop();
    }, { threshold: 0.4 }).observe(el);
  });

  /* ---------- Pop-ups ---------- */
  $$("[data-open]").forEach(b => b.addEventListener("click", () => document.getElementById(b.dataset.open).showModal()));
  $$(".ph-pop").forEach(d => {
    d.addEventListener("click", e => { if (e.target === d || e.target.closest("[data-close]")) d.close(); });
  });

  /* ---------- Moving row: goes one card at a time, never ends, stops while someone is using it ---------- */
  const ROW_DELAY = 2800;
  function row(el, prev, next) {
    const cards = Array.from(el.children);
    if (cards.length < 2) return;
    if (el.scrollWidth <= el.clientWidth + 4) { [prev, next].forEach(b => { if (b) b.hidden = true; }); return; }
    cards.forEach(c => {
      const k = c.cloneNode(true);
      k.setAttribute("aria-hidden", "true");
      [k, ...k.querySelectorAll("a, button")].forEach(x => { x.tabIndex = -1; });
      el.appendChild(k);
    });
    const loop = () => el.children[cards.length].offsetLeft - cards[0].offsetLeft;
    const one = () => cards[1].offsetLeft - cards[0].offsetLeft;
    const jump = x => el.scrollTo({ left: x, behavior: "instant" });
    const go = d => {
      if (d < 0 && el.scrollLeft < one() / 2) jump(el.scrollLeft + loop());
      if (d > 0 && el.scrollLeft >= loop() - 2) jump(el.scrollLeft - loop());
      el.scrollTo({ left: (Math.round(el.scrollLeft / one()) + d) * one(), behavior: calm ? "instant" : "smooth" });
    };
    if (prev) prev.addEventListener("click", () => { rest = Date.now(); go(-1); });
    if (next) next.addEventListener("click", () => { rest = Date.now(); go(1); });
    let rest = 0, hover = false, seen = false;
    el.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") hover = true; });
    el.addEventListener("pointerleave", () => { hover = false; });
    ["touchstart", "touchmove", "wheel"].forEach(n => el.addEventListener(n, () => { rest = Date.now(); }, { passive: true }));
    new IntersectionObserver(([x]) => { seen = x.isIntersecting; }, { threshold: 0.3 }).observe(el);
    if (!calm) setInterval(() => {
      if (seen && !hover && !document.hidden && Date.now() - rest > 4000 && !el.contains(document.activeElement) && !$("dialog[open]")) go(1);
    }, ROW_DELAY);
  }
  $$("[data-row]").forEach(el => row(el, $(`[data-row-prev="${el.id}"]`), $(`[data-row-next="${el.id}"]`)));

  /* ---------- Photo viewer: click a photo to open it large, then slide ---------- */
  $$("[data-viewer]").forEach(box => {
    const pics = $$("button[data-full]", box).filter(b => !b.closest("[aria-hidden=true]"));
    const d = document.createElement("dialog");
    d.className = "ph-viewer";
    d.setAttribute("aria-label", box.dataset.viewer);
    d.innerHTML = '<button type="button" class="ph-viewer__x" aria-label="Close"><i class="fa-solid fa-xmark"></i></button><figure><img alt=""><figcaption></figcaption></figure><button type="button" class="ph-arrow ph-arrow--prev" aria-label="Previous"><i class="fa-solid fa-chevron-left"></i></button><button type="button" class="ph-arrow ph-arrow--next" aria-label="Next"><i class="fa-solid fa-chevron-right"></i></button>';
    document.body.appendChild(d);
    let n = 0;
    const show = i => {
      n = (i + pics.length) % pics.length;
      const im = $("img", d);
      im.src = pics[n].dataset.full;
      im.alt = $("img", pics[n]).alt;
      $("figcaption", d).innerHTML = `${pics[n].dataset.name}<small>${n + 1} / ${pics.length}</small>`;
      im.classList.remove("is-in"); void im.offsetWidth; im.classList.add("is-in");
    };
    box.addEventListener("click", e => {
      const b = e.target.closest("button[data-full]");
      if (!b) return;
      show(pics.findIndex(p => p.dataset.full === b.dataset.full));
      d.showModal();
    });
    $(".ph-arrow--prev", d).addEventListener("click", () => show(n - 1));
    $(".ph-arrow--next", d).addEventListener("click", () => show(n + 1));
    $(".ph-viewer__x", d).addEventListener("click", () => d.close());
    d.addEventListener("click", e => { if (e.target === d || e.target.tagName === "FIGURE") d.close(); });
    d.addEventListener("keydown", e => { if (/Arrow(Left|Right)/.test(e.key)) show(n + (e.key === "ArrowLeft" ? -1 : 1)); });
    let x0 = 0;
    d.addEventListener("touchstart", e => { x0 = e.touches[0].clientX; }, { passive: true });
    d.addEventListener("touchend", e => { const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 45) show(n + (dx < 0 ? 1 : -1)); });
  });

  window.PetroUI = { player, row };

  /* ---------- Company journey ---------- */
  if (!$("#companyJourney")) return;
  const jr = $("#companyJourney"), years = $$(".ph-year", jr), dots = $$(".ph-journey__rail button", jr), bgs = $(".ph-journey__bgs", jr);
  years.forEach(y => { const i = document.createElement("i"); bgs.appendChild(i); });
  let jNow = 0, jAuto = !calm;
  function goYear(n, byHand) {
    jNow = (n + years.length) % years.length;
    years.forEach((y, k) => y.classList.toggle("is-on", k === jNow));
    dots.forEach((d, k) => { d.classList.toggle("is-on", k === jNow); d.classList.toggle("is-past", k < jNow || (k === jNow && !jAuto)); d.setAttribute("aria-pressed", k === jNow); });
    Array.from(bgs.children).forEach((b, k) => {
      if (k === jNow && !b.style.backgroundImage) b.style.backgroundImage = `url("${$("img", years[k]).src}")`;
      b.classList.toggle("is-on", k === jNow);
    });
    const rail = dots[jNow].parentNode;
    rail.scrollTo({ left: dots[jNow].offsetLeft - rail.clientWidth / 2 + 42, behavior: byHand === undefined ? "auto" : "smooth" });
  }
  dots.forEach((d, k) => {
    d.addEventListener("click", () => goYear(k, true));
    $("i", d).addEventListener("animationend", () => { if (jAuto && k === jNow) goYear(jNow + 1, false); });
  });
  let jHover = false, jSeen = false;
  const hold = () => jr.classList.toggle("is-held", jHover || !jSeen);
  jr.addEventListener("mouseenter", () => { jHover = true; hold(); });
  jr.addEventListener("mouseleave", () => { jHover = false; hold(); });
  new IntersectionObserver(([x]) => { jSeen = x.isIntersecting; hold(); }, { threshold: 0.35 }).observe(jr);
  goYear(0);
})();

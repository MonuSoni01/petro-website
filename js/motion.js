/* ANIMATION FOR THE WHOLE SITE. Loaded on every page by /js/site-components.js; the looks are in /css/motion.css.
   It walks through the page between header and footer, takes headings, photos, cards and text blocks,
   and shows them while scrolling down. Scrolling back up takes them out again.
   Keep something still:  <div data-still> … </div> */
(function () {
  "use strict";
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;

  const SKIP = "petro-header, petro-footer, script, style, noscript, template, dialog, br, hr, option, [data-in], [data-still], [data-row], .swiper, .owl-carousel, .carousel, .modal, .ph-journey, .ph-fab, .ph-enq, .ph-pop, .pc-bar, .pd-gal, .pd-stick, .pl-tray, .pd-row, .thank-you-popup, .g-recaptcha, .tab-content, .st-certs, .nf-art, .ph-stats, .top-bar, .mobile-bottom-bar, .pg-still";
  const HOLDS = "dialog, .modal, .swiper, [data-row], .g-recaptcha, .pd-gal, .tab-content, [data-still]";
  const CARD = ".ph-prod, .ph-plan, .bl-card, .pm-story, article, [class*=card]";   // moves as one piece
  const MAX = 460;                                   // a block taller than this is opened and its parts move instead
  const seen = new WeakSet();

  /* the area reaches far above the screen, so "not inside" always means: still below the screen */
  const io = new IntersectionObserver(list => list.forEach(x => x.target.classList.toggle("is-in", x.isIntersecting)), { rootMargin: "1000000px 0px -7% 0px" });

  function mark(el, n, kind) {
    if (seen.has(el)) return;
    seen.add(el);
    const r = el.getBoundingClientRect();
    if (r.top < innerHeight * .93) el.classList.add("is-in");                      // already on screen: no blink
    if (kind) { el.dataset.in = kind; clip(el); } else if (!el.dataset.in) el.dataset.in = "";
    if (n && !el.style.getPropertyValue("--n")) el.style.setProperty("--n", n);
    io.observe(el);
  }
  const clip = el => { const s = el.closest("section, .container, .container-fluid"); const box = s && (s.tagName === "SECTION" ? s : s.parentElement); if (box && box !== document.body) box.classList.add("in-clip"); };

  function walk(el, n = 0, depth = 0) {
    if (el.nodeType !== 1 || depth > 14 || seen.has(el) || el.matches(SKIP)) return;
    const cs = getComputedStyle(el), r = el.getBoundingClientRect();
    if (cs.display === "none" || /fixed|sticky|absolute/.test(cs.position)) return;
    if (cs.display === "contents" || cs.display === "inline") { if (el.tagName !== "IMG") return Array.from(el.children).forEach(c => walk(c, n, depth + 1)); }
    if (r.height < 2) return Array.from(el.children).forEach(c => walk(c, n, depth + 1));

    const kids = Array.from(el.children).filter(c => c.getBoundingClientRect().height > 2);
    const row = kids.length > 1 && /grid|flex/.test(cs.display) && kids.some(c => c.getBoundingClientRect().left > kids[0].getBoundingClientRect().left + 40) && kids[0].getBoundingClientRect().height > 70;
    const leaf = !kids.length || /^(H[1-6]|P|IMG|FIGURE|PICTURE|IFRAME|VIDEO|TABLE|LI|A|BUTTON|DETAILS|BLOCKQUOTE|SVG|FORM|INPUT|SELECT|LABEL)$/i.test(el.tagName);
    if (leaf || (el.matches(CARD) && r.height < 760 && r.width < innerWidth * .96 && !el.querySelector(HOLDS)) || (!row && r.height <= MAX && !el.querySelector(HOLDS) && !/^(SECTION|MAIN|BODY)$/.test(el.tagName))) return mark(el, n);

    /* two halves side by side: one from the left, one from the right */
    const wide = kids.length === 2 && row && innerWidth > 991 && kids.every(c => c.getBoundingClientRect().height <= 900 && !c.querySelector(HOLDS) && !c.matches(SKIP) && !c.querySelector("[data-in]") && getComputedStyle(c).position !== "sticky");
    if (wide && Math.abs(kids[0].getBoundingClientRect().top - kids[1].getBoundingClientRect().top) < 260) return kids.forEach((c, i) => mark(c, 0, i ? "right" : "left"));

    const first = kids.length ? kids[0].getBoundingClientRect().left : 0;
    let col = 0;
    Array.from(el.children).forEach(c => { if (row) { col = c.getBoundingClientRect().left <= first + 8 ? 0 : col + 1; } walk(c, row ? Math.min(col, 5) : 0, depth + 1); });
  }

  function start() {
    document.documentElement.classList.add("has-in");
    document.querySelectorAll("[data-in]").forEach(el => mark(el));
    const roots = Array.from(document.body.children);
    roots.forEach(el => walk(el));
    /* lists that are drawn again (filters, search, "show more") */
    let queue = null;
    const later = () => {
      const all = queue; queue = null;
      all.forEach(a => {
        if (!a.isConnected || !a.parentElement || a.parentElement === document.body || a.closest(SKIP) || a.parentElement.closest("[data-in]")) return;
        const kids = Array.from(a.parentElement.children), c = Math.max(1, Math.round(a.parentElement.clientWidth / (a.offsetWidth || 1)));
        walk(a, kids.length > 1 && c > 1 ? kids.indexOf(a) % c : 0);
      });
    };
    new MutationObserver(list => {
      const fresh = list.flatMap(m => Array.from(m.addedNodes)).filter(a => a.nodeType === 1);
      if (!fresh.length) return;
      if (!queue) { queue = new Set(); queueMicrotask(later); }
      fresh.forEach(a => queue.add(a));
    }).observe(document.body, { childList: true, subtree: true });
  }
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", start) : start();
})();

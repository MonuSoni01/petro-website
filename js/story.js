/* FOUNDER JOURNEY and NITESH KHURANA pages: animations that follow the scroll.
   Text stays in the page as it is; without JavaScript or with "reduced motion" nothing moves. */
(function () {
  "use strict";
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const jobs = [];
  const clamp = n => Math.max(0, Math.min(1, n));

  /* The middle line fills with gold; the year that you are reading lights up */
  $$(".st-story .container").forEach(box => {
    const years = $$(".st-ch", box);
    box.classList.add("is-live");
    jobs.push(h => {
      const r = box.getBoundingClientRect();
      box.style.setProperty("--p", clamp((h * .55 - r.top) / r.height));
      years.forEach(y => { const b = y.querySelector(".st-ch__yr").getBoundingClientRect(); y.classList.toggle("is-now", b.top + b.height / 2 < h * .56); });
    });
  });

  /* Statement on dark: words light up one by one while scrolling */
  $$("[data-words]").forEach(sec => {
    const words = [];
    const split = node => Array.from(node.childNodes).forEach(n => {
      if (n.nodeType === 1) return split(n);
      if (n.nodeType !== 3 || !n.textContent.trim()) return;
      const f = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach(w => {
        if (!w.trim()) { f.append(w); return; }
        const s = document.createElement("span"); s.className = "st-w"; s.textContent = w; f.append(s); words.push(s);
      });
      n.replaceWith(f);
    });
    $$("p", sec).forEach(split);
    jobs.push(h => {
      const r = sec.getBoundingClientRect(), n = clamp((h * .85 - r.top) / (Math.min(r.height, h) * .8)) * words.length;
      words.forEach((w, i) => w.classList.toggle("is-lit", i < n));
    });
  });

  /* Steps: the dashed line and the numbers fill one after the other */
  const steps = document.getElementById("nkSteps");
  if (steps) new IntersectionObserver(([x]) => { if (x.isIntersecting) steps.classList.add("is-live"); else if (x.boundingClientRect.top > 0) steps.classList.remove("is-live"); }, { threshold: .3 }).observe(steps);

  let wait = false;
  const run = () => { wait = false; jobs.forEach(j => j(innerHeight)); };
  const ask = () => { if (!wait) { wait = true; requestAnimationFrame(run); } };
  addEventListener("scroll", ask, { passive: true });
  addEventListener("resize", ask);
  run();
})();

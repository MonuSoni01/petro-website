/* FAQ page: search as you type, and the topic list follows the page. */
(function () {
  "use strict";
  const $ = id => document.getElementById(id);
  const groups = Array.from(document.querySelectorAll(".fq-group")).map(el => ({ el, link: document.querySelector(`.fq-nav a[href="#${el.id}"]`), items: Array.from(el.querySelectorAll("details")).map(d => ({ d, open: d.open, text: d.textContent.toLowerCase() })) }));
  const SMALL = /^(the|and|for|you|can|how|what|are|does|with|your|from|which|when)$/;

  $("fqQuery").addEventListener("input", e => {
    const words = e.target.value.toLowerCase().split(/[^a-z0-9]+/).filter(w => w.length > 1 && !SMALL.test(w));
    let total = 0;
    groups.forEach(g => {
      let n = 0;
      g.items.forEach(x => { const ok = words.every(w => x.text.includes(w)); x.d.hidden = !ok; x.d.open = words.length ? ok : x.open; if (ok) n++; });
      g.el.hidden = !n; g.link.parentElement.hidden = !n; total += n;
    });
    $("fqNone").hidden = total > 0;
  });
  $("fqForm").addEventListener("submit", e => { e.preventDefault(); document.querySelector(".fq-body").scrollIntoView({ behavior: "smooth" }); });

  const spot = () => {
    let now = groups[0];
    groups.forEach(g => { if (!g.el.hidden && g.el.getBoundingClientRect().top < 200) now = g; });
    groups.forEach(g => g.link.classList.toggle("is-on", g === now));
  };
  addEventListener("scroll", spot, { passive: true });
  spot();
})();

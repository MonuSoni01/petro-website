/* POLICY PAGES: change the "Updated on" dates here, nowhere else. Write them as year-month-day. */
const POLICY_DATES = {
  privacy: "2026-12-23",
  terms:   "2026-12-23",
  refund:  "2026-12-23"
};

document.querySelectorAll("[data-policy-date]").forEach(el => {
  const d = POLICY_DATES[el.dataset.policyDate];
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d || "")) return;
  el.dateTime = d;
  el.textContent = new Date(d + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
});

/* The list on the left follows the page */
(function () {
  const links = Array.from(document.querySelectorAll(".po-toc a")), parts = links.map(a => document.querySelector(a.getAttribute("href")));
  const spot = () => {
    let n = 0;
    parts.forEach((p, i) => { if (p.getBoundingClientRect().top < 190) n = i; });
    if (innerHeight + scrollY > document.querySelector(".po-body").offsetTop + document.querySelector(".po-body").offsetHeight) n = parts.length - 1;
    links.forEach((a, i) => a.classList.toggle("is-on", i === n));
  };
  addEventListener("scroll", spot, { passive: true });
  spot();
})();

/* OUR BLOGS: search, topics and "show more". The blogs themselves are in our-blogs.html. */
(function () {
  "use strict";
  /* the newest 4 are already shown at the top, so the plain list starts from the 5th */
  const STEP = 12, $ = id => document.getElementById(id);
  const cards = Array.from($("blGrid").children).map(el => ({ el, text: el.textContent.toLowerCase(), topic: el.dataset.topic }));
  let topic = "", shown = STEP;

  function draw() {
    const words = $("blQuery").value.toLowerCase().split(/\s+/).filter(Boolean);
    const plain = !topic && !words.length;
    const found = plain ? cards.slice(4) : cards.filter(c => (!topic || c.topic === topic) && words.every(w => c.text.includes(w)));
    cards.forEach(c => { c.el.hidden = true; });
    found.slice(0, shown).forEach(c => { c.el.hidden = false; });
    $("blCount").textContent = found.length ? (plain ? "" : `${found.length} blog${found.length > 1 ? "s" : ""} found`) : "No blog found. Try another word.";
    $("blMore").hidden = found.length <= shown;
    $("blMore").textContent = `Show More Blogs (${found.length - shown} left)`;
    document.querySelectorAll("#blTopics button").forEach(b => { const on = b.dataset.topic === topic; b.classList.toggle("active", on); b.setAttribute("aria-pressed", on); });
  }
  $("blTopics").addEventListener("click", e => { const b = e.target.closest("button"); if (b) { topic = b.dataset.topic; shown = STEP; draw(); } });
  $("blQuery").addEventListener("input", () => { topic = ""; shown = STEP; draw(); });
  $("blForm").addEventListener("submit", e => { e.preventDefault(); $("blTopics").scrollIntoView({ behavior: "smooth", block: "center" }); });
  $("blMore").addEventListener("click", () => { shown += STEP; draw(); });
  draw();
})();

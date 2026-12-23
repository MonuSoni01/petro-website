/* CONTACT page: the four "How can we help" buttons choose the enquiry type; Google Ads conversion after a saved enquiry. */
(function () {
  "use strict";
  const type = document.getElementById("coType"), box = document.getElementById("coForm");
  document.querySelectorAll(".co-need [data-type]").forEach(b => b.addEventListener("click", () => {
    type.value = b.dataset.type;
    box.scrollIntoView({ behavior: "smooth", block: "start" });
    setTimeout(() => box.querySelector("[name=Full-Name]").focus({ preventScroll: true }), 600);
  }));
  document.addEventListener("petro:lead-sent", () => {
    if (typeof gtag === "function") gtag("event", "conversion", { send_to: "AW-441587580/8lFCCLzVsYkbEPyuyNIB" });
  });
})();

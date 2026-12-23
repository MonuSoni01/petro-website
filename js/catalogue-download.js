/* CATALOGUE page: the download form. Details go to the same Google Sheet, then the PDF opens. */
(function () {
  "use strict";
  const ENDPOINT = "https://script.google.com/macros/s/AKfycbxK9P-VF5E3Hb3TyKTKwuzYsC4lUhm9qy7GrN4MsbfQRMmX_Ll_7qEveNtNLYj938MP/exec";

  /* New PDF? Change the path here and in catalogue.html ("View Online") */
  const CATALOGUES = {
    bath: { name: "Bath Accessories Catalogue", pdf: "wp-content/uploads/2025/05/Bath-Accessories-Catalogue.pdf", label: "Bath_Accessories_Catalogue" },
    hardware: { name: "Hardware Products Catalogue", pdf: "wp-content/uploads/2025/05/Hardware-Catalogue.pdf", label: "Hardware_Catalogue" },
    ss: { name: "Stainless Steel Catalogue", pdf: "wp-content/uploads/2026/ss-catalogue.pdf", label: "SS_Catalogue" }
  };
  const STATES = ["Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal", "Delhi", "Chandigarh", "Jammu and Kashmir", "Ladakh", "Puducherry", "Lakshadweep", "Andaman and Nicobar Islands", "Dadra and Nagar Haveli and Daman and Diu"];

  const $ = id => document.getElementById(id);
  const box = $("getCatalogue"), form = $("gcForm"), msg = $("gcMsg"), send = $("gcSend"), done = $("gcDone");
  STATES.forEach(s => $("gcState").add(new Option(s, s)));
  let now = null, busy = false;

  document.addEventListener("click", e => {
    const b = e.target.closest("[data-get]");
    if (!b) return;
    now = CATALOGUES[b.dataset.get];
    $("gcTitle").textContent = now.name;
    $("gcCover").src = document.querySelector(`.cg-book[data-get="${b.dataset.get}"] img`).src;
    msg.textContent = "";
    form.hidden = false; done.hidden = true;
    box.showModal();
  });
  box.addEventListener("click", e => { if (!busy && (e.target === box || e.target.closest("[data-shut]"))) box.close(); });
  box.addEventListener("cancel", e => { if (busy) e.preventDefault(); });

  form.addEventListener("submit", async e => {
    e.preventDefault();
    if (busy || !now) return;
    const v = new FormData(form), data = new FormData();
    data.set("Full-Name", v.get("name").trim());
    data.set("Contact-Number", v.get("mobile"));
    data.set("Email-Address", "");
    data.set("City", "");
    data.set("State", v.get("state"));
    data.set("Enquiry-Type", "Catalogue Download");
    data.set("Message", `Catalogue: ${now.name}\nBusiness / Company: ${v.get("business").trim()}\nBusiness Type: ${v.get("businessType")}`);
    data.set("Source-Page", location.pathname);

    busy = send.disabled = true;
    msg.textContent = "Please wait…";
    try {
      const r = await fetch(ENDPOINT, { method: "POST", body: data, redirect: "follow" });
      if (!r.ok) throw new Error("HTTP " + r.status);
      const j = JSON.parse(await r.text());
      if (j.status !== "success" && j.success !== true) throw new Error(j.message || "Not confirmed");

      if (window.petroTrackEvent) window.petroTrackEvent("pdf_download", now.label);
      (window.dataLayer = window.dataLayer || []).push({ event: "pdf_download", pdf_label: now.label, catalogue_name: now.name });
      const url = new URL(now.pdf, location.href).href;
      form.reset(); form.hidden = true; done.hidden = false;
      $("gcLink").href = url;
      const a = document.createElement("a");
      a.href = url; a.download = "";
      document.body.appendChild(a); a.click(); a.remove();
    } catch (err) {
      console.error("Catalogue form:", err);
      msg.innerHTML = 'Your details could not be sent. Please try again, or ask us on <a href="https://wa.me/918000007336?text=' + encodeURIComponent("Please send me the " + now.name) + '" target="_blank" rel="noopener">WhatsApp</a>.';
    } finally {
      busy = send.disabled = false;
    }
  });
})();

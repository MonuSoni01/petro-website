/* CAREERS page: job filter and the 3-step application form.
   Applications go to the same Google Apps Script as before (sheet + resume file).
   Education, salary and joining time are written at the top of the message, because the sheet has no columns for them. */
(function () {
  "use strict";
  const ENDPOINT = "https://script.google.com/macros/s/AKfycbxKr-Rj2eVnXRBYBJtXz3HbPKVFdpKozVNFpRsuOqqjloLO50xOfQg5SS6PtnC3brgr/exec";
  const MAX_MB = 5;
  const $ = id => document.getElementById(id);
  const jobs = Array.from(document.querySelectorAll(".cr-job"));

  $("crKinds").addEventListener("click", e => {
    const b = e.target.closest("button");
    if (!b) return;
    $("crKinds").querySelectorAll("button").forEach(x => { x.classList.toggle("active", x === b); x.setAttribute("aria-pressed", x === b); });
    jobs.forEach(j => { j.hidden = !!b.dataset.kind && j.dataset.kind !== b.dataset.kind; });
  });

  const form = $("crForm"), steps = Array.from(form.querySelectorAll("[data-step]")), bar = Array.from(form.querySelectorAll(".cr-bar li"));
  const f = form.elements;
  jobs.forEach(j => $("crOpen").append(new Option(j.querySelector("[data-apply]").dataset.apply)));
  let step = 0, busy = false;

  function go(n, focus = true) {
    step = n;
    steps.forEach((s, i) => { s.hidden = i !== n; });
    bar.forEach((b, i) => { b.classList.toggle("is-on", i <= n); });
    $("crBack").hidden = !n;
    $("crNext").textContent = n === steps.length - 1 ? "Submit Application" : "Continue";
    $("crMsg").textContent = "";
    if (focus) { const x = steps[n].querySelector("input, select"); if (x && x.type !== "file") x.focus({ preventScroll: true }); }
  }
  const other = () => { const on = f.position.value === "Other"; $("crOther").hidden = !on; f.otherPosition.required = on; };
  f.position.addEventListener("change", other);
  $("crBack").addEventListener("click", () => go(step - 1));
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-apply]");
    if (!b) return;
    f.position.value = b.dataset.apply; other();
    $("apply").scrollIntoView({ behavior: "smooth" });
    if (!$("crDone").hidden) again();
    setTimeout(() => go(step), 700);
  });
  function again() { $("crDone").hidden = true; form.classList.remove("is-done"); go(0, false); }

  f.file.addEventListener("change", () => {
    const x = f.file.files[0];
    $("crMsg").textContent = "";
    if (x && (x.size > MAX_MB * 1048576 || !/\.(pdf|docx?)$/i.test(x.name))) {
      $("crMsg").textContent = x.size > MAX_MB * 1048576 ? `This file is bigger than ${MAX_MB} MB. Please choose a smaller one.` : "Please choose a PDF or Word file.";
      f.file.value = "";
    }
    $("crFile").textContent = f.file.files[0] ? f.file.files[0].name : "Choose your resume";
  });
  const base64 = file => new Promise((yes, no) => { const r = new FileReader(); r.onload = () => yes(r.result.split(",")[1]); r.onerror = no; r.readAsDataURL(file); });

  form.addEventListener("submit", async e => {
    e.preventDefault();
    if (busy) return;
    const bad = Array.from(steps[step].querySelectorAll("input, select, textarea")).find(x => !x.checkValidity());
    if (bad) { bad.reportValidity(); return; }
    if (step < steps.length - 1) { go(step + 1); return; }

    busy = $("crNext").disabled = true;
    $("crNext").textContent = "Submitting…";
    $("crMsg").textContent = "";
    try {
      const d = new FormData(), file = f.file.files[0], v = n => f[n].value.trim();
      d.append("name", v("name")); d.append("phone", v("phone")); d.append("email", v("email"));
      d.append("position", v("position") === "Other" ? v("otherPosition") : v("position"));
      d.append("experience", v("experience")); d.append("location", v("location"));
      d.append("message", [`Education: ${v("education")}`, v("salary") && `Expected salary: ${v("salary")}`, `Can join: ${v("join")}`, v("message")].filter(Boolean).join("\n"));
      d.append("resume", file ? await base64(file) : ""); d.append("fileName", file ? file.name : ""); d.append("fileType", file ? file.type || "application/pdf" : "");
      const r = await (await fetch(ENDPOINT, { method: "POST", body: d })).json();
      if (r.status !== "success") throw new Error(r.message || "Not saved");
      form.reset(); other(); $("crFile").textContent = "Choose your resume";
      form.classList.add("is-done");
      $("crDone").hidden = false;
      $("crDone").focus({ preventScroll: true });
    } catch (err) {
      console.error("Career form:", err);
      $("crMsg").innerHTML = 'Your application could not be sent. Please try again, or send your resume to <a href="mailto:hr@petroindustech.com">hr@petroindustech.com</a>.';
    } finally {
      busy = $("crNext").disabled = false;
      $("crNext").textContent = "Submit Application";
    }
  });
})();

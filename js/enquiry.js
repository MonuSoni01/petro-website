/* ==========================================================================
   PETRO ENQUIRY  -  floating button + step-by-step form, for any page

   ADD TO A PAGE (before </body>):
     <script src="/js/enquiry.js"></script>
     <script src="/js/form.js" defer></script>
     <script src="https://www.google.com/recaptcha/api.js" async defer></script>
   and css/home.css in <head>.

   OPEN IT FROM ANY BUTTON:
     <button data-enquiry="Join Channel Partner Program (CPP)"
             data-enquiry-note="I am interested in the Basic Plan.">Apply</button>
   data-enquiry must match one of the "Enquiry-Type" values below, or be empty.
   ========================================================================== */
(function () {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  document.currentScript.insertAdjacentHTML("beforebegin", `
<!-- FLOATING ENQUIRY: any button with data-enquiry="Type" opens this panel -->
  <button type="button" class="ph-fab" data-enquiry="" aria-haspopup="dialog" aria-controls="enquiryPanel"><span class="ph-fab__ic"><i class="fa-solid fa-comment-dots" aria-hidden="true"></i></span><span>Enquire Now</span></button>
  <div class="ph-enq" id="enquiryPanel" inert>
    <div class="ph-enq__shade" data-enquiry-close></div>
    <div class="ph-enq__box" role="dialog" aria-modal="true" aria-label="Enquiry form">
      <div class="ph-enq__top">
        <button type="button" class="ph-enq__back" id="enqBack" aria-label="Previous question" hidden><i class="fa-solid fa-arrow-left"></i></button>
        <span id="enqCount" aria-live="polite">1 of 5</span>
        <button type="button" class="ph-enq__x" data-enquiry-close aria-label="Close enquiry form"><i class="fa-solid fa-xmark"></i></button>
        <div class="ph-enq__bar"><i id="enqBar"></i></div>
      </div>
      <form name="submit-to-google-sheet" id="stepEnquiry" autocomplete="on">
        <input type="hidden" name="Full-Name"><input type="hidden" name="Contact-Number"><input type="hidden" name="City"><input type="hidden" name="State"><input type="hidden" name="Message">

        <fieldset data-step>
          <legend>What is your enquiry about?</legend>
          <div class="ph-types">
            <label><input type="radio" name="Enquiry-Type" value="Join Channel Partner Program (CPP)" required><span><i class="fa-solid fa-handshake" aria-hidden="true"></i>Join CPP</span></label>
            <label><input type="radio" name="Enquiry-Type" value="Become a Dealer / Distributor" required><span><i class="fa-solid fa-store" aria-hidden="true"></i>Become a Dealer / Distributor</span></label>
            <label><input type="radio" name="Enquiry-Type" value="Bulk Order / Wholesale Purchase" required><span><i class="fa-solid fa-boxes-stacked" aria-hidden="true"></i>Bulk Order</span></label>
            <label><input type="radio" name="Enquiry-Type" value="Request Product Price / Quotation" required><span><i class="fa-solid fa-tag" aria-hidden="true"></i>Price / Quotation</span></label>
            <label><input type="radio" name="Enquiry-Type" value="Request Product Catalogue" required><span><i class="fa-solid fa-book-open" aria-hidden="true"></i>Product Catalogue</span></label>
            <label><input type="radio" name="Enquiry-Type" value="Export Query" required><span><i class="fa-solid fa-earth-asia" aria-hidden="true"></i>Export Query</span></label>
            <label><input type="radio" name="Enquiry-Type" value="Find Nearest Dealer / Distributor" required><span><i class="fa-solid fa-location-dot" aria-hidden="true"></i>Find a Dealer near me</span></label>
            <label><input type="radio" name="Enquiry-Type" value="Complaint / Service Support" required><span><i class="fa-solid fa-headset" aria-hidden="true"></i>Complaint / Support</span></label>
            <label><input type="radio" name="Enquiry-Type" value="General Enquiry" required><span><i class="fa-solid fa-circle-question" aria-hidden="true"></i>Something else</span></label>
          </div>
          <button type="button" class="ph-btn ph-btn--teal" data-next>Continue <i class="fa-solid fa-arrow-right"></i></button>
        </fieldset>

        <fieldset data-step hidden>
          <legend>What is your company name?</legend>
          <label class="ph-f">Company / shop name<input type="text" id="qCompany" autocomplete="organization" required maxlength="100"></label>
          <label class="ph-f">Your name <small>(optional)</small><input type="text" id="qName" autocomplete="name" maxlength="80"></label>
          <button type="button" class="ph-btn ph-btn--teal" data-next>Continue <i class="fa-solid fa-arrow-right"></i></button>
        </fieldset>

        <fieldset data-step hidden>
          <legend>Which mobile number should we call?</legend>
          <div class="ph-f">
            <label for="qPhone">Mobile number</label>
            <div class="ph-phone"><select id="qCode" aria-label="Country code"><option value="+91">+91 India</option><option value="+977">+977 Nepal</option><option value="+880">+880 Bangladesh</option><option value="+94">+94 Sri Lanka</option><option value="+975">+975 Bhutan</option><option value="+971">+971 United Arab Emirates</option><option value="+966">+966 Saudi Arabia</option><option value="+974">+974 Qatar</option><option value="+968">+968 Oman</option><option value="+965">+965 Kuwait</option><option value="+973">+973 Bahrain</option><option value="+254">+254 Kenya</option><option value="+234">+234 Nigeria</option><option value="+27">+27 South Africa</option><option value="+44">+44 United Kingdom</option><option value="+1">+1 United States</option><option value="+61">+61 Australia</option><option value="">Other </option></select><b aria-hidden="true" id="qCodeText">+91</b><input type="tel" id="qPhone" inputmode="tel" autocomplete="tel-national" required maxlength="16"></div>
          </div>
          <button type="button" class="ph-btn ph-btn--teal" data-next>Continue <i class="fa-solid fa-arrow-right"></i></button>
        </fieldset>

        <fieldset data-step hidden>
          <legend>Where are you located?</legend>
          <label class="ph-f">Country<select id="qCountry"><option value="India">India</option><option value="Nepal">Nepal</option><option value="Bangladesh">Bangladesh</option><option value="Sri Lanka">Sri Lanka</option><option value="Bhutan">Bhutan</option><option value="United Arab Emirates">United Arab Emirates</option><option value="Saudi Arabia">Saudi Arabia</option><option value="Qatar">Qatar</option><option value="Oman">Oman</option><option value="Kuwait">Kuwait</option><option value="Bahrain">Bahrain</option><option value="Kenya">Kenya</option><option value="Nigeria">Nigeria</option><option value="South Africa">South Africa</option><option value="United Kingdom">United Kingdom</option><option value="United States">United States</option><option value="Australia">Australia</option><option value="Other">Other</option></select></label>
          <label class="ph-f" data-in>State<select id="qState" autocomplete="address-level1" required><option value="" disabled selected>Select your state</option><option value="Andhra Pradesh">Andhra Pradesh</option><option value="Arunachal Pradesh">Arunachal Pradesh</option><option value="Assam">Assam</option><option value="Bihar">Bihar</option><option value="Chandigarh">Chandigarh</option><option value="Chhattisgarh">Chhattisgarh</option><option value="Delhi">Delhi</option><option value="Goa">Goa</option><option value="Gujarat">Gujarat</option><option value="Haryana">Haryana</option><option value="Himachal Pradesh">Himachal Pradesh</option><option value="Jammu and Kashmir">Jammu and Kashmir</option><option value="Jharkhand">Jharkhand</option><option value="Karnataka">Karnataka</option><option value="Kerala">Kerala</option><option value="Ladakh">Ladakh</option><option value="Madhya Pradesh">Madhya Pradesh</option><option value="Maharashtra">Maharashtra</option><option value="Manipur">Manipur</option><option value="Meghalaya">Meghalaya</option><option value="Mizoram">Mizoram</option><option value="Nagaland">Nagaland</option><option value="Odisha">Odisha</option><option value="Puducherry">Puducherry</option><option value="Punjab">Punjab</option><option value="Rajasthan">Rajasthan</option><option value="Sikkim">Sikkim</option><option value="Tamil Nadu">Tamil Nadu</option><option value="Telangana">Telangana</option><option value="Tripura">Tripura</option><option value="Uttar Pradesh">Uttar Pradesh</option><option value="Uttarakhand">Uttarakhand</option><option value="West Bengal">West Bengal</option><option value="Andaman and Nicobar Islands">Andaman and Nicobar Islands</option><option value="Dadra and Nagar Haveli and Daman and Diu">Dadra and Nagar Haveli and Daman and Diu</option><option value="Lakshadweep">Lakshadweep</option></select></label>
          <label class="ph-f" data-out hidden>State / region<input type="text" id="qRegion" maxlength="60"></label>
          <label class="ph-f">City<input type="text" id="qCity" autocomplete="address-level2" required maxlength="60"></label>
          <button type="button" class="ph-btn ph-btn--teal" data-next>Continue <i class="fa-solid fa-arrow-right"></i></button>
        </fieldset>

        <fieldset data-step hidden>
          <legend>Tell us what you need</legend>
          <label class="ph-f" for="qMsg">Product, quantity or any question <small>(optional)</small></label>
          <div class="ph-msg"><textarea id="qMsg" rows="5" maxlength="1500" placeholder="Type here or tap the mic and speak"></textarea>
            <div class="ph-mic" id="micBox" hidden><button type="button" id="micBtn" aria-pressed="false"><i class="fa-solid fa-microphone" aria-hidden="true"></i><span>Speak</span></button><select id="micLang" aria-label="Speaking language"><option value="hi-IN">हिंदी</option><option value="en-IN">English</option></select></div>
          </div>
          <p class="ph-mic__note" id="micNote" role="status"></p>
          <div class="ph-cap"><div class="g-recaptcha" data-sitekey="6LcI-1ArAAAAAFiUiiOF8rLFL-tsxVF9cfctPW3i"></div></div>
          <button type="submit" class="ph-btn ph-btn--gold">Submit Enquiry <i class="fa-solid fa-paper-plane"></i></button>
        </fieldset>
      </form>
    </div>
  </div>
`);

  /* ---------- Enquiry panel: one question at a time ---------- */
  const panel = $("#enquiryPanel"), form = $("form", panel), steps = $$("[data-step]", form);
  const q = id => document.getElementById(id);
  let step = 0, opener = null;

  function showStep(n, focus) {
    step = Math.max(0, Math.min(steps.length - 1, n));
    steps.forEach((f, k) => { f.hidden = k !== step; });
    q("enqBack").hidden = step === 0;
    q("enqCount").textContent = (step + 1) + " of " + steps.length;
    q("enqBar").style.width = ((step + 1) / steps.length * 100) + "%";
    $(".ph-enq__box", panel).scrollTop = 0;
    if (step !== steps.length - 1) stopMic();
    const first = $("input:not([type=radio]), select:not(#qCode), textarea", steps[step]);
    if (focus && first) first.focus({ preventScroll: true });
  }

  const phone = q("qPhone"), code = q("qCode");
  const digits = () => {
    let d = phone.value.replace(/\D/g, "");
    if (code.value === "+91") { if (d.length === 12 && d.startsWith("91")) d = d.slice(2); if (d.length === 11 && d[0] === "0") d = d.slice(1); }
    return d;
  };
  function checkPhone() {
    const d = digits();
    const ok = code.value === "+91" ? /^[6-9]\d{9}$/.test(d) : d.length >= 6 && d.length <= 15;
    phone.setCustomValidity(ok ? "" : code.value === "+91" ? "Please enter a 10-digit mobile number." : "Please enter a valid mobile number.");
  }
  function next() {
    checkPhone();
    const bad = $$("input, select, textarea", steps[step]).find(x => !x.closest("[hidden]") && !x.checkValidity());
    if (bad) { bad.reportValidity(); return; }
    showStep(step + 1, true);
  }
  function setCountry() {
    const india = q("qCountry").value === "India";
    $("[data-in]", form).hidden = !india;
    $("[data-out]", form).hidden = india;
    q("qState").required = india;
  }

  form.noValidate = true;
  $$("[data-next]", form).forEach(b => b.addEventListener("click", next));
  q("enqBack").addEventListener("click", () => showStep(step - 1, true));
  $$("input[name=Enquiry-Type]", form).forEach(r => r.addEventListener("click", e => { if (e.detail) setTimeout(next, 220); }));
  form.addEventListener("keydown", e => {
    if (e.key === "Enter" && step < steps.length - 1 && e.target.tagName !== "BUTTON") { e.preventDefault(); next(); }
  });
  phone.addEventListener("input", () => {
    phone.setCustomValidity("");
    if (code.value === "+91" && /^\s*\+\s*91/.test(phone.value)) phone.value = phone.value.replace(/^\s*\+\s*91[\s-]*/, "");   // pasted with +91
  });
  code.addEventListener("change", () => {
    q("qCodeText").textContent = code.value || "Code";
    q("qCountry").selectedIndex = code.selectedIndex;
    setCountry(); phone.focus();
  });
  q("qCountry").addEventListener("change", setCountry);

  // Fill the field names the Google Sheet already uses, just before /js/form.js sends them.
  document.addEventListener("submit", e => {
    if (e.target !== form) return;
    stopMic();
    const set = (n, v) => { form.elements[n].value = v; };
    const company = q("qCompany").value.trim(), india = q("qCountry").value === "India";
    set("Full-Name", q("qName").value.trim() || company);
    set("Contact-Number", code.value === "+91" ? digits() : code.value + digits());
    set("City", q("qCity").value.trim());
    set("State", india ? q("qState").value : (q("qRegion").value.trim() || q("qCountry").value));
    set("Message", ["Company: " + company, "Country: " + q("qCountry").value, q("qMsg").value.trim()].filter(Boolean).join("\n"));
  }, true);
  form.addEventListener("reset", () => setTimeout(() => { q("qCodeText").textContent = "+91"; setCountry(); showStep(0); }));

  /* ---------- Mic: speak and it types (Chrome, Edge, Safari; needs https) ---------- */
  const Speech = window.SpeechRecognition || window.webkitSpeechRecognition;
  let rec = null;
  function stopMic() { if (rec) rec.stop(); }
  if (Speech) {
    q("micBox").hidden = false;
    const btn = q("micBtn"), note = q("micNote"), msg = q("qMsg");
    const live = on => {
      btn.classList.toggle("is-live", on);
      btn.setAttribute("aria-pressed", on);
      $("span", btn).textContent = on ? "Stop" : "Speak";
    };
    btn.addEventListener("click", () => {
      if (rec) { rec.stop(); return; }
      const before = msg.value ? msg.value.trim() + " " : "";
      rec = new Speech();
      rec.lang = q("micLang").value;
      rec.continuous = true;
      rec.interimResults = true;
      rec.onresult = e => { msg.value = before + Array.from(e.results).map(r => r[0].transcript).join(" ").replace(/\s+/g, " ").trim(); };
      rec.onerror = e => {
        note.textContent = e.error === "not-allowed" || e.error === "service-not-allowed"
          ? "Please allow the microphone in your browser, or type your message."
          : e.error === "no-speech" ? "We could not hear you. Tap Speak and try again." : "The mic is not working right now. Please type your message.";
      };
      rec.onend = () => { rec = null; live(false); if (note.textContent === "Listening…") note.textContent = ""; };
      note.textContent = "Listening…";
      live(true);
      rec.start();
    });
  }

  function openEnquiry(btn) {
    opener = btn;
    const type = btn.dataset.enquiry;
    const radio = type && $$("input[name=Enquiry-Type]", form).find(r => r.value === type);
    if (radio) radio.checked = true;
    const msg = q("qMsg");
    if (btn.dataset.enquiryNote && (!msg.value || msg.dataset.auto === msg.value)) msg.value = msg.dataset.auto = btn.dataset.enquiryNote;
    panel.inert = false;
    panel.classList.add("is-open");
    document.body.style.overflow = "hidden";
    showStep(radio ? 1 : step);
    setTimeout(() => showStep(step, true), 320);
  }
  function closeEnquiry() {
    if (!panel.classList.contains("is-open")) return;
    stopMic();
    panel.classList.remove("is-open");
    panel.inert = true;
    document.body.style.overflow = "";
    if (opener) opener.focus({ preventScroll: true });
  }
  $$("[data-enquiry]").forEach(b => b.addEventListener("click", () => openEnquiry(b)));
  // Open from another script: document.dispatchEvent(new CustomEvent("petro:enquire", {detail: {type, note}}))
  document.addEventListener("petro:enquire", e => {
    const from = document.activeElement;
    openEnquiry({ dataset: { enquiry: e.detail.type, enquiryNote: e.detail.note }, focus: o => from && from.focus(o) });
  });
  $$("[data-enquiry-close]").forEach(b => b.addEventListener("click", closeEnquiry));
  document.addEventListener("keydown", e => { if (e.key === "Escape") closeEnquiry(); });
  document.addEventListener("petro:lead-sent", closeEnquiry);   // sent by /js/form.js
})();

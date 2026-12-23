/* ==========================================================================
   PETRO APP PAGE

   YOUR YOUTUBE VIDEOS: write the video id between the quotes of  video: "" .
     https://www.youtube.com/watch?v=AbCdEfGhIjk   ->  video: "AbCdEfGhIjk"
     https://youtube.com/shorts/AbCdEfGhIjk        ->  video: "AbCdEfGhIjk"
   A card without a video shows only its written steps, so nothing looks empty.
   To add one more card copy a { ... } block.
   ========================================================================== */
(function () {
  "use strict";
  const GUIDES = [
    { icon: "user-plus", video: "", en: "How to make your ID", hi: "ID कैसे बनाएँ",
      steps: ["Download the Petro App from the Play Store.", "Open it and enter your mobile number.", "Your account is ready. No password is needed."],
      kadam: ["प्ले स्टोर से पेट्रो ऐप डाउनलोड करें।", "ऐप खोलकर अपना मोबाइल नंबर डालें।", "आपका खाता तैयार है। पासवर्ड की ज़रूरत नहीं।"] },
    { icon: "right-to-bracket", video: "", en: "How to log in", hi: "लॉगिन कैसे करें",
      steps: ["Open the Petro App.", "Enter the same mobile number you used before."],
      kadam: ["पेट्रो ऐप खोलें।", "वही मोबाइल नंबर डालें जिससे खाता बनाया था।"] },
    { icon: "qrcode", video: "", en: "How to scan QR and get points", hi: "QR स्कैन करके पॉइंट कैसे पाएँ",
      steps: ["Open the Petro App and tap ‘Scan QR’.", "Keep the camera on the QR code.", "The points are added to your account."],
      kadam: ["पेट्रो ऐप खोलकर ‘Scan QR’ दबाएँ।", "कैमरा QR कोड पर रखें।", "पॉइंट आपके खाते में जुड़ जाते हैं।"] },
    { icon: "building-columns", video: "", en: "How to add your bank account", hi: "बैंक खाता कैसे जोड़ें",
      steps: ["Tap the Points icon at the bottom, then Redeem.", "Tap Edit and fill name, account number, IFSC code and bank name.", "Tap Save."],
      kadam: ["नीचे Points का निशान दबाएँ, फिर Redeem।", "Edit दबाकर नाम, खाता नंबर, IFSC कोड और बैंक का नाम भरें।", "Save दबाएँ।"] },
    { icon: "indian-rupee-sign", video: "", en: "How to take money in your bank", hi: "पैसा बैंक में कैसे लें",
      steps: ["Tap Points, then Redeem.", "Check your bank details.", "Tap Withdrawal Request. The money comes within 24 Hours."],
      kadam: ["Points दबाएँ, फिर Redeem।", "बैंक की जानकारी जाँच लें।", "Withdrawal Request दबाएँ। पैसा 24 घंटे में आ जाता है।"] },
    { icon: "cart-shopping", video: "", en: "How to buy products", hi: "प्रोडक्ट कैसे खरीदें",
      steps: ["Search the product in the app.", "Add it to the cart.", "Complete the purchase."],
      kadam: ["ऐप में प्रोडक्ट खोजें।", "उसे कार्ट में डालें।", "खरीद पूरी करें।"] }
  ];

  const page = document.getElementById("appPage"), box = document.getElementById("apGuides"), lang = document.getElementById("apLang");
  const texts = Array.from(document.querySelectorAll("[data-hi]")).map(el => ({ el, en: el.innerHTML, hi: el.dataset.hi }));
  let hindi = false;

  function guides() {
    const open = Array.from(box.children).map(c => !!c.querySelector("iframe"));
    if (open.some(Boolean)) return Array.from(box.children).forEach((c, i) => text(c, GUIDES[i]));     // do not stop a playing video
    box.innerHTML = GUIDES.map(g => `<article>${g.video
      ? `<button type="button" class="ap-play" data-yt="${g.video}" aria-label="Play video: ${g.en}"><img src="https://i.ytimg.com/vi/${g.video}/hqdefault.jpg" alt="" loading="lazy"><span class="ph-play"><i class="fa-solid fa-play"></i></span></button>`
      : `<span class="ap-ic"><i class="fa-solid fa-${g.icon}" aria-hidden="true"></i></span>`}<h3></h3><ol></ol></article>`).join("");
    Array.from(box.children).forEach((c, i) => text(c, GUIDES[i]));
  }
  function text(card, g) {
    card.querySelector("h3").textContent = hindi ? g.hi : g.en;
    card.querySelector("ol").innerHTML = (hindi ? g.kadam : g.steps).map(s => `<li>${s}</li>`).join("");
  }
  box.addEventListener("click", e => {
    const b = e.target.closest("[data-yt]");
    if (b) { const f = document.createElement("div"); f.className = "ap-play"; f.append(window.PetroUI.player(b.dataset.yt, true)); b.replaceWith(f); }
  });

  /* ---------- Hindi / English, remembered for the next visit ---------- */
  function speak(on) {
    hindi = on;
    texts.forEach(t => { t.el.innerHTML = on ? t.hi : t.en; });
    page.lang = on ? "hi" : "en";
    lang.textContent = on ? "Read in English" : "हिन्दी में पढ़ें";
    lang.setAttribute("aria-pressed", on);
    guides();
    try { localStorage.setItem("petro_app_lang", on ? "hi" : "en"); } catch (_) { /* private window */ }
  }
  lang.addEventListener("click", () => speak(!hindi));
  let saved = "";
  try { saved = localStorage.getItem("petro_app_lang"); } catch (_) { /* private window */ }
  saved === "hi" ? speak(true) : guides();

  /* ---------- Steps: the phone screen changes with the step, by itself until someone taps ---------- */
  const steps = Array.from(document.querySelectorAll("#steps [data-shot]")), shot = document.getElementById("apShot");
  let now = 0, auto = !matchMedia("(prefers-reduced-motion: reduce)").matches, seen = false;
  function go(n) {
    now = n % steps.length;
    steps.forEach((s, i) => s.setAttribute("aria-pressed", i === now));
    shot.src = steps[now].dataset.shot;
    shot.classList.remove("is-new"); void shot.offsetWidth; shot.classList.add("is-new");
  }
  steps.forEach((s, i) => s.addEventListener("click", () => { auto = false; go(i); }));
  new IntersectionObserver(([x]) => { seen = x.isIntersecting; if (seen) steps.forEach(s => { new Image().src = s.dataset.shot; }); }, { threshold: .3 }).observe(document.getElementById("steps"));
  setInterval(() => { if (auto && seen && !document.hidden) go(now + 1); }, 3200);
})();

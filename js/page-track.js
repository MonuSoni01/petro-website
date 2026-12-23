/* PAGE TRACKING for Catalogue and Find a Dealer.
   Saves page views and clicks on [data-track-event] through /tracker-api.php (table: tracker_events).
   <script src="/js/page-track.js" data-page="Catalogue_Page"></script> */
(function () {
  "use strict";
  const page = document.currentScript.dataset.page;
  let sid = "";
  try {
    sid = sessionStorage.getItem("petro_sid") || "sid_" + Math.random().toString(36).slice(2, 12) + "_" + Date.now();
    sessionStorage.setItem("petro_sid", sid);
  } catch (_) { /* private window */ }
  const ua = navigator.userAgent;
  const device = /tablet|ipad|playbook|silk/i.test(ua) ? "Tablet" : /mobile|iphone|ipod|android/i.test(ua) ? "Mobile" : "Desktop";
  const browser = [["Edg", "Edge"], ["OPR", "Opera"], ["Chrome", "Chrome"], ["Firefox", "Firefox"], ["Safari", "Safari"]].find(b => ua.includes(b[0]))?.[1] || "Other";

  window.petroTrackEvent = function (event, label) {
    fetch("/tracker-api.php", {
      method: "POST", keepalive: true, headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        event_name: event, label_name: label || "Unknown_Label", page_url: location.href, page_path: location.pathname,
        page_title: document.title, device, browser, session_id: sid, referrer: document.referrer || "direct"
      })
    }).catch(() => { /* tracking must never disturb the visitor */ });
  };
  window.petroTrackEvent("page_view", page);
  document.addEventListener("click", e => {
    const el = e.target.closest("[data-track-event]");
    if (el) window.petroTrackEvent(el.dataset.trackEvent, el.dataset.trackLabel);
  });
})();

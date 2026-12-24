/* PETRO HOME PAGE: sliders and videos. The enquiry form is in /js/enquiry.js */
(function () {
  "use strict";

  /* ---------- Phone banner: takes the shape of the tallest picture, so no banner is cut ---------- */
  const slides = document.querySelectorAll("#mobileCarousel .carousel-item");
  if (slides.length && matchMedia("(max-width: 767.98px)").matches) {
    let tall = 0;
    slides.forEach(el => {
      const im = new Image();
      im.onload = () => {
        const r = im.naturalHeight / im.naturalWidth;
        if (r > tall) { tall = r; document.getElementById("mobileCarousel").style.setProperty("--banner", "1 / " + Math.min(r, 1.45).toFixed(4)); }
      };
      im.src = (el.style.backgroundImage.match(/url\(["']?([^"')]+)/) || [])[1] || "";
    });
  }

  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  const player = window.PetroUI.player;   // from /js/petro-ui.js

  /* ---------- Why choose: rotating cards (pauses under the mouse) ---------- */
  const whyWrap = $("#whySwiper .swiper-wrapper");
  Array.from(whyWrap.children).forEach(x => { const c = x.cloneNode(true); c.setAttribute("aria-hidden", "true"); whyWrap.appendChild(c); });
  const whyCount = whyWrap.children.length / 2;
  const why = new Swiper("#whySwiper", {
    loop: true, centeredSlides: true, slidesPerView: "auto", speed: 700, slideToClickedSlide: true,
    effect: "coverflow",
    coverflowEffect: { rotate: 24, stretch: 6, depth: 150, modifier: 1, slideShadows: false },
    autoplay: calm ? false : { delay: 3800, disableOnInteraction: false, pauseOnMouseEnter: true },
    pagination: {
      el: "#whySwiper .swiper-pagination", type: "custom",
      renderCustom: (sw) => Array.from({ length: whyCount }, (_, n) =>
        `<span class="swiper-pagination-bullet${n === sw.realIndex % whyCount ? " swiper-pagination-bullet-active" : ""}"></span>`).join(" ")
    }
  });

  /* ---------- Blogs ---------- */
  new Swiper("#blogSwiper", {
    loop: true, speed: 650, spaceBetween: 24, slidesPerView: 1.15,
    autoplay: calm ? false : { delay: 3200, disableOnInteraction: false, pauseOnMouseEnter: true },
    pagination: { el: "#blogSwiper .swiper-pagination", clickable: true },
    navigation: { nextEl: "#blogSwiper .swiper-button-next", prevEl: "#blogSwiper .swiper-button-prev" },
    breakpoints: { 576: { slidesPerView: 2 }, 768: { slidesPerView: 3 }, 1200: { slidesPerView: 4 } }
  });

  /* ---------- Exhibition photos: use each photo's own shape so nobody is cut ---------- */
  $$(".ph-gallery img").forEach(img => {
    const fit = () => { if (img.naturalWidth) img.parentNode.style.setProperty("--r", (img.naturalWidth / img.naturalHeight).toFixed(4)); };
    img.complete ? fit() : img.addEventListener("load", fit);
  });

  /* ---------- Brand videos: one large player, four thumbnails ---------- */
  const brand = $("#brandVideos"), main = $(".ph-brand__main", brand);
  let brandOn = false;
  const showBrand = () => {
    if (brandOn) { main.replaceChildren(player(main.dataset.yt)); return; }
    const img = new Image();
    img.alt = ""; img.src = "https://i.ytimg.com/vi/" + main.dataset.yt + "/hqdefault.jpg";
    main.replaceChildren(img);
  };
  $$("[data-video]", brand).forEach(b => b.addEventListener("click", () => {
    $$("[data-video]", brand).forEach(x => x.classList.toggle("is-on", x === b));
    main.dataset.yt = b.dataset.video;
    brandOn = true;
    showBrand();
  }));
  new IntersectionObserver(([x]) => { brandOn = x.isIntersecting && !calm; showBrand(); }, { threshold: 0.3 }).observe(main);
})();

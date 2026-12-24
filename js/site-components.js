/* ==========================================================================
   PETRO SITE COMPONENTS  -  one header and one footer for the whole website

   HOW TO USE ON A PAGE
     1. In <head>:   <script src="/js/site-components.js"></script>
     2. In <body>:   <petro-header></petro-header>
                     ... page content ...
                     <petro-footer></petro-footer>

   HOW TO CHANGE A MENU / PHONE NUMBER / ADDRESS
     Edit it below once. Every page picks it up.

   OPTIONS
     <petro-header active="blogs">   highlight a menu item. Usually not needed,
                                     it is worked out from the page address.
                                     home cpp about products catalogue blogs dealer
     <petro-header bordered>         line under the menu
     <petro-footer flush>            no gap above the footer

   Keep every link starting with "/" so it works from inside folders too.
   ========================================================================== */
(function () {
  "use strict";

  /* ---------- 0. ANIMATION on every page: css/motion.css + js/motion.js ----------
     Pages listed here stay without it. */
  const NO_MOTION = ["/nylon-sleeve-rawal-plug-pvc-gitti.html"];
  if (!NO_MOTION.includes(location.pathname)) {
    const css = document.createElement("link");
    css.rel = "stylesheet"; css.href = "/css/motion.css";
    const js = document.createElement("script");
    js.src = "/js/motion.js";
    document.head.append(css, js);
  }

  /* ---------- 1. MOBILE BOTTOM BAR ---------- */
  const BOTTOM_BAR = `
  <div class="mobile-bottom-bar">

    <a href="https://play.google.com/store/apps/details?id=com.radiant.petro" target="_blank" class="bottom-item"
      data-track="app_download_click" data-label="Mobile_Bar_Petro_App" data-track-event="app_download_click" data-track-label="Mobile_Bar_Petro_App">
      <i class="fas fa-mobile-alt"></i>
      <span>Petro App</span>
    </a>

    <a href="/find-a-distributor.html" class="bottom-item" data-track="nav_click" data-label="Mobile_Bar_Dealers" data-track-event="nav_click" data-track-label="Mobile_Bar_Dealers">
      <i class="fas fa-map-marker-alt"></i>
      <span>Dealers</span>
    </a>

    <a href="tel:+918000007336" class="bottom-item call-highlight" data-track="call_click" data-label="Mobile_Bar_Call_Now" data-track-event="call_click" data-track-label="Mobile_Bar_Call_Now">
      <i class="fas fa-phone"></i>
      <span>Call Now</span>
    </a>

    <a href="https://wa.me/918000007336?text=Hello%2C%20I%20want%20to%20know%20more%20about%20your%20business.%20Please%20share%20the%20details."
      target="_blank" class="bottom-item whatsapp-highlight" data-track="whatsapp_click" data-label="Mobile_Bar_WhatsApp" data-track-event="whatsapp_click" data-track-label="Mobile_Bar_WhatsApp">
      <i class="fab fa-whatsapp"></i>
      <span>WhatsApp</span>
    </a>

  </div>`;

  /* ---------- 2. TOP STRIP (phone, email, social) ---------- */
  const TOP_BAR = `
  <div class="top-bar">
    <div class="container-fluid">
      <div class="row justify-content-center align-items-center">
        <div class="col-lg-4 col-md-6 d-flex justify-content-around p-0">
          <div class="contact-details">
            <ul class="d-flex">
              <li>
                <a href="tel:+91-8000007336" data-track="call_click" data-label="Top_Bar_Call" data-track-event="call_click" data-track-label="Top_Bar_Call"><i class="fa-solid fa-phone"></i> +91-8000007336</a>
              </li>
              <li>
                <a href="mailto:contact@petroindustech.com"><i class="fa-solid fa-envelope"></i>
                  contact@petroindustech.com</a>
              </li>
            </ul>
          </div>
        </div>
        <div class="col-lg-4 col-md-12 d-none d-lg-flex justify-content-center">
          <div class="contact-details">
            <ul class="d-lg-flex">
              <li>
                <i class="fas fa-map-marker-alt"></i>
                <a href="https://g.co/kgs/FCqNarH" target="_blank">Find Us On Map</a>
              </li>
            </ul>
          </div>
        </div>
        <div class="col-lg-4 col-md-6 col-sm-6 d-md-flex justify-content-center d-none">
          <div class="news-box">
            <ul class="footer-social topnav-social-icon">
              <li>
                <a href="https://www.facebook.com/www.petroindustries.in/" target="_blank"><i
                    class="fa-brands fa-facebook"></i></a>
              </li>
              <li>
                <a href="https://www.instagram.com/petroindustries/" target="_blank"><i
                    class="fa-brands fa-instagram"></i></a>
              </li>
              <li>
                <a href="https://www.youtube.com/@petroindustechpvtltd" target="_blank"><i
                    class="fa-brands fa-youtube"></i></a>
              </li>
              <li>
                <a href="https://x.com/petroindustries" target="_blank"><i class="fa-brands fa-x-twitter"></i></a>
              </li>
              <li>
                <a href="https://in.pinterest.com/petroindustech/" target="_blank"><i
                    class="fa-brands fa-pinterest"></i></a>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  </div>`;

  /* ---------- 3. MAIN MENU ---------- */
  const NAVBAR = `
  <nav class="navbar navbar-expand-lg navbar-dark bg-light top-nav">
    <div class="container" style="max-width: 1280px">

      <!-- FIXED LOGO SECTION -->
      <div class="d-flex align-items-center">
        <a class="navbar-brand" href="https://www.petroindustech.com">
          <img src="/images/logo.webp" alt="logo" class="img-fluid img-responsive" />
        </a>
      </div>

      <!-- PHONE: map and menu buttons, same size -->
      <div class="nav-tools">
        <a class="nav-tool" target="_blank" rel="noopener" href="https://share.google/YKZaxUm0EUU6sx56k" aria-label="Find us on map"><i class="fa-solid fa-location-dot" aria-hidden="true"></i></a>
        <button class="nav-tool nav-burger" type="button" aria-label="Menu" aria-expanded="false" aria-controls="navbarResponsive"><span></span><span></span><span></span></button>
      </div>
      <div class="nav-shade" data-nav-close></div>

      <div class="collapse navbar-collapse" id="navbarResponsive">
        <div class="nav-head"><img src="/images/logo.webp" alt="Petro Industech"><button type="button" class="nav-tool" data-nav-close aria-label="Close menu"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button></div>
        <ul class="navbar-nav ml-auto">

          <li class="nav-item">
            <a class="nav-link" data-nav="home" href="https://www.petroindustech.com">Home</a>
          </li>

          <li class="nav-item">
            <a class="nav-link" data-nav="cpp" href="/petro-channel-partner-program.html">
              Unlock 10X Profits
            </a>
          </li>

          <!-- ABOUT -->
          <li class="nav-item dropdown custom-dropdown">
            <a class="nav-link" data-nav="about" href="/about.html">
              ABOUT <i class="fas fa-sort-down dropdown-icon"></i>
            </a>
            <div class="dropdown-menu dropdown-menu-right">
              <a class="dropdown-item d-lg-none" href="/about.html">
                About Us
              </a>
              <a class="dropdown-item" href="/from-small-shop-to-trusted-brand.html">
                Founder Journey
              </a> <a class="dropdown-item" href="/nitesh-khurana.html">
                Nitesh Khurana
              </a>
            </div>
          </li>

          <!-- PRODUCTS -->
          <li class="nav-item dropdown custom-dropdown">
            <a class="nav-link" data-nav="products" href="/our-products.html">
              PRODUCTS <i class="fas fa-sort-down dropdown-icon"></i>
            </a>
            <div class="dropdown-menu dropdown-menu-right">
              <a class="dropdown-item d-lg-none" href="/our-products.html">
                All Products
              </a>
              <a class="dropdown-item" href="/stainless-steel.html">
                Stainless Steel
              </a>
              <a class="dropdown-item" href="/bath-accessories.html">
                Bath Accessories
              </a>
              <a class="dropdown-item" href="/hardware-products.html">
                Hardware Products
              </a>
              <a class="dropdown-item" href="/nylon-sleeve-rawal-plug-pvc-gitti.html">
                Nylon Sleeves & PVC Gitti
              </a>
            </div>
          </li>

          <li class="nav-item">
            <a class="nav-link" data-nav="catalogue" href="/catalogue.html">Catalogue</a>
          </li>

          <!-- BLOGS -->
          <li class="nav-item dropdown custom-dropdown">
            <a class="nav-link" data-nav="blogs" href="/our-blogs.html">
              OUR BLOGS <i class="fas fa-sort-down dropdown-icon"></i>
            </a>
            <div class="dropdown-menu dropdown-menu-right">
              <a class="dropdown-item d-lg-none" href="/our-blogs.html">
                All Blogs
              </a>
              <a class="dropdown-item" href="/press-media.html">
                Press & Media
              </a>
              <a class="dropdown-item" href="/exhibition-journey-petro-industech-across-india.html">
                Our Exhibition
              </a>
            </div>
          </li>

          <li class="nav-item">
            <a class="nav-link" data-nav="dealer" href="/find-a-distributor.html">
              Find A Dealer
            </a>
          </li>

          <!-- FIXED BUTTON -->
          <li class="nav-item ml-lg-3">
            <a href="/contact.html" class="btn btn-primary text-white">
              Contact Us
            </a>
          </li>

        </ul>
        <div class="nav-foot">
          <a href="tel:+918000007336" data-track-event="call_click" data-track-label="Menu_Call"><i class="fa-solid fa-phone" aria-hidden="true"></i> Call</a>
          <a href="https://wa.me/918000007336" target="_blank" rel="noopener" data-track-event="whatsapp_click" data-track-label="Menu_WhatsApp"><i class="fa-brands fa-whatsapp" aria-hidden="true"></i> WhatsApp</a>
        </div>
      </div>
    </div>
  </nav>`;

  /* ---------- 4. FOOTER ---------- */
  const FOOTER = `
  <footer class="footer mt-5">
    <div class="container bottom_border mt-3">
      <div class="row">
        <div class="col-lg-4 col-md-6 col-sm-6">
          <div class="d-flex justify-content-center align-items-center">
            <img src="/images/petro-circle-logo.webp" alt="Petro Industech Pvt. Ltd." class="img-fluid" />
          </div>

          <ul class="mt-3 social-link-foot">
            <li>
              <i class="fa-solid fa-briefcase"></i><span style="font-weight: bold; color: yellow">
                Corporate Office:-
              </span>
              <br />
              <b> Petro Industech Private Limited</b> <br />
              A-47B, Naresh Park Extension, Nangloi, New Delhi - 110041
            </li>
            <li>
              <a href="https://g.co/kgs/KhszSVx">
                <i class="fa-solid fa-location-dot"></i><span style="font-weight: bold; color: yellow">
                  Manufacturing (Unit - I) :-
                </span>
                A-48D, Naresh Park Extension, Nangloi, New Delhi - 110041</a>
            </li>
            <li>
              <a href="https://g.co/kgs/Vv9FQjM"><i class="fa-solid fa-location-dot"></i><span
                  style="font-weight: bold; color: yellow">
                  Manufacturing (Unit - II):-
                </span>
                Plot No. 812/F-45, Samtal Zone, RIICO Industrial Area, BHIWADI
                (Distt:- Khairthal-Tijara), Rajasthan - 301019, India</a>
            </li>
          </ul>
        </div>
        <div class="col-lg-2 col-md-6 col-sm-6">
          <h5 class="headin5_amrc col_white_amrc pt2">Quick links</h5>
          <ul class="footer_ul_amrc">

            <li>
              <a href="/about.html"><i class="fas fa-long-arrow-alt-right"></i>About Us</a>
            </li>
            <li>
              <a href="/our-products.html"><i class="fas fa-long-arrow-alt-right"></i>Our Products</a>
            </li>
            <li>
              <a href="/frequently-asked-question.html"><i class="fas fa-long-arrow-alt-right"></i>FAQ</a>
            </li>
            <li>
              <a href="/press-media.html"><i class="fas fa-long-arrow-alt-right"></i>Press & Media</a>
            </li>
            <li>
              <a href="/catalogue.html"><i class="fas fa-long-arrow-alt-right"></i>Catalogue
              </a>
            </li>
            <li>
              <a href="/app-petro.html"><i class="fas fa-long-arrow-alt-right"></i>Petro APP
              </a>
            </li>

            <li>
              <a href="/our-blogs.html"><i class="fas fa-long-arrow-alt-right"></i>Our Blogs</a>
            </li>
            <li>
              <a href="/exhibition-journey-petro-industech-across-india.html"><i
                  class="fas fa-long-arrow-alt-right"></i>Our
                Exhibition</a>
            </li>
          </ul>
        </div>
        <div class="col-lg-3 col-md-6 col-sm-6">
          <h5 class="headin5_amrc col_white_amrc pt2">Help Desk</h5>
          <ul class="footer_ul_amrc">
            <li>
              <a href="/annual-report.html"><i class="fas fa-long-arrow-alt-right"></i>Annual Report
              </a>
            </li>
            <li>
              <a href="/privacypolicy.html"><i class="fas fa-long-arrow-alt-right"></i>Privacy Policy</a>
            </li>
            <li>
              <a href="/terms&Conditions.html"><i class="fas fa-long-arrow-alt-right"></i>Terms &
                Conditions</a>
            </li>
            <li>
              <a href="/refund-canellation.html"><i class="fas fa-long-arrow-alt-right"></i>Refund &
                Cancellation</a>
            </li>
            <li>
              <a href="/contact.html"><i class="fas fa-long-arrow-alt-right"></i>Contact Us</a>
            </li>
            <li>
              <a href="/careers.html"><i class="fas fa-long-arrow-alt-right"></i>Job Opening</a>
            </li>
            <li>
              <a href="/petro-custom-greetings.html"><i class="fas fa-long-arrow-alt-right"></i>Petro Custom
                Greetings</a>
            </li>

            <li>
              <a href="/market-area.html"><i class="fas fa-long-arrow-alt-right"></i>Market Area</a>
            </li>
          </ul>
        </div>
        <div class="col-lg-3 col-md-6 col-sm-6">
          <div class="news-box">
            <h5 class="headin5_amrc col_white_amrc pt2">
              Connect With Social Media
            </h5>

            <ul class="footer-social">
              <li>
                <a class="facebook hb-xs-margin" target="_blank"
                  href="https://www.facebook.com/www.petroindustries.in/"><span class="hb hb-xs spin hb-facebook"><i
                      class="fab fa-facebook-f"></i></span></a>
              </li>
              <li>
                <a class="instagram hb-xs-margin" target="_blank"
                  href="https://www.instagram.com/petroindustries/"><span class="hb hb-xs spin hb-instagram"><i
                      class="fab fa-instagram"></i></span></a>
              </li>
              <li>
                <a class="googleplus hb-xs-margin" target="_blank" href="https://x.com/petroindustries"><span class="hb hb-xs spin hb-x-twitter"><i class="fab fa-x-twitter"></i></span></a>
              </li>
              <li>
                <a class="googleplus hb-xs-margin" target="_blank" href="https://www.youtube.com/@petroindustechpvtltd"
                  target="_blank"><span class="hb hb-xs spin hb-google-plus"><i class="fab fa-youtube"></i></span></a>
              </li>
              <li>
                <a class="googleplus hb-xs-margin" target="_blank" href="https://in.pinterest.com/petroindustech/"
                  target="_blank"><span class="hb hb-xs spin hb-google-plus"><i class="fab fa-pinterest"></i></span></a>
              </li>
              <li>
                <a class="googleplus hb-xs-margin" target="_blank"
                  href="https://wa.me/918000007336?text=Hello%2C%20I%20want%20to%20know%20more%20about%20your%20business.%20Please%20share%20the%20details."><span
                    class="hb hb-xs spin hb-whatsapp"><i class="fab fa-whatsapp"></i></span></a>
              </li>
              <br />
              <li>
                <i class="fa-solid fa-phone"></i><a href="tel:+91-8000007336"> +91-8000007336</a>
              </li>
              <li>
                <i class="fa-solid fa-envelope"></i>
                <a href="mailto:contact@petroindustech.com">
                  contact@petroindustech.com</a>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
    <div class="container">
      <p class="copyright text-center">
        ${new Date().getFullYear()} © Petro Industech Pvt. Ltd. All Rights Reserved.
      </p>
    </div>
  </footer>`;

  /* ---------- Which menu item is active ---------- */
  const ACTIVE_BY_PAGE = {
    "/": "home",
    "/index.html": "home",
    "/petro-channel-partner-program.html": "cpp",
    "/about.html": "about",
    "/from-small-shop-to-trusted-brand.html": "about",
    "/nitesh-khurana.html": "about",
    "/our-products.html": "products",
    "/stainless-steel.html": "products",
    "/bath-accessories.html": "products",
    "/hardware-products.html": "products",
    "/nylon-sleeve-rawal-plug-pvc-gitti.html": "products",
    "/toilet-paper-holder.html": "products",
    "/bath-products/product.html": "products",
    "/catalogue.html": "catalogue",
    "/our-blogs.html": "blogs",
    "/press-media.html": "blogs",
    "/exhibition-journey-petro-industech-across-india.html": "blogs",
    "/find-a-distributor.html": "dealer"
  };

  function activeKey() {
    const path = window.location.pathname;
    if (ACTIVE_BY_PAGE[path]) return ACTIVE_BY_PAGE[path];
    if (path.startsWith("/blogs/")) return "blogs";
    if (path.startsWith("/distributor/")) return "dealer";
    return "";
  }

  /* ---------- Dropdown menus: hover on desktop, tap on mobile ---------- */
  function bindDropdowns(root) {
    const dropdowns = root.querySelectorAll(".custom-dropdown");
    const closeAll = () => dropdowns.forEach(d => d.classList.remove("show"));

    dropdowns.forEach(dropdown => {
      dropdown.addEventListener("mouseenter", () => {
        if (window.innerWidth >= 992) { closeAll(); dropdown.classList.add("show"); }
      });
      dropdown.addEventListener("mouseleave", () => {
        if (window.innerWidth >= 992) dropdown.classList.remove("show");
      });
      // Phone: a tap opens or closes the submenu. Its first line is the main page (About Us, All Products, All Blogs).
      const link = dropdown.querySelector(".nav-link");
      link.addEventListener("click", event => {
        if (window.innerWidth >= 992) return;
        event.preventDefault();
        const open = !dropdown.classList.contains("show");
        closeAll();
        dropdown.classList.toggle("show", open);
        dropdowns.forEach(d => d.querySelector(".nav-link").setAttribute("aria-expanded", d.classList.contains("show")));
      });
    });
  }

  /* ---------- Phone menu: slides in from the right ---------- */
  function bindDrawer(root) {
    const burger = root.querySelector(".nav-burger"), panel = root.querySelector("#navbarResponsive");
    const isOpen = () => document.documentElement.classList.contains("nav-open");
    function set(open) {
      document.documentElement.classList.toggle("nav-open", open);
      burger.setAttribute("aria-expanded", open);
      if (open) setTimeout(() => panel.querySelector("[data-nav-close]").focus({ preventScroll: true }), 60);
      else burger.focus({ preventScroll: true });
    }
    panel.querySelectorAll(".navbar-nav > li").forEach((li, i) => li.style.setProperty("--i", i));
    burger.addEventListener("click", () => set(!isOpen()));
    root.querySelectorAll("[data-nav-close]").forEach(b => b.addEventListener("click", () => set(false)));
    document.addEventListener("keydown", e => {
      if (!isOpen()) return;
      if (e.key === "Escape") set(false);
      if (e.key === "Tab") {                                  // keyboard stays inside the open menu
        const all = Array.from(panel.querySelectorAll("a, button")).filter(x => x.offsetParent && getComputedStyle(x).visibility !== "hidden");
        const edge = e.shiftKey ? all[0] : all[all.length - 1];
        if (document.activeElement === edge) { e.preventDefault(); (e.shiftKey ? all[all.length - 1] : all[0]).focus(); }
      }
    });
    let x0 = 0, y0 = 0;                                       // swipe right closes it
    panel.addEventListener("touchstart", e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    panel.addEventListener("touchend", e => { const t = e.changedTouches[0]; if (t.clientX - x0 > 70 && Math.abs(t.clientY - y0) < 60) set(false); });
    window.addEventListener("resize", () => { if (window.innerWidth >= 992) document.documentElement.classList.remove("nav-open"); });
    window.addEventListener("pageshow", e => { if (e.persisted) document.documentElement.classList.remove("nav-open"); });
  }

  class PetroHeader extends HTMLElement {
    connectedCallback() {
      if (this.dataset.ready) return;
      this.dataset.ready = "1";
      this.style.display = "contents";
      this.innerHTML = BOTTOM_BAR + TOP_BAR + NAVBAR;

      const key = this.getAttribute("active") || activeKey();
      const link = key && this.querySelector(`[data-nav="${key}"]`);
      if (link) { link.classList.add("active"); link.setAttribute("aria-current", "page"); }
      if (this.hasAttribute("bordered")) this.querySelector(".top-nav").style.borderBottom = "1px solid #000";

      bindDropdowns(this);
      bindDrawer(this);
    }
  }

  class PetroFooter extends HTMLElement {
    connectedCallback() {
      if (this.dataset.ready) return;
      this.dataset.ready = "1";
      this.style.display = "contents";
      this.innerHTML = FOOTER;
      if (this.hasAttribute("flush")) this.querySelector(".footer").classList.remove("mt-5");
    }
  }

  customElements.define("petro-header", PetroHeader);
  customElements.define("petro-footer", PetroFooter);
})();

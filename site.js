(() => {
  const siteBase = new URL("./", document.currentScript.src);
  const headerMarkup = `
    <div class="site-header-main">
    <a class="site-logo" href="./index.html" aria-label="Roosha Ranjbar — home">
    <img src="./assets/logo.svg" width="165" height="27" alt="Roosha Ranjbar" />
    </a>
    <nav class="site-nav type-body-md" aria-label="Main navigation">
    <a class="ui-link" href="./index.html#work-heading" data-nav="work">Work</a>
    <a class="ui-link" href="./about.html" data-nav="about">About</a>
    </nav>
    <button class="site-menu-toggle type-body-md" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="site-mobile-menu">
      <span class="site-menu-label">Menu</span>
      <svg class="site-menu-close" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="m5 5 14 14M19 5 5 19" /></svg>
    </button>
    </div>
    <div class="site-meta type-body-md">
    <span class="site-location">
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-map-pin" aria-hidden="true" focusable="false">
    <path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0" />
    <circle cx="12" cy="10" r="3" />
    </svg>
    <span>Toronto, ON</span>
    </span>
    <a class="ui-link" href="https://ca.linkedin.com/in/roosharanjbar" target="_blank" rel="noopener noreferrer">LinkedIn</a>
    <a class="ui-link" href="#contact">Contact</a>
    </div>
    <div class="site-mobile-menu" id="site-mobile-menu" aria-hidden="true" inert>
      <div class="site-mobile-menu-inner">
        <nav class="site-mobile-nav" aria-label="Mobile navigation">
          <a class="ui-link type-display-md" href="./index.html#work-heading" data-nav="work">Work</a>
          <a class="ui-link type-display-md" href="./about.html" data-nav="about">About</a>
        </nav>
        <div class="site-mobile-meta type-body-md">
          <a class="ui-link" href="https://ca.linkedin.com/in/roosharanjbar" target="_blank" rel="noopener noreferrer">LinkedIn</a>
          <a class="ui-link" href="#contact">Contact</a>
          <span class="site-location type-body-sm">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-map-pin" aria-hidden="true" focusable="false">
              <path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0" />
              <circle cx="12" cy="10" r="3" />
            </svg>
            <span>Toronto, ON</span>
          </span>
        </div>
      </div>
    </div>
  `;
  const footerMarkup = `
    <p class="contact-label type-body-md">Contact</p>
    <div class="contact-content">
    <h2 class="contact-title" id="contact-heading">Think of all the cool stuff we could accomplish together</h2>
    <div class="contact-details">
    <h3 class="type-body-lg">Get in touch</h3>
    <a class="ui-link type-body-lg contact-email" data-scramble="off" href="mailto:roosha.ranjbar@gmail.com">roosha.ranjbar@gmail.com</a>
    </div>
    </div>
    <div class="contact-bottom">
    <a class="site-logo" href="./index.html" aria-label="Roosha Ranjbar — home">
    <img src="./assets/logo.svg" width="165" height="27" alt="Roosha Ranjbar" />
    </a>
    <div class="contact-social type-body-lg">
    <a class="ui-link" id="linkedin" href="https://ca.linkedin.com/in/roosharanjbar" target="_blank" rel="noopener noreferrer">LinkedIn</a>
    <span data-current-year>@${new Date().getFullYear()}</span>
    </div>
    </div>
  `;

  document.querySelectorAll("[data-site-header]").forEach((header) => {
    header.innerHTML = headerMarkup;
  });
  document.querySelectorAll("[data-site-footer]").forEach((footer) => {
    footer.innerHTML = footerMarkup;
  });

  const mobileViewport = window.matchMedia("(max-width: 720px)");
  document.querySelectorAll("[data-site-header]").forEach(header => {
    const toggle = header.querySelector(".site-menu-toggle");
    const menu = header.querySelector(".site-mobile-menu");
    const menuLinks = [...menu.querySelectorAll(".site-mobile-nav a")];
    let revealTimers = [];
    function setMenuOpen(open) {
      revealTimers.forEach(clearTimeout);
      revealTimers = [];
      menuLinks.forEach(link => {
        link.classList.remove("is-menu-revealed");
        link.dispatchEvent(new Event("ui-link-reset"));
      });
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      menu.setAttribute("aria-hidden", String(!open));
      menu.inert = !open;
      header.classList.toggle("is-menu-open", open);
      document.body.classList.toggle("is-mobile-menu-open", open);
      document.querySelectorAll("main, [data-site-footer]").forEach(region => { region.inert = open; });
      if (open) {
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        menuLinks.forEach((link, index) => {
          const reveal = () => {
            link.classList.add("is-menu-revealed");
            link.dispatchEvent(new Event("ui-link-scramble"));
          };
          if (reduced) reveal();
          else revealTimers.push(setTimeout(reveal, 90 + index * 120));
        });
      }
    }
    toggle.addEventListener("click", () => setMenuOpen(toggle.getAttribute("aria-expanded") !== "true"));
    menu.addEventListener("click", event => {
      if (event.target.closest("a")) setMenuOpen(false);
    });
    document.addEventListener("click", event => {
      if (!header.contains(event.target)) setMenuOpen(false);
    });
    document.addEventListener("keydown", event => {
      if (event.key === "Tab" && toggle.getAttribute("aria-expanded") === "true") {
        const controls = [toggle, ...menu.querySelectorAll("a[href]")];
        const first = controls[0];
        const last = controls[controls.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
      if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
        setMenuOpen(false);
        toggle.focus();
      }
    });
    mobileViewport.addEventListener("change", () => setMenuOpen(false));
    window.addEventListener("popstate", () => setMenuOpen(false));
    window.addEventListener("hashchange", () => setMenuOpen(false));
  });

  document.querySelectorAll("[data-site-header], [data-site-footer]").forEach((region) => {
    region.querySelectorAll("a[href]").forEach((link) => {
      const href = link.getAttribute("href");
      if (href.startsWith("./")) link.href = new URL(href, siteBase).href;
    });
    region.querySelectorAll("img[src]").forEach((image) => {
      image.src = new URL(image.getAttribute("src"), siteBase).href;
    });
  });

  const page = document.body.dataset.page;
  document.querySelectorAll("[data-nav]").forEach((link) => {
    if (link.dataset.nav === page) link.setAttribute("aria-current", "page");
  });

  let serverTime;
  let syncedAt;
  let yearTimer;
  let syncing = false;

  function updateYear() {
    const now = new Date(serverTime === undefined
      ? Date.now()
      : serverTime + performance.now() - syncedAt);
    document.querySelectorAll("[data-current-year]").forEach((label) => {
      label.textContent = `@${now.getFullYear()}`;
    });
    // Also update an open tab at midnight, without requiring navigation.
    const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    clearTimeout(yearTimer);
    yearTimer = setTimeout(updateYear, midnight.getTime() - now.getTime() + 100);
  }

  async function syncServerDate() {
    updateYear();
    if (!/^https?:$/.test(siteBase.protocol) || syncing) return;
    syncing = true;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);
    try {
      const response = await fetch(new URL("index.html", siteBase), {
        method: "HEAD",
        cache: "no-store",
        signal: controller.signal
      });
      const date = response.headers.get("Date");
      const timestamp = date ? Date.parse(date) : NaN;
      if (response.ok && Number.isFinite(timestamp)) {
        serverTime = timestamp;
        syncedAt = performance.now();
        updateYear();
      }
    } catch {
      // Local previews, offline use, and missing server dates use the device clock.
    } finally {
      clearTimeout(timeout);
      syncing = false;
    }
  }

  syncServerDate();
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) syncServerDate();
  });
  window.addEventListener("focus", updateYear);
})();

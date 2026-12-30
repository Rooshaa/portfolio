(() => {
  const pages = window.SitePages;
  const main = document.querySelector("main");
  if (!pages || !main) return;

  const base = new URL("./", document.currentScript.src);
  const byPath = new Map(Object.values(pages).map((page) => [
    new URL(page.path, base).pathname, page
  ]));
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const overlay = document.createElement("canvas");
  overlay.className = "page-transition";
  overlay.setAttribute("aria-hidden", "true");
  overlay.hidden = true;
  document.body.append(overlay);
  // The transition is one WebGL quad: the graphics card draws every dot, so the
  // cost per frame stays the same on any screen size.
  const dots = createDots(overlay);
  const loadingLabel = document.createElement("div");
  loadingLabel.className = "page-loading type-body-sm";
  loadingLabel.setAttribute("role", "status");
  loadingLabel.setAttribute("aria-live", "polite");
  loadingLabel.setAttribute("aria-hidden", "true");
  document.body.append(loadingLabel);
  let errorTimer;
  let navigating = false;
  let pending = null;
  // Where the link was clicked; the transition spreads from there.
  let clickPoint = null;

  history.scrollRestoration = "manual";

  function currentRoute() {
    if (location.hash.startsWith("#/")) {
      const route = new URL(location.hash.slice(1), "https://route.local");
      const page = pages[decodeURIComponent(route.pathname.slice(1))];
      if (page) return { page, section: route.searchParams.get("section") || "" };
    }
    const page = byPath.get(location.pathname);
    return page ? { page, section: location.hash.slice(1) } : null;
  }

  function routeURL(page, section) {
    if (location.protocol === "file:") {
      const url = new URL(location.href);
      url.hash = "/" + page.id + (section ? "?section=" + encodeURIComponent(section) : "");
      return url;
    }
    const url = new URL(page.path, base);
    url.hash = section;
    return url;
  }

  // A slow, eased scroll to the work section. Browsers do not let their own
  // smooth scroll be timed. Any scroll, tap or key press hands control back.
  let stopGlide = null;
  function glideTo(target, duration = 1600) {
    const from = window.scrollY;
    const margin = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
    const ease = (t) => t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
    const interruptions = ["wheel", "touchstart", "pointerdown", "keydown"];
    let elapsed = 0;
    let previous;
    let frameId;
    stopGlide = () => {
      cancelAnimationFrame(frameId);
      interruptions.forEach((type) => window.removeEventListener(type, stopGlide));
      stopGlide = null;
    };
    interruptions.forEach((type) => window.addEventListener(type, stopGlide, { passive: true }));
    const step = (time) => {
      elapsed += Math.min(time - (previous ?? time), 34);
      previous = time;
      const progress = Math.min(elapsed / duration, 1);
      const end = Math.min(target.getBoundingClientRect().top + window.scrollY - margin,
        document.documentElement.scrollHeight - innerHeight);
      window.scrollTo({ top: from + (end - from) * ease(progress), behavior: "instant" });
      if (progress < 1) frameId = requestAnimationFrame(step);
      else stopGlide();
    };
    frameId = requestAnimationFrame(step);
  }

  function scrollToSection(section, scrollY = 0, animate = true) {
    const target = section && document.getElementById(section);
    const behavior = animate && !window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? "smooth" : "instant";
    stopGlide?.();
    if (target && section === "work-heading" && behavior === "smooth") glideTo(target);
    else if (target) target.scrollIntoView({ behavior, block: "start" });
    else window.scrollTo({ top: scrollY, behavior });
  }

  function render(page, section, scrollY, animate = true, shouldScroll = true) {
    if (document.body.dataset.page !== page.id) {
      window.cleanupUIKitTextReveal?.();
      window.cleanupWorkGrid?.();
      window.cleanupCaseStudy?.();
      main.innerHTML = page.html;
      document.body.dataset.page = page.id;
      document.title = page.title;
      window.initUIKitLinks?.(main);
      window.initPortraits?.(main);
      window.initWorkHero?.(main);
      window.initCaseStudy?.(main);
      window.initPillShaders?.(main);
      // Header and footer nodes are intentionally preserved.
      main.focus({ preventScroll: true });
    }
    document.querySelectorAll("[data-nav]").forEach((link) => {
      if (link.dataset.nav === page.id) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
    if (shouldScroll) scrollToSection(section, scrollY, animate);
  }

  function showLoading(message = "Loading") {
    const text = document.createElement("span");
    text.className = "page-loading-text";
    text.textContent = message;
    loadingLabel.replaceChildren(text);
    loadingLabel.classList.toggle("is-loading", message === "Loading");
    loadingLabel.setAttribute("aria-hidden", "false");
    loadingLabel.classList.add("is-visible");
  }

  function hideLoading() {
    loadingLabel.classList.remove("is-visible");
    loadingLabel.setAttribute("aria-hidden", "true");
  }

  async function preparePage(page) {
    if (!page.load) return page;
    const controller = new AbortController();
    let timer;
    try {
      const html = await Promise.race([
        Promise.resolve().then(() => page.load({ signal: controller.signal })),
        new Promise((_, reject) => {
          timer = setTimeout(() => {
            controller.abort();
            reject(new Error("Page loading timed out"));
          }, 15000);
        })
      ]);
      if (typeof html !== "string") throw new Error("Page loader must return HTML");
      return { ...page, html };
    } finally {
      clearTimeout(timer);
    }
  }

  async function waitForContent() {
    const images = [...main.querySelectorAll("img")].filter((image) => {
      if (!image.getAttribute("src") && !image.getAttribute("srcset")) return false;
      const rect = image.getBoundingClientRect();
      return image.loading !== "lazy" || (rect.top < innerHeight && rect.bottom > 0);
    });
    const imageReady = images.map((image) => new Promise((resolve) => {
      const finish = () => {
        clearTimeout(timer);
        image.removeEventListener("load", decode);
        image.removeEventListener("error", finish);
        resolve();
      };
      const decode = () => {
        if (image.decode && image.naturalWidth) image.decode().catch(() => {}).then(finish);
        else finish();
      };
      const timer = setTimeout(finish, 8000);
      if (image.complete) decode();
      else {
        image.addEventListener("load", decode, { once: true });
        image.addEventListener("error", finish, { once: true });
      }
    }));
    // Flush layout so any fonts used by newly inserted text start loading.
    main.getBoundingClientRect();
    let fontTimer;
    const fontsReady = Promise.race([
      document.fonts?.ready || Promise.resolve(),
      new Promise((resolve) => { fontTimer = setTimeout(resolve, 8000); })
    ]).finally(() => clearTimeout(fontTimer));
    await Promise.all([...imageReady, fontsReady]);
  }

  function createDots(canvas) {
    const gl = canvas.getContext("webgl", {
      alpha: true, antialias: false, depth: false, stencil: false, premultipliedAlpha: true
    });
    if (!gl) return null;
    const vertexSource = `
      attribute vec2 aPosition;
      void main() { gl_Position = vec4(aPosition, 0.0, 1.0); }
    `;
    const fragmentSource = `
      #ifdef GL_FRAGMENT_PRECISION_HIGH
      precision highp float;
      #else
      precision mediump float;
      #endif
      uniform vec2 uSize;
      uniform vec2 uOrigin;
      uniform float uReach;
      uniform float uCell;
      uniform float uProgress;
      uniform float uOpening;
      uniform vec3 uFrom;
      uniform vec3 uTo;
      void main() {
        vec2 point = vec2(gl_FragCoord.x, uSize.y - gl_FragCoord.y);
        vec2 cell = floor(point / uCell);
        vec2 center = (cell + 0.5) * uCell;
        float noise = fract(sin(dot(cell, vec2(12.9898, 78.233))) * 43758.5453);
        // Each dot waits for the wave to reach it, then takes a third of the time.
        float delay = distance(center, uOrigin) / uReach * 0.58 + noise * 0.09;
        float grown = smoothstep(0.0, 1.0, (uProgress - delay) / 0.33);
        grown = mix(grown, 1.0 - grown, uOpening);
        // 0.78 of a cell reaches past its corners, so full dots leave no gaps.
        float radius = grown * 0.78 * uCell;
        float alpha = (1.0 - smoothstep(radius - 1.0, radius + 0.5, distance(point, center))) * step(0.001, grown);
        gl_FragColor = vec4(mix(uFrom, uTo, point.x / uSize.x) * alpha, alpha);
      }
    `;
    let uniforms = null;
    let ratio = 1;
    function setup() {
      const program = gl.createProgram();
      [[gl.VERTEX_SHADER, vertexSource], [gl.FRAGMENT_SHADER, fragmentSource]].forEach(([type, source]) => {
        const shader = gl.createShader(type);
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        gl.attachShader(program, shader);
      });
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
      gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const position = gl.getAttribLocation(program, "aPosition");
      gl.enableVertexAttribArray(position);
      gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
      uniforms = Object.fromEntries(["uSize", "uOrigin", "uReach", "uCell", "uProgress", "uOpening", "uFrom", "uTo"]
        .map((name) => [name, gl.getUniformLocation(program, name)]));
    }
    const api = {
      get ready() { return Boolean(uniforms) && !gl.isContextLost(); },
      resize(width, height) {
        // At most 4 million pixels, so 4K and 5K screens stay smooth.
        ratio = Math.min(devicePixelRatio || 1, 2, Math.sqrt(4e6 / Math.max(1, width * height)));
        canvas.width = Math.max(1, Math.round(width * ratio));
        canvas.height = Math.max(1, Math.round(height * ratio));
      },
      draw({ progress, opening, origin, colors }) {
        if (!api.ready) return;
        const { width, height } = canvas;
        const x = origin.x * ratio;
        const y = origin.y * ratio;
        gl.viewport(0, 0, width, height);
        gl.uniform2f(uniforms.uSize, width, height);
        gl.uniform2f(uniforms.uOrigin, x, y);
        gl.uniform1f(uniforms.uReach, Math.hypot(Math.max(x, width - x), Math.max(y, height - y)));
        gl.uniform1f(uniforms.uCell, Math.max(20, Math.min(28, innerWidth / 48)) * ratio);
        gl.uniform1f(uniforms.uProgress, progress);
        gl.uniform1f(uniforms.uOpening, opening ? 1 : 0);
        gl.uniform3fv(uniforms.uFrom, colors[0]);
        gl.uniform3fv(uniforms.uTo, colors[1]);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
    };
    canvas.addEventListener("webglcontextlost", (event) => { event.preventDefault(); uniforms = null; });
    canvas.addEventListener("webglcontextrestored", setup);
    setup();
    // Windows finishes compiling a shader on its first draw, so do one now
    // instead of during the first transition.
    api.resize(1, 1);
    api.draw({ progress: 0, opening: false, origin: { x: 0, y: 0 }, colors: [[0, 0, 0], [0, 0, 0]] });
    return api;
  }

  async function dotTransition(commit, origin) {
    // The cover is a gradient of the brand 600 tints: brand 1 on the left to
    // brand 2 on the right. The tokens are color-mix() values, so each one is
    // painted to a pixel and read back as plain numbers.
    const resolveColor = (token, fallback) => {
      const probe = document.createElement("span");
      probe.style.color = `var(${token}, ${fallback})`;
      document.body.append(probe);
      const color = getComputedStyle(probe).color;
      probe.remove();
      const swatch = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
      swatch.fillStyle = fallback;
      swatch.fillStyle = color;
      swatch.fillRect(0, 0, 1, 1);
      return [...swatch.getImageData(0, 0, 1, 1).data].slice(0, 3);
    };
    const rgb = [resolveColor("--color-brand-600", "#E770FF"), resolveColor("--color-brand-2-600", "#FF9B70")];
    const colors = rgb.map((color) => color.map((channel) => channel / 255));
    const solid = `linear-gradient(90deg, ${rgb.map((color) => `rgb(${color.join(",")})`).join(", ")})`;
    const ease = (t) => 0.5 - Math.cos(Math.PI * t) / 2;
    const start = origin || { x: innerWidth / 2, y: innerHeight / 2 };
    let skipMotion = reducedMotion.matches || document.hidden;
    let stopSweep;
    let loadingTimer;
    let last = { progress: 0, opening: false };

    function draw(progress, opening) {
      last = { progress, opening };
      if (dots?.ready) dots.draw({ progress: ease(progress), opening, origin: start, colors });
      // Without WebGL the same cover simply fades.
      else {
        overlay.style.background = solid;
        overlay.style.opacity = opening ? 1 - ease(progress) : ease(progress);
      }
    }

    // While the page changes, plain CSS holds the cover.
    function cover() {
      draw(1, false);
      overlay.style.background = solid;
    }

    function sweep(opening, duration) {
      if (skipMotion) return Promise.resolve();
      return new Promise((resolve) => {
        let previous;
        let elapsed = 0;
        let frameId;
        stopSweep = () => {
          cancelAnimationFrame(frameId);
          stopSweep = null;
          resolve();
        };
        function frame(time) {
          // A late frame slows the wave a little instead of making it jump.
          elapsed += Math.min(time - (previous ?? time), 34);
          previous = time;
          const progress = Math.min(elapsed / duration, 1);
          draw(progress, opening);
          if (opening && dots?.ready) overlay.style.background = "";
          if (progress < 1) frameId = requestAnimationFrame(frame);
          else stopSweep();
        }
        frameId = requestAnimationFrame(frame);
      });
    }

    // Lets the browser lay out and paint the new page behind the cover first,
    // so that work does not interrupt the opening.
    const settle = () => new Promise((resolve) => {
      const timer = setTimeout(resolve, 120);
      requestAnimationFrame(() => requestAnimationFrame(() => { clearTimeout(timer); resolve(); }));
    });

    function skip() {
      skipMotion = true;
      stopSweep?.();
      // Keep the cover in place until loading finishes, even if motion stops.
      cover();
    }

    function onVisibility() {
      if (document.hidden) skip();
    }

    function onMotionPreference() {
      if (reducedMotion.matches) skip();
    }

    // Also runs when a phone's address bar slides in or out.
    function onResize() {
      dots?.resize(innerWidth, innerHeight);
      draw(last.progress, last.opening);
    }

    main.setAttribute("aria-busy", "true");
    dots?.resize(innerWidth, innerHeight);
    if (skipMotion) cover();
    else draw(0, false);
    overlay.hidden = false;
    loadingLabel.classList.add("on-transition");
    document.addEventListener("visibilitychange", onVisibility);
    reducedMotion.addEventListener("change", onMotionPreference);
    window.addEventListener("resize", onResize);
    try {
      await sweep(false, 620);
      cover();
      // Show feedback only if readiness takes another 250ms under the cover.
      loadingTimer = setTimeout(() => showLoading(), 250);
      await commit();
      clearTimeout(loadingTimer);
      const labelWasVisible = loadingLabel.classList.contains("is-visible");
      hideLoading();
      if (labelWasVisible && !skipMotion) await new Promise((resolve) => setTimeout(resolve, 180));
      window.initUIKitTextReveal?.(main);
      window.initWorkGrid?.(main);
      if (!skipMotion) {
        await settle();
        await sweep(true, 720);
      }
    } finally {
      clearTimeout(loadingTimer);
      stopSweep?.();
      hideLoading();
      overlay.hidden = true;
      overlay.style.background = "";
      overlay.style.opacity = "";
      loadingLabel.classList.remove("on-transition");
      main.removeAttribute("aria-busy");
      document.removeEventListener("visibilitychange", onVisibility);
      reducedMotion.removeEventListener("change", onMotionPreference);
      window.removeEventListener("resize", onResize);
    }
  }

  const isLocked = (page) => page.protected && !window.SiteGate?.isUnlocked();

  // Ask for the project password. Fails closed if the gate script is missing.
  async function unlock(page) {
    if (!isLocked(page)) return true;
    return window.SiteGate ? window.SiteGate.request(page) : false;
  }

  async function navigate(request) {
    if (navigating) {
      pending = request;
      return;
    }
    navigating = true;

    if (isLocked(request.page)) {
      const allowed = await unlock(request.page).catch(() => false);
      if (!allowed) {
        request.onCancel?.();
        navigating = false;
        if (pending) {
          const next = pending;
          pending = null;
          navigate(next);
        }
        return;
      }
    }

    clearTimeout(errorTimer);
    hideLoading();
    const changingPage = document.body.dataset.page !== request.page.id;
    // Start fetching during the incoming sweep, and handle rejection immediately.
    const prepared = changingPage
      ? preparePage(request.page).then((page) => ({ page }), (error) => ({ error }))
      : Promise.resolve({ page: request.page });
    const commit = async () => {
      const result = await prepared;
      if (result.error) throw result.error;
      if (request.push) {
        history.replaceState({ ...history.state, scrollY: window.scrollY }, "");
        history.pushState({ sitePage: request.page.id, scrollY: 0, from: document.body.dataset.page }, "", routeURL(request.page, request.section));
      }
      render(result.page, request.section, request.scrollY || 0, true, !changingPage);
      if (changingPage) {
        scrollToSection("", 0, false);
        await waitForContent();
      }
    };

    try {
      if (!changingPage) await commit();
      else {
        await dotTransition(commit, request.origin);
        scrollToSection(request.section, request.scrollY || 0);
      }
    } catch {
      showLoading("Couldn’t load this page. Please try again.");
      errorTimer = setTimeout(hideLoading, 4000);
    } finally {
      navigating = false;
      if (pending) {
        const next = pending;
        pending = null;
        navigate(next);
      }
    }
  }

  document.addEventListener("click", (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey ||
        event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest("a[href]");
    if (!link || link.hasAttribute("download") || (link.target && link.target !== "_self")) return;
    const url = new URL(link.href);
    if (url.protocol !== location.protocol || url.host !== location.host) return;
    const raw = link.getAttribute("href");
    const sectionOnly = raw.startsWith("#") && !raw.startsWith("#/");
    const page = sectionOnly ? pages[document.body.dataset.page] : byPath.get(url.pathname);
    if (!page) return;
    const section = url.hash.slice(1);
    if (sectionOnly && !document.getElementById(section)) return;
    event.preventDefault();
    // "Back to work": when the visitor came from that page, step back in
    // history so they land on the card they opened, not the top of the list.
    const box = link.getBoundingClientRect();
    // Keyboard activation has no pointer position, so use the link itself.
    const origin = event.detail
      ? { x: event.clientX, y: event.clientY }
      : { x: box.left + box.width / 2, y: box.top + box.height / 2 };
    if (link.hasAttribute("data-back-link") && history.state?.from === page.id) {
      clickPoint = origin;
      history.back();
      return;
    }
    navigate({
      page, section, origin, push: true
    });
  });

  // "Back to top" at the end of a project: scroll up, then move keyboard
  // focus to the top of the page so tabbing continues from there.
  document.addEventListener("click", (event) => {
    if (!event.target.closest("[data-back-to-top]")) return;
    window.scrollTo({ top: 0, behavior: reducedMotion.matches ? "instant" : "smooth" });
    main.focus({ preventScroll: true });
  });

  window.addEventListener("popstate", () => {
    const route = currentRoute();
    const origin = clickPoint;
    clickPoint = null;
    if (!route) return;
    // Back/forward onto a locked project: if the password is dismissed,
    // put the address bar back to the page that is still on screen.
    const shown = pages[document.body.dataset.page];
    navigate({
      ...route,
      origin,
      push: false,
      scrollY: history.state?.scrollY || 0,
      onCancel: () => shown && history.replaceState({ sitePage: shown.id, scrollY: window.scrollY }, "", routeURL(shown))
    });
  });

  const initial = currentRoute();
  if (initial && document.body.dataset.locked === "true") {
    // A protected project opened directly: ask first, then show it,
    // or fall back to the work page if the visitor cancels.
    unlock(initial.page).catch(() => false).then((allowed) => {
      delete document.body.dataset.locked;
      if (allowed) {
        main.innerHTML = initial.page.html;
        render(initial.page, initial.section, 0, false);
        window.initUIKitTextReveal?.(main);
        window.initWorkGrid?.(main);
        main.focus({ preventScroll: true });
      } else {
        history.replaceState({ sitePage: "work", scrollY: 0 }, "", routeURL(pages.work));
        navigate({ page: pages.work, section: "", push: false });
      }
    });
  } else if (initial) {
    render(initial.page, initial.section, 0);
  }
})();

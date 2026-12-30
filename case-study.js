// Case study interactive loop (project 03): nine phases around an ellipse.
// Autoplays through the phases, pauses when off screen or when the visitor
// picks a phase, and never autoplays for reduced-motion users.
(() => {
  const PHASES = [
    { num: "01", name: "Input & Triggers", text: "Requests come from both tracks: governing key pages and new initiatives." },
    { num: "02", name: "Discover", agent: "Brief Analyzer", text: "Turns a one-line request into a clear brief with goals and KPIs." },
    { num: "03", name: "Analyze", agent: "Competitor Monitoring and Insight Aggregator", text: "Benchmarks competitors and turns the data into one story." },
    { num: "04", name: "Decide", agent: "Opportunity Prioritization", planned: true, text: "Sets the level of change: enhance, refresh or a net new page." },
    { num: "05", name: "Design & Share", agent: "Inspiration and Pattern Recommendation", text: "Suggests proven and emerging patterns to explore." },
    { num: "06", name: "Validate & Deliver", text: "Review, testing, handoff and QA, with UX now part of QA." },
    { num: "07", name: "Implement", text: "The page is built and goes live." },
    { num: "08", name: "Measure", agent: "UX KPI Monitor", text: "Watches key metrics and flags a drop early." },
    { num: "09", name: "Learn & Doc", text: "What we learn feeds the next trigger." }
  ];
  // How far along the ring (0–100) each phase sits, for the progress arc.
  const ARC = [0, 13.44, 23.11, 31.17, 42.98, 57.02, 68.83, 76.89, 86.56];
  // Ellipse radii as a share of the stage; matches the SVG (rx 80 of 200, ry 46 of 110).
  const RX = 40;
  const RY = 46 / 1.1;

  const escape = (value) => String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const position = (index) => {
    const angle = (-90 + index * 360 / PHASES.length) * Math.PI / 180;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    return { cos, sin, x: 50 + RX * cos, y: 50 + RY * sin };
  };

  function mount(loop) {
    const nodes = loop.querySelector("[data-loop-nodes]");
    const note = loop.querySelector("[data-loop-note]");
    const inline = loop.querySelector("[data-loop-out]");
    const arc = loop.querySelector("[data-loop-arc]");
    const toggle = loop.querySelector("[data-loop-toggle]");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    let current = 0;
    let playing = !reducedMotion.matches;
    let onScreen = true;
    let flip = false;
    let timer;

    // Nodes and labels are built once; later renders only switch classes.
    nodes.innerHTML = PHASES.map((phase, index) => {
      const p = position(index);
      let labelX = p.x;
      let labelY = p.y;
      let side = "center";
      if (p.cos > 0.3) { labelX += 4; side = "left"; }
      else if (p.cos < -0.3) { labelX -= 4; side = "right"; }
      else labelY += p.sin < 0 ? -9 : 9;
      const kind = phase.planned ? " is-ai is-planned" : phase.agent ? " is-ai" : "";
      const label = `Phase ${phase.num}, ${escape(phase.name)}${phase.agent ? (phase.planned ? ", AI agent planned" : ", AI agent") : ", team-led"}`;
      return `<span class="cs-node-label is-${side}" style="left:${labelX.toFixed(2)}%;top:${labelY.toFixed(2)}%" aria-hidden="true">${escape(phase.name)}</span>`
        + `<button type="button" class="cs-node${kind}" data-index="${index}" style="left:${p.x.toFixed(2)}%;top:${p.y.toFixed(2)}%" aria-label="${label}">${phase.num}</button>`;
    }).join("");
    const buttons = [...nodes.querySelectorAll(".cs-node")];
    const labels = [...nodes.querySelectorAll(".cs-node-label")];

    function noteBody(phase, numbered) {
      const agent = phase.agent
        ? `<span class="cs-note-agent"><i aria-hidden="true"></i>${phase.planned ? "AI agent planned: " : "AI agent: "}${escape(phase.agent)}</span>`
        : "";
      return `<b class="cs-note-title">${numbered ? `${phase.num} · ` : ""}${escape(phase.name)}</b>`
        + `<span class="cs-note-text">${escape(phase.text)}</span>${agent}`;
    }

    function render(announce) {
      const phase = PHASES[current];
      buttons.forEach((button, index) => {
        const on = index === current;
        button.classList.toggle("is-on", on);
        if (on) button.setAttribute("aria-current", "step");
        else button.removeAttribute("aria-current");
      });
      labels.forEach((label, index) => label.classList.toggle("is-on", index === current));
      arc.setAttribute("stroke-dashoffset", (100 - ARC[current]).toFixed(2));

      // The note floats between the active node and the centre of the ring.
      const p = position(current);
      note.style.left = `${(p.x + (50 - p.x) * 0.56).toFixed(2)}%`;
      note.style.top = `${(p.y + (50 - p.y) * 0.56).toFixed(2)}%`;
      flip = !flip;
      const swap = flip ? "is-swap-a" : "is-swap-b";
      note.className = `cs-note ${swap}`;
      note.innerHTML = noteBody(phase, false);
      inline.className = `cs-note cs-note-inline ${swap}`;
      inline.innerHTML = noteBody(phase, true);

      // Announce only phases the visitor chose, never the autoplay.
      const live = announce ? "polite" : "off";
      note.setAttribute("aria-live", live);
      inline.setAttribute("aria-live", live);

      // SVG elements have no .hidden property, so toggle the attribute itself.
      toggle.querySelector("[data-loop-pause]").toggleAttribute("hidden", !playing);
      toggle.querySelector("[data-loop-play]").toggleAttribute("hidden", playing);
      toggle.querySelector("[data-loop-toggle-label]").textContent = playing ? "Pause" : "Play";
      toggle.setAttribute("aria-label", playing ? "Pause the workflow tour" : "Play the workflow tour");
    }

    function schedule() {
      clearTimeout(timer);
      if (!playing || !onScreen || document.hidden) return;
      // Agent phases carry more to read, so they stay a little longer.
      timer = setTimeout(() => {
        current = (current + 1) % PHASES.length;
        render(false);
        schedule();
      }, PHASES[current].agent ? 4200 : 2300);
    }

    function onNodeClick(event) {
      const button = event.target.closest("[data-index]");
      if (!button) return;
      current = Number(button.dataset.index);
      playing = false;
      render(true);
      schedule();
    }
    function onToggle() {
      playing = !playing;
      render(false);
      schedule();
    }
    function onMotionChange() {
      if (reducedMotion.matches) playing = false;
      render(false);
      schedule();
    }

    const visibility = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      schedule();
    });
    visibility.observe(loop);
    nodes.addEventListener("click", onNodeClick);
    toggle.addEventListener("click", onToggle);
    document.addEventListener("visibilitychange", schedule);
    reducedMotion.addEventListener("change", onMotionChange);
    render(false);
    schedule();

    return () => {
      clearTimeout(timer);
      visibility.disconnect();
      nodes.removeEventListener("click", onNodeClick);
      toggle.removeEventListener("click", onToggle);
      document.removeEventListener("visibilitychange", schedule);
      reducedMotion.removeEventListener("change", onMotionChange);
    };
  }

  // Product page zone explorer ([data-zones], project 01): a scrollable
  // full-length screenshot with zone buttons, a guided tour and a page map.
  // Only the screenshot's own box scrolls; the page never moves.
  function mountZones(section) {
    const view = section.querySelector("[data-zone-scroll]");
    const zones = [...section.querySelectorAll(".cs-zone")];
    const name = section.querySelector("[data-zone-name]");
    const progress = section.querySelector("[data-zone-progress]");
    const cue = section.querySelector("[data-zone-cue]");
    const map = section.querySelector("[data-zone-map]");
    const lens = section.querySelector("[data-zone-lens]");
    const lensImage = section.querySelector("[data-zone-lens-img]");
    const tour = section.querySelector("[data-zone-tour]");
    const tourLabel = section.querySelector("[data-tour-label]");
    const playIcon = section.querySelector("[data-tour-play]");
    const pauseIcon = section.querySelector("[data-tour-pause]");
    if (!view || !zones.length) return () => {};
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer = null;

    const go = (fraction) => view.scrollTo({
      top: Math.max(0, fraction * view.scrollHeight - 8),
      behavior: reducedMotion.matches ? "auto" : "smooth"
    });

    const sync = () => {
      const height = view.scrollHeight || 1;
      const fraction = view.scrollTop / height;
      const visible = Math.min(100, (view.clientHeight / height) * 100);
      let active = 0;
      zones.forEach((zone, index) => {
        if (fraction + 0.004 >= Number(zone.dataset.at)) active = index;
      });
      if (view.scrollTop + view.clientHeight >= view.scrollHeight - 4) active = zones.length - 1;
      zones.forEach((zone, index) => zone.setAttribute("aria-pressed", String(index === active)));
      name.textContent = zones[active].querySelector(".cs-zone-title").textContent;
      lens.style.top = `${fraction * 100}%`;
      lens.style.height = `${visible}%`;
      lensImage.style.height = `${10000 / visible}%`;
      lensImage.style.top = `${(-fraction * 10000) / visible}%`;
      progress.style.width = `${Math.min(100, (fraction * 100) / (100 - visible) * 100)}%`;
      if (view.scrollTop > 40) cue.classList.add("is-hidden");
    };

    const setTour = (playing) => {
      tourLabel.textContent = playing ? "Stop tour" : "Play tour";
      playIcon.toggleAttribute("hidden", playing);
      pauseIcon.toggleAttribute("hidden", !playing);
      tour.classList.toggle("is-playing", playing);
    };
    const stop = () => {
      clearInterval(timer);
      timer = null;
      setTour(false);
    };
    const onTour = () => {
      if (timer) return stop();
      let index = 0;
      setTour(true);
      go(0);
      timer = setInterval(() => {
        index += 1;
        if (index >= zones.length) return stop();
        go(Number(zones[index].dataset.at));
      }, 2200);
    };
    const onZone = (event) => {
      const zone = event.target.closest(".cs-zone");
      if (!zone) return;
      stop();
      go(Number(zone.dataset.at));
    };
    const onMap = (event) => {
      const rect = map.getBoundingClientRect();
      stop();
      go((event.clientY - rect.top) / rect.height - view.clientHeight / view.scrollHeight / 2);
    };
    const image = view.querySelector("img");

    view.addEventListener("scroll", sync, { passive: true });
    image?.addEventListener("load", sync);
    window.addEventListener("resize", sync);
    section.addEventListener("click", onZone);
    map.addEventListener("click", onMap);
    tour.addEventListener("click", onTour);
    sync();
    return () => {
      stop();
      view.removeEventListener("scroll", sync);
      image?.removeEventListener("load", sync);
      window.removeEventListener("resize", sync);
      section.removeEventListener("click", onZone);
      map.removeEventListener("click", onMap);
      tour.removeEventListener("click", onTour);
    };
  }

  // Before/after phone ([data-compare], project 02): a range input over two
  // stacked screenshots. It sways once on its own to show it can be dragged,
  // and stops as soon as the visitor touches it or prefers reduced motion.
  function mountCompare(section) {
    const range = section.querySelector("[data-compare-range]");
    const before = section.querySelector("[data-compare-before]");
    const line = section.querySelector("[data-compare-line]");
    const knob = section.querySelector("[data-compare-knob]");
    if (!range || !before) return () => {};
    let timer = null;
    const set = (value) => {
      before.style.clipPath = `inset(0 ${100 - value}% 0 0)`;
      line.style.left = `${value}%`;
      knob.style.left = `${value}%`;
    };
    const stopSway = () => {
      clearInterval(timer);
      timer = null;
    };
    const onInput = () => {
      stopSway();
      set(Number(range.value));
    };
    range.addEventListener("input", onInput);
    range.addEventListener("pointerdown", stopSway);
    set(Number(range.value));

    let observer = null;
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches && "IntersectionObserver" in window) {
      observer = new IntersectionObserver((entries) => {
        if (!entries.some((item) => item.isIntersecting)) return;
        observer.disconnect();
        let value = 50;
        let step = -1;
        let ticks = 0;
        timer = setInterval(() => {
          value += step;
          ticks += 1;
          if (value <= 22 || value >= 78) step = -step;
          range.value = value;
          set(value);
          if (ticks > 160 || (ticks > 100 && value === 50)) stopSway();
        }, 30);
      }, { threshold: 0.5 });
      observer.observe(section);
    }
    return () => {
      stopSway();
      observer?.disconnect();
      range.removeEventListener("input", onInput);
      range.removeEventListener("pointerdown", stopSway);
    };
  }

  // Embedded prototypes ([data-fit-frame]) never scroll inside. Between 500
  // and 859px wide the prototype stacks the phone above its steps, so the
  // frame takes the content's height; elsewhere the CSS height applies (the
  // phone scales to fit on desktop and fills the frame on phones).
  function fitFrame(frame) {
    const fit = () => {
      const doc = frame.contentDocument;
      if (!doc?.documentElement || doc.URL === "about:blank") return;
      const width = frame.clientWidth;
      frame.style.height = "";
      if (width >= 500 && width < 860) {
        frame.style.height = doc.documentElement.scrollHeight + "px";
      }
    };
    let timer;
    const onResize = () => {
      clearTimeout(timer);
      timer = setTimeout(fit, 120);
    };
    const onLoad = () => {
      fit();
      frame.contentDocument?.fonts?.ready.then(fit);
    };
    frame.addEventListener("load", onLoad);
    window.addEventListener("resize", onResize);
    if (frame.contentDocument?.readyState === "complete") onLoad();
    return () => {
      clearTimeout(timer);
      frame.removeEventListener("load", onLoad);
      window.removeEventListener("resize", onResize);
    };
  }

  let cleanups = [];
  window.cleanupCaseStudy = () => {
    cleanups.forEach((cleanup) => cleanup());
    cleanups = [];
  };
  window.initCaseStudy = (root = document) => {
    window.cleanupCaseStudy();
    cleanups = [
      ...[...root.querySelectorAll("[data-loop]")].map(mount),
      ...[...root.querySelectorAll("[data-fit-frame]")].map(fitFrame),
      ...[...root.querySelectorAll("[data-zones]")].map(mountZones),
      ...[...root.querySelectorAll("[data-compare]")].map(mountCompare)
    ];
  };
  window.initCaseStudy();
})();

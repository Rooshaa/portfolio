(() => {
  // Featured project grid: scroll reveal, image parallax and column parallax.
  // Content stays visible if GSAP is missing; motion is skipped for reduced-motion users.
  let media;
  let stopHoverVideos;
  let stopHoverScenes;
  let stopDriftScenes;
  let stopDeckScenes;
  let stopRingScenes;

  // Hover videos run only where hovering is real and motion is welcome.
  const hoverVideoQuery = window.matchMedia(
    "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");

  window.cleanupWorkGrid = () => {
    media?.revert();
    media = undefined;
    stopHoverVideos?.();
    stopHoverVideos = undefined;
    stopHoverScenes?.();
    stopHoverScenes = undefined;
    stopDriftScenes?.();
    stopDriftScenes = undefined;
    stopDeckScenes?.();
    stopDeckScenes = undefined;
    stopRingScenes?.();
    stopRingScenes = undefined;
  };

  // Cards built from a live scene: on hover each screen scrolls down, rests,
  // scrolls back and repeats. On leave it glides home from wherever it is.
  function setupHoverScenes(cards) {
    const removers = cards.filter((card) => card.querySelector("[data-project-scene]")).map((card) => {
      const link = card.querySelector(".project-card-link");
      const screens = [...card.querySelectorAll("[data-scroll-to]")]
        .map((element) => ({ element, animation: null }));
      let active = false;

      const loop = (screen) => {
        const top = "translateY(0)";
        const end = `translateY(-${screen.element.dataset.scrollTo}%)`;
        const easing = "cubic-bezier(0.6, 0, 0.2, 1)";
        screen.animation = screen.element.animate([
          { transform: top, offset: 0 },
          { transform: top, offset: 0.03, easing },
          { transform: end, offset: 0.43 },
          { transform: end, offset: 0.55, easing },
          { transform: top, offset: 0.93 },
          { transform: top, offset: 1 }
        ], { duration: 5500, iterations: Infinity });
      };
      const start = () => {
        if (active || !hoverVideoQuery.matches) return;
        active = true;
        // A screen still gliding home starts its loop when it arrives.
        screens.forEach((screen) => { if (!screen.animation) loop(screen); });
      };
      const stop = () => {
        if (!active || card.matches(":hover") || link.matches(":focus-visible")) return;
        active = false;
        screens.forEach((screen) => {
          const from = getComputedStyle(screen.element).transform;
          screen.animation?.cancel();
          const home = screen.element.animate([{ transform: from }, { transform: "none" }],
            { duration: 600, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
          screen.animation = home;
          home.onfinish = () => {
            screen.animation = null;
            if (active) loop(screen);
          };
        });
      };
      const onPointerEnter = (event) => { if (event.pointerType !== "touch") start(); };
      const onFocus = () => { if (link.matches(":focus-visible")) start(); };
      const onPreference = () => {
        if (hoverVideoQuery.matches) return;
        active = false;
        screens.forEach((screen) => { screen.animation?.cancel(); screen.animation = null; });
      };
      card.addEventListener("pointerenter", onPointerEnter);
      card.addEventListener("pointerleave", stop);
      link.addEventListener("focus", onFocus);
      link.addEventListener("blur", stop);
      hoverVideoQuery.addEventListener("change", onPreference);
      return () => {
        card.removeEventListener("pointerenter", onPointerEnter);
        card.removeEventListener("pointerleave", stop);
        link.removeEventListener("focus", onFocus);
        link.removeEventListener("blur", stop);
        hoverVideoQuery.removeEventListener("change", onPreference);
        screens.forEach((screen) => screen.animation?.cancel());
      };
    });
    stopHoverScenes = () => removers.forEach((remove) => remove());
  }

  // Each card's video starts loading as the card nears the viewport, so the
  // first hover is instant. On hover it plays from the start and fades in
  // once frames are showing; on leave it fades out, then pauses and rewinds.
  function setupHoverVideos(cards) {
    if (!hoverVideoQuery.matches || navigator.connection?.saveData) return;
    const items = cards
      .map((card) => ({
        card,
        link: card.querySelector(".project-card-link"),
        video: card.querySelector("[data-project-video]")
      }))
      .filter((item) => item.video?.dataset.src);
    if (!items.length) return;

    const load = (video) => {
      if (video.getAttribute("src")) return;
      video.preload = "auto";
      video.src = video.dataset.src;
    };
    const loader = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        load(entry.target.querySelector("[data-project-video]"));
        loader.unobserve(entry.target);
      });
    }, { rootMargin: "400px 0px" });

    const removers = items.map(({ card, link, video }) => {
      let active = false;
      let rewindTimer;
      const start = () => {
        if (!hoverVideoQuery.matches) return;
        active = true;
        clearTimeout(rewindTimer);
        load(video);
        // A missing or blocked video rejects here and the image simply stays.
        video.play().then(() => {
          if (active) card.classList.add("is-video-playing");
        }).catch(() => {});
      };
      const stop = () => {
        active = false;
        card.classList.remove("is-video-playing");
        clearTimeout(rewindTimer);
        // Wait for the fade-out before pausing, so the last frames stay smooth.
        rewindTimer = setTimeout(() => {
          if (active) return;
          video.pause();
          if (video.readyState) video.currentTime = 0;
        }, 500);
      };
      const onPointerEnter = (event) => { if (event.pointerType !== "touch") start(); };
      const onFocus = () => { if (link.matches(":focus-visible")) start(); };
      card.addEventListener("pointerenter", onPointerEnter);
      card.addEventListener("pointerleave", stop);
      link.addEventListener("focus", onFocus);
      link.addEventListener("blur", stop);
      loader.observe(card);
      return () => {
        clearTimeout(rewindTimer);
        card.removeEventListener("pointerenter", onPointerEnter);
        card.removeEventListener("pointerleave", stop);
        link.removeEventListener("focus", onFocus);
        link.removeEventListener("blur", stop);
        video.pause();
      };
    });

    stopHoverVideos = () => {
      loader.disconnect();
      removers.forEach((remove) => remove());
    };
  }

  // Photo-wall cards: columns drift endlessly while hovered. Speed eases in and
  // out, so on leave the wall coasts to a stop instead of jumping back.
  function setupDriftScenes(cards) {
    const removers = cards.filter((card) => card.querySelector("[data-story-track]")).map((card) => {
      const link = card.querySelector(".project-card-link");
      const set = "translateY(-33.3333%)"; // one of the three repeated photo sets
      const drifts = [...card.querySelectorAll("[data-story-track]")].map((track, index) => {
        const frames = [{ transform: "translateY(0)" }, { transform: set }];
        const drift = track.animate(index % 2 ? frames.reverse() : frames,
          { duration: [15000, 17000][index % 2], iterations: Infinity });
        drift.pause();
        return drift;
      });
      let speed = 0;
      let target = 0;
      let last = 0;
      let frameId = 0;

      const step = (time) => {
        const elapsed = Math.min(time - last, 64);
        last = time;
        speed += (target - speed) * (1 - Math.exp(-elapsed / 200));
        if (Math.abs(target - speed) < 0.005) speed = target;
        // Moving currentTime directly keeps every change of speed smooth.
        drifts.forEach((drift) => { drift.currentTime += elapsed * speed; });
        frameId = speed || target ? requestAnimationFrame(step) : 0;
      };
      const run = (next) => {
        target = next;
        if (frameId || !next) return;
        last = performance.now();
        frameId = requestAnimationFrame(step);
      };
      const start = () => { if (hoverVideoQuery.matches) run(1); };
      const stop = () => {
        if (!card.matches(":hover") && !link.matches(":focus-visible")) run(0);
      };
      const onPointerEnter = (event) => { if (event.pointerType !== "touch") start(); };
      const onFocus = () => { if (link.matches(":focus-visible")) start(); };
      const onPreference = () => {
        if (!hoverVideoQuery.matches) { target = 0; speed = 0; }
      };
      card.addEventListener("pointerenter", onPointerEnter);
      card.addEventListener("pointerleave", stop);
      link.addEventListener("focus", onFocus);
      link.addEventListener("blur", stop);
      hoverVideoQuery.addEventListener("change", onPreference);
      return () => {
        cancelAnimationFrame(frameId);
        card.removeEventListener("pointerenter", onPointerEnter);
        card.removeEventListener("pointerleave", stop);
        link.removeEventListener("focus", onFocus);
        link.removeEventListener("blur", stop);
        hoverVideoQuery.removeEventListener("change", onPreference);
        drifts.forEach((drift) => drift.cancel());
      };
    });
    stopDriftScenes = () => removers.forEach((remove) => remove());
  }

  // Offer-deck cards: while hovered, activate the front offer, spin the badge,
  // then deal the next card. On leave the current deal finishes and it rests.
  function setupDeckScenes(cards) {
    const removers = cards.filter((card) => card.querySelector("[data-offer-deck]")).map((card) => {
      const link = card.querySelector(".project-card-link");
      const scene = card.querySelector("[data-offer-deck]");
      const deck = [...scene.querySelectorAll("[data-offer]")]; // front card first
      let active = false;
      let dealing = false;
      let spins = 0;
      let timer;

      const activate = () => {
        dealing = true;
        deck[0].classList.add("is-active");
        scene.style.setProperty("--spin", ++spins);
        timer = setTimeout(deal, 550);
      };
      const deal = () => {
        const front = deck.shift();
        front.dataset.pos = "out";
        deck.forEach((offer, index) => { offer.dataset.pos = index; });
        deck.push(front);
        timer = setTimeout(() => {
          // Move the dealt card behind the deck unseen, then fade it in.
          front.classList.add("is-placing");
          front.classList.remove("is-active");
          front.dataset.pos = "in";
          front.getBoundingClientRect();
          front.classList.remove("is-placing");
          front.dataset.pos = deck.length - 1;
          dealing = false;
          if (active) timer = setTimeout(activate, 350);
        }, 500);
      };
      const start = () => {
        if (active || !hoverVideoQuery.matches) return;
        active = true;
        if (!dealing) timer = setTimeout(activate, 200);
      };
      const stop = () => {
        if (card.matches(":hover") || link.matches(":focus-visible")) return;
        active = false;
        if (!dealing) clearTimeout(timer);
      };
      const onPointerEnter = (event) => { if (event.pointerType !== "touch") start(); };
      const onFocus = () => { if (link.matches(":focus-visible")) start(); };
      const onPreference = () => { if (!hoverVideoQuery.matches) active = false; };
      card.addEventListener("pointerenter", onPointerEnter);
      card.addEventListener("pointerleave", stop);
      link.addEventListener("focus", onFocus);
      link.addEventListener("blur", stop);
      hoverVideoQuery.addEventListener("change", onPreference);
      return () => {
        clearTimeout(timer);
        card.removeEventListener("pointerenter", onPointerEnter);
        card.removeEventListener("pointerleave", stop);
        link.removeEventListener("focus", onFocus);
        link.removeEventListener("blur", stop);
        hoverVideoQuery.removeEventListener("change", onPreference);
      };
    });
    stopDeckScenes = () => removers.forEach((remove) => remove());
  }

  // Step-ring cards: while hovered the ring turns one step at a time and the
  // step in front lights up. On leave it settles on the current step.
  function setupRingScenes(cards) {
    const removers = cards.filter((card) => card.querySelector("[data-loop-ring]")).map((card) => {
      const link = card.querySelector(".project-card-link");
      const scene = card.querySelector("[data-loop-ring]");
      const steps = [...scene.querySelectorAll("[data-loop-card]")];
      const mark = (current) => {
        steps[turn % steps.length].classList.toggle("is-current", current);
        // Only the front three cards show text; the rest are seen edge-on.
        [-1, 0, 1].forEach((offset) => {
          steps[(turn + offset + steps.length) % steps.length].classList.toggle("is-near", current);
        });
      };
      let turn = steps.findIndex((step) => step.classList.contains("is-current"));
      let timer;

      const next = () => {
        mark(false);
        turn += 1; // keeps counting up, so the ring never spins back
        mark(true);
        scene.style.setProperty("--turn", turn);
        timer = setTimeout(next, 1000);
      };
      const start = () => {
        if (timer || !hoverVideoQuery.matches) return;
        timer = setTimeout(next, 120);
      };
      const halt = () => { clearTimeout(timer); timer = undefined; };
      const stop = () => {
        if (!card.matches(":hover") && !link.matches(":focus-visible")) halt();
      };
      const onPointerEnter = (event) => { if (event.pointerType !== "touch") start(); };
      const onFocus = () => { if (link.matches(":focus-visible")) start(); };
      const onPreference = () => { if (!hoverVideoQuery.matches) halt(); };
      card.addEventListener("pointerenter", onPointerEnter);
      card.addEventListener("pointerleave", stop);
      link.addEventListener("focus", onFocus);
      link.addEventListener("blur", stop);
      hoverVideoQuery.addEventListener("change", onPreference);
      return () => {
        halt();
        card.removeEventListener("pointerenter", onPointerEnter);
        card.removeEventListener("pointerleave", stop);
        link.removeEventListener("focus", onFocus);
        link.removeEventListener("blur", stop);
        hoverVideoQuery.removeEventListener("change", onPreference);
      };
    });
    stopRingScenes = () => removers.forEach((remove) => remove());
  }

  window.initWorkGrid = (root = document) => {
    window.cleanupWorkGrid();
    const grid = root.querySelector("[data-work-grid]");
    if (!grid) return;
    const cards = [...grid.querySelectorAll("[data-project-card]")];
    setupHoverVideos(cards);
    setupHoverScenes(cards);
    setupDriftScenes(cards);
    setupDeckScenes(cards);
    setupRingScenes(cards);

    if (!window.gsap || !window.ScrollTrigger) return;
    gsap.registerPlugin(ScrollTrigger);
    media = gsap.matchMedia();

    media.add({
      motion: "(prefers-reduced-motion: no-preference)",
      twoColumns: "(min-width: 641px)"
    }, (context) => {
      const { motion, twoColumns } = context.conditions;
      if (!motion) return;

      cards.forEach((card, index) => {
        const preview = card.querySelector("[data-project-preview]");
        const image = card.querySelector("[data-project-media]");
        const lines = card.querySelectorAll("[data-project-line]");
        const radius = getComputedStyle(preview).borderTopLeftRadius;
        // The right-hand column follows its neighbour by a beat.
        const delay = twoColumns && index % 2 ? 0.12 : 0;

        gsap.timeline({
          delay,
          scrollTrigger: { trigger: card, start: "top 88%", once: true },
          onComplete: () => gsap.set(preview, { clearProps: "clipPath" })
        })
          .fromTo(preview,
            { clipPath: `inset(100% 0% 0% 0% round ${radius})` },
            { clipPath: `inset(0% 0% 0% 0% round ${radius})`, duration: 1.3, ease: "expo.out" })
          .fromTo(image,
            { scale: 1.22 },
            { scale: 1, duration: 1.6, ease: "expo.out" }, 0)
          .fromTo(lines,
            { y: 28, opacity: 0 },
            { y: 0, opacity: 1, duration: 1.1, ease: "power3.out", stagger: 0.09 }, 0.28);

        // Gentle parallax inside the frame while the card crosses the viewport.
        gsap.fromTo(image,
          { yPercent: -3.6 },
          {
            yPercent: 3.6,
            ease: "none",
            scrollTrigger: { trigger: preview, start: "top bottom", end: "bottom top", scrub: 0.6 }
          });
      });

      // Column parallax: the right column travels faster than the left,
      // starting below its neighbour and finishing above it.
      if (twoColumns) {
        const rightColumn = cards.filter((card, index) => index % 2);
        const drift = () => Math.min(112, window.innerWidth * 0.064);
        gsap.fromTo(rightColumn,
          { y: () => drift() },
          {
            y: () => -drift(),
            ease: "none",
            scrollTrigger: {
              trigger: grid,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.8,
              invalidateOnRefresh: true
            }
          });
      }
    });

    ScrollTrigger.refresh();
  };

  window.initWorkGrid();
})();

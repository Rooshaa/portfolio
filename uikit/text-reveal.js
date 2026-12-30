(() => {
  let activeMedia;
  window.cleanupUIKitTextReveal = () => {
    activeMedia?.revert();
    activeMedia = undefined;
  };
  window.initUIKitTextReveal = (root = document) => {
  window.cleanupUIKitTextReveal();
  if (!window.gsap || !window.ScrollTrigger || !window.SplitText) {
    root.querySelectorAll("[data-fade-reveal]").forEach(element => {
      element.dataset.fadeRevealReady = "true";
    });
    // Failed CDN dependencies must not leave the content hidden.
    root.querySelectorAll("[data-text-reveal]").forEach(element => {
      element.dataset.textRevealReady = "true";
    });
    return;
  }

  gsap.registerPlugin(ScrollTrigger, SplitText);

  const paragraphs = [...root.querySelectorAll("[data-text-reveal]")].filter((element) =>
    element.dataset.textReveal !== "off" &&
    !element.closest("button, a, [aria-live], [data-dropdown]") &&
    element.childElementCount === 0 &&
    element.textContent.trim().length > 0
  );
  root.querySelectorAll("[data-text-reveal]").forEach(element => {
    if (!paragraphs.includes(element)) element.dataset.textRevealReady = "true";
  });

  const media = gsap.matchMedia();
  activeMedia = media;
  media.add("(prefers-reduced-motion: no-preference)", () => {
    const fadeGroups = [...root.querySelectorAll("[data-fade-reveal]")];
    const italicCleanups = new Map();
    const startItalicLoop = (paragraph, animate = true) => {
      if (!paragraph.dataset.wordItalic) return;
      italicCleanups.get(paragraph)?.();
      let word = paragraph.querySelector(".word-italic");
      if (!word) {
        const walker = document.createTreeWalker(paragraph, NodeFilter.SHOW_TEXT);
        while (walker.nextNode()) {
          const node = walker.currentNode;
          if (node.parentElement.closest(".word-flip")) continue;
          const match = [...node.textContent.matchAll(/\b[A-Za-z]+\b/g)]
            .find(item => item[0] === paragraph.dataset.wordItalic);
          if (!match) continue;
          word = document.createElement("span");
          word.className = "word-italic";
          const regular = document.createElement("span");
          regular.className = "word-italic-regular";
          regular.textContent = match[0];
          const italic = regular.cloneNode(true);
          italic.className = "word-italic-styled";
          italic.setAttribute("aria-hidden", "true");
          word.append(regular, italic);
          node.replaceWith(document.createTextNode(node.textContent.slice(0, match.index)), word,
            document.createTextNode(node.textContent.slice(match.index + match[0].length)));
          break;
        }
      }
      if (!word || !animate) return;
      let timer;
      const schedule = () => {
        timer = setTimeout(() => {
          const bounds = paragraph.getBoundingClientRect();
          if (!document.hidden && bounds.bottom > 0 && bounds.top < window.innerHeight) {
            word.classList.toggle("is-italic");
          }
          schedule();
        }, 2400 + Math.random() * 2400);
      };
      italicCleanups.set(paragraph, () => clearTimeout(timer));
      schedule();
    };
    const wordFlipCleanups = new Map();
    const startWordFlips = (paragraph, animate = true) => {
      if (!paragraph.dataset.wordFlip) return;
      wordFlipCleanups.get(paragraph)?.();
      const existing = [...paragraph.querySelectorAll(".word-flip")];
      const words = new Set(paragraph.dataset.wordFlip.split(","));
      const walker = document.createTreeWalker(paragraph, NodeFilter.SHOW_TEXT);
      const nodes = [];
      while (walker.nextNode()) {
        if (!walker.currentNode.parentElement.closest(".word-flip")) nodes.push(walker.currentNode);
      }
      const flips = [...existing];
      nodes.forEach(node => {
        const fragment = document.createDocumentFragment();
        let offset = 0;
        for (const match of node.textContent.matchAll(/\b[A-Za-z]+\b/g)) {
          if (!words.has(match[0])) continue;
          fragment.append(document.createTextNode(node.textContent.slice(offset, match.index)));
          const word = document.createElement("span");
          word.className = "word-flip";
          const original = document.createElement("span");
          original.className = "word-flip-original";
          original.textContent = match[0];
          const duplicate = original.cloneNode(true);
          duplicate.className = "word-flip-duplicate";
          duplicate.setAttribute("aria-hidden", "true");
          word.append(original, duplicate);
          fragment.append(word);
          flips.push(word);
          offset = match.index + match[0].length;
        }
        if (offset) {
          fragment.append(document.createTextNode(node.textContent.slice(offset)));
          node.replaceWith(fragment);
        }
      });
      if (!flips.length) return;
      const setBrandState = (label, isBrand) => {
        label.style.color = isBrand ? "var(--color-brand)" : "var(--color-ink)";
        label.classList.toggle("is-brand-state", isBrand);
      };
      if (!existing.length) {
        const initialBrandWord = flips[Math.floor(Math.random() * flips.length)];
        initialBrandWord.dataset.flipBrand = "true";
        [...initialBrandWord.children].forEach(label => {
          setBrandState(label, true);
        });
      }
      if (!animate) return;
      const timers = new Map();
      const animations = new Map();
      let stopped = false;
      const schedule = word => {
        if (stopped) return;
        timers.set(word, setTimeout(function wordFlipTick() {
          timers.delete(word);
          flipWord(word);
        }, 1600 + Math.random() * 2800));
      };
      const flipWord = word => {
        const bounds = paragraph.getBoundingClientRect();
        if (document.hidden || bounds.bottom <= 0 || bounds.top >= window.innerHeight) {
          schedule(word);
          return;
        }
        const nextIsBrand = word.dataset.flipBrand !== "true";
        // Keep a settled Brand word visible, but allow two or all three
        // words to be Brand and to animate independently at the same time.
        const settledBrandWords = flips.filter(item => item.dataset.flipBrand === "true" && !animations.has(item));
        if (!nextIsBrand && settledBrandWords.length <= 1) { schedule(word); return; }
        if (!nextIsBrand) word.dataset.flipBrand = "false";
        setBrandState(word.lastElementChild, nextIsBrand);
        const labels = [...word.children];
        const animation = gsap.fromTo(labels, {
          yPercent: index => (index % 2) * 70,
          y: 0,
          opacity: index => index % 2 === 0 ? 1 : 0
        }, {
          yPercent: index => ((index % 2) - 1) * 100,
          opacity: index => index % 2 === 0 ? 0 : 1,
          duration: 0.38 + Math.random() * 0.27,
          ease: "power3.inOut",
          onComplete() {
            setBrandState(word.firstElementChild, nextIsBrand);
            word.dataset.flipBrand = String(nextIsBrand);
            gsap.set(labels, {
              yPercent: index => (index % 2) * 100,
              opacity: index => index % 2 === 0 ? 1 : 0
            });
            animations.delete(word);
            schedule(word);
          }
        });
        animations.set(word, animation);
      };
      wordFlipCleanups.set(paragraph, () => {
        stopped = true;
        timers.forEach(timer => clearTimeout(timer));
        animations.forEach(animation => animation.kill());
      });
      flips.forEach(word => schedule(word));
    };
    const splits = paragraphs.map((paragraph) => {
      let hasRevealed = false;
      paragraph.classList.add("text-reveal");

      return SplitText.create(paragraph, {
        type: "lines",
        linesClass: "text-reveal-line",
        mask: "lines",
        autoSplit: true,
        aria: "auto",
        onSplit(self) {
          startItalicLoop(paragraph, false);
          startWordFlips(paragraph, false);
          if (hasRevealed) {
            startItalicLoop(paragraph);
            startWordFlips(paragraph);
            return gsap.set(self.lines, { yPercent: 0, skewY: 0 });
          }

          const animation = gsap.from(self.lines, {
            immediateRender: true,
            lazy: false,
            duration: 1.4,
            yPercent: 100,
            skewY: 7,
            ease: "power4.out",
            stagger: { amount: 0.25 },
            scrollTrigger: {
              trigger: paragraph,
              start: "top 85%",
              once: true
            },
            onComplete() {
              hasRevealed = true;
              paragraph.classList.add("is-revealed");
              startWordFlips(paragraph);
              startItalicLoop(paragraph);
            }
          });
          // Line masks and starting transforms exist before the text becomes visible.
          paragraph.dataset.textRevealReady = "true";
          return animation;
        }
      });
    });

    fadeGroups.forEach(group => {
      const fade = gsap.fromTo(group.children, { opacity: 0 }, {
        opacity: 1,
        duration: 0.7,
        stagger: 0.16,
        ease: "sine.inOut",
        paused: true,
        immediateRender: true,
        lazy: false
      });
      group.dataset.fadeRevealReady = "true";
      ScrollTrigger.create({
        trigger: group,
        start: "top 100%",
        once: true,
        onEnter() {
          fade.delay(0.1).play();
        }
      });
    });

    return () => {
      italicCleanups.forEach(cleanup => cleanup());
      wordFlipCleanups.forEach(cleanup => cleanup());
      fadeGroups.forEach(group => delete group.dataset.fadeRevealReady);
      splits.forEach((split) => split.revert());
      paragraphs.forEach((paragraph) => {
        paragraph.classList.remove("text-reveal", "is-revealed");
        delete paragraph.dataset.textRevealReady;
      });
    };
  });
  ScrollTrigger.refresh();
  };
  window.initUIKitTextReveal();
})();

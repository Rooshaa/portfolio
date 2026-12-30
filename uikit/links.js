const scrambleCharacters = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

function initializeLinks(root = document) {
root.querySelectorAll(".ui-link:not([data-scramble='off']):not([data-scramble-ready])").forEach((link) => {
  link.dataset.scrambleReady = "true";
  const originalText = link.textContent;
  const letters = Array.from(originalText);
  const label = document.createElement("span");
  label.className = "ui-link-label";
  label.textContent = originalText;
  label.setAttribute("aria-hidden", "true");
  if (!link.hasAttribute("aria-label")) {
    link.setAttribute("aria-label", originalText);
  }
  link.replaceChildren(label);

  let animationFrame = null;
  let startedAt = null;
  let lastUpdatedAt = null;

  function restoreLabel() {
    cancelAnimationFrame(animationFrame);
    animationFrame = null;
    startedAt = null;
    lastUpdatedAt = null;
    label.textContent = originalText;
    label.style.width = "";
  }

  function scramble(timestamp) {
    if (reducedMotion.matches) {
      restoreLabel();
      return;
    }

    startedAt ??= timestamp;
    const progress = Math.min((timestamp - startedAt) / 240, 1);
    if (progress === 1) {
      restoreLabel();
      return;
    }

    if (lastUpdatedAt === null || timestamp - lastUpdatedAt >= 30) {
      const revealedLetters = Math.floor(progress * letters.length);
      label.textContent = letters.map((letter, index) => {
        if (index < revealedLetters || /\s/.test(letter)) {
          return letter;
        }
        return scrambleCharacters[Math.floor(Math.random() * scrambleCharacters.length)];
      }).join("");
      lastUpdatedAt = timestamp;
    }

    animationFrame = requestAnimationFrame(scramble);
  }

  function startScramble() {
    if (reducedMotion.matches || animationFrame !== null) {
      return;
    }
    label.style.width = `${label.getBoundingClientRect().width}px`;
    animationFrame = requestAnimationFrame(scramble);
  }

  link.addEventListener("pointerenter", startScramble);
  link.addEventListener("ui-link-scramble", startScramble);
  link.addEventListener("ui-link-reset", restoreLabel);

  link.addEventListener("pointerleave", restoreLabel);
});
}

window.initUIKitLinks = initializeLinks;
initializeLinks();

// Every <img> fades in once it has loaded, including images added later by
// page navigation or the password modal. Images stay hidden only while this
// script is running (html.img-fade); without it they simply appear.
(() => {
  const root = document.documentElement;
  root.classList.add("img-fade");

  const reveal = (image) => {
    if (image.dataset.imgLoaded) return;
    // Wait a frame, so an image that is already cached still fades in.
    requestAnimationFrame(() => { image.dataset.imgLoaded = "true"; });
  };

  const watch = (image) => {
    if (image.dataset.imgLoaded) return;
    if (image.complete) {
      reveal(image);
      return;
    }
    // A broken image is revealed too, so its alt text is not hidden.
    image.addEventListener("load", () => reveal(image), { once: true });
    image.addEventListener("error", () => reveal(image), { once: true });
  };

  const scan = (node) => {
    if (node.nodeType !== Node.ELEMENT_NODE) return;
    if (node.tagName === "IMG") watch(node);
    else node.querySelectorAll("img").forEach(watch);
  };

  scan(root);
  new MutationObserver((records) => {
    records.forEach((record) => record.addedNodes.forEach(scan));
  }).observe(root, { childList: true, subtree: true });
})();

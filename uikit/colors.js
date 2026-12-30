function updateCoreColorLabels() {
  const styles = getComputedStyle(document.documentElement);
  document.querySelectorAll("[data-core-color]").forEach((label) => {
    const value = styles.getPropertyValue(`--color-${label.dataset.coreColor}`).trim();
    label.textContent = value.startsWith("#") ? value.toUpperCase() : value;
  });
}

updateCoreColorLabels();
const coreColorObserver = new MutationObserver(updateCoreColorLabels);
coreColorObserver.observe(document.documentElement, {
  attributes: true,
  attributeFilter: ["style", "class"]
});

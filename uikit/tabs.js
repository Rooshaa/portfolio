document.querySelectorAll("[data-tabs]").forEach((group) => {
  const tabs = Array.from(group.querySelectorAll(".tab"));
  if (tabs.length === 0) {
    return;
  }

  const indicator = document.createElement("span");
  indicator.className = "tab-indicator";
  indicator.setAttribute("aria-hidden", "true");
  group.append(indicator);
  let selectedTab = tabs.find((tab) => tab.getAttribute("aria-pressed") === "true") ?? tabs[0];

  function positionIndicator() {
    indicator.style.width = `${selectedTab.offsetWidth}px`;
    indicator.style.transform = `translateX(${selectedTab.offsetLeft}px)`;
  }

  function selectTab(tab) {
    selectedTab = tab;
    tabs.forEach((item) => {
      const selected = item === tab;
      item.classList.toggle("is-active", selected);
      item.setAttribute("aria-pressed", String(selected));
    });
    positionIndicator();
  }

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => selectTab(tab));
  });

  selectTab(selectedTab);
  requestAnimationFrame(() => indicator.classList.add("is-ready"));
  const resizeObserver = new ResizeObserver(positionIndicator);
  resizeObserver.observe(group);
  tabs.forEach((tab) => resizeObserver.observe(tab));
});

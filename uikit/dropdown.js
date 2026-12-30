document.querySelectorAll("[data-dropdown]").forEach((dropdown) => {
  const trigger = dropdown.querySelector(".dropdown-trigger");
  const menu = dropdown.querySelector(".dropdown-menu");
  const label = dropdown.querySelector("[data-dropdown-label]");
  const input = dropdown.querySelector('input[type="hidden"]');
  const options = Array.from(menu.querySelectorAll('[role="option"]'));
  let selectedIndex = Math.max(0, options.findIndex((option) => option.getAttribute("aria-selected") === "true"));
  let highlightedIndex = selectedIndex;
  let searchText = "";
  let lastTypedAt = 0;

  function highlight(index) {
    highlightedIndex = index;
    options.forEach((option, optionIndex) => {
      option.classList.toggle("is-highlighted", optionIndex === index);
    });
    trigger.setAttribute("aria-activedescendant", options[index].id);
    options[index].scrollIntoView({ block: "nearest" });
  }

  function closeMenu() {
    menu.hidden = true;
    trigger.setAttribute("aria-expanded", "false");
    trigger.removeAttribute("aria-activedescendant");
    searchText = "";
  }

  function openMenu() {
    menu.hidden = false;
    trigger.setAttribute("aria-expanded", "true");
    highlight(selectedIndex);
  }

  function selectOption(index) {
    selectedIndex = index;
    label.textContent = options[index].textContent;
    input.value = options[index].dataset.value;
    options.forEach((option, optionIndex) => {
      option.setAttribute("aria-selected", String(optionIndex === index));
    });
    closeMenu();
    trigger.focus();
    input.dispatchEvent(new Event("change", { bubbles: true }));
  }

  trigger.addEventListener("click", () => {
    if (menu.hidden) {
      openMenu();
    } else {
      closeMenu();
    }
  });

  trigger.addEventListener("keydown", (event) => {
    if (event.key === "Escape" || event.key === "Tab") {
      if (event.key === "Escape" && !menu.hidden) {
        event.preventDefault();
      }
      closeMenu();
      return;
    }

    if (["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) {
      event.preventDefault();
      const wasClosed = menu.hidden;
      if (wasClosed) {
        openMenu();
      }
      if (event.key === "Home") {
        highlight(0);
      } else if (event.key === "End") {
        highlight(options.length - 1);
      } else if (!wasClosed) {
        const direction = event.key === "ArrowDown" ? 1 : -1;
        highlight((highlightedIndex + direction + options.length) % options.length);
      }
      return;
    }

    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      if (menu.hidden) {
        openMenu();
      } else {
        selectOption(highlightedIndex);
      }
      return;
    }

    if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
      event.preventDefault();
      if (menu.hidden) {
        openMenu();
      }
      const now = Date.now();
      searchText = now - lastTypedAt > 600 ? event.key : searchText + event.key;
      lastTypedAt = now;
      const match = options.findIndex((option) => option.textContent.trim().toLowerCase().startsWith(searchText.toLowerCase()));
      if (match !== -1) {
        highlight(match);
      }
    }
  });

  options.forEach((option, index) => {
    option.addEventListener("pointerenter", () => highlight(index));
    option.addEventListener("pointerdown", (event) => event.preventDefault());
    option.addEventListener("click", () => selectOption(index));
  });

  document.addEventListener("pointerdown", (event) => {
    if (!dropdown.contains(event.target)) {
      closeMenu();
    }
  });

  dropdown.addEventListener("focusout", (event) => {
    if (!dropdown.contains(event.relatedTarget)) {
      closeMenu();
    }
  });
});

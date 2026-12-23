(async () => {
  console.log("theme_switch.js loaded")

  const resetButton = document.getElementById("theme-reset");
  const surpriseButton = document.getElementById("theme-surprise");
  const toggle = document.getElementById("theme-toggle");
  const menu = document.getElementById("theme-menu");
  const currentIcon = document.getElementById("theme-current-icon");
  const currentName = document.getElementById("theme-current-name");
  const options = [...document.querySelectorAll(".theme-option")];

  resetButton.dataset.tooltip = "Reset theme";

  const root = document.documentElement;

  const defaultTheme = "dark";
  const defaultThemeLight = "light";

  function getThemeVariables(themeId) {
    const variables = {};
    const selector = `[data-theme="${themeId}"]`;

    for (const sheet of document.styleSheets) {
      let rules;

      try {
        rules = sheet.cssRules;
      } catch {
        continue;
      }

      for (const rule of rules) {
        if (!rule.selectorText || !rule.selectorText.includes(selector)) {
          continue;
        }

        for (let i = 0; i < rule.style.length; i++) {
          const property = rule.style[i];

          if (property.startsWith("--")) {
            variables[property] = rule.style.getPropertyValue(property).trim();
          }
        }
      }
    }

    return variables;
  }

  function applyOptionColors() {
    for (const option of options) {
      const variables = getThemeVariables(option.dataset.themeId);

      for (const [property, value] of Object.entries(variables)) {
        option.style.setProperty(property, value);
      }
    }
  }

  function setTheme(theme) {
    root.dataset.theme = theme.id;
    root.style.colorScheme = theme.colorScheme;

    if (currentIcon) {
      currentIcon.src = theme.icon;
    }

    if (currentName) {
      currentName.textContent = theme.name;
    }

    for (const option of options) {
      option.setAttribute(
        "aria-selected",
        option.dataset.themeId === theme.id ? "true" : "false"
      );
    }

    localStorage.setItem("theme", theme.id);
  }

  function loadTheme() {
    const saved = localStorage.getItem("theme");
    const theme = themes.find(theme => theme.id === saved)
      ?? themes.find(theme => theme.id === defaultTheme)
      ?? themes[0];

    setTheme(theme);
  }

  function resetTheme() {
    const current = themes.find(theme => theme.id === root.dataset.theme);
    const colorScheme = current?.colorScheme ?? root.style.colorScheme;
    const target = colorScheme === "dark" ? defaultTheme : defaultThemeLight;
    const theme = themes.find(theme => theme.id === target);

    if (theme) {
      setTheme(theme);
    }
  }

  function surpriseTheme() {
    const current = themes.find(theme => theme.id === root.dataset.theme);
    const colorScheme = current?.colorScheme ?? root.style.colorScheme;

    const candidates = themes.filter(theme =>
      theme.colorScheme === colorScheme
      && theme.id !== current?.id
    );

    if (candidates.length === 0) {
      return;
    }

    const random = candidates[
      Math.floor(Math.random() * candidates.length)
    ];

    setTheme(random);
  }

  function openMenu() {
    menu.hidden = false;
    toggle.setAttribute("aria-expanded", "true");
  }

  function closeMenu() {
    menu.hidden = true;
    toggle.setAttribute("aria-expanded", "false");
  }

  resetButton.addEventListener("click", resetTheme);
  surpriseButton.addEventListener("click", surpriseTheme);

  toggle.addEventListener("click", () => {
    if (menu.hidden) {
      openMenu();
    } else {
      closeMenu();
    }
  });

  menu.addEventListener("click", (event) => {
    const option = event.target.closest(".theme-option");

    if (!option) {
      return;
    }

    const theme = themes.find(theme => theme.id === option.dataset.themeId);

    if (theme) {
      setTheme(theme);
      closeMenu();
      toggle.focus();
    }
  });

  document.addEventListener("click", (event) => {
    if (!event.target.closest(".theme-dropdown")) {
      closeMenu();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !menu.hidden) {
      closeMenu();
      toggle.focus();
    }
  });

  applyOptionColors();
  loadTheme();
})();

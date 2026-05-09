(function () {
  "use strict";
  const KEY = "craveo_theme";
  const apply = (theme) => {
    document.documentElement.dataset.theme = theme;
    document.querySelectorAll("#themeToggle i").forEach((icon) => {
      icon.className = theme === "dark" ? "ri-sun-line" : "ri-moon-line";
    });
  };
  document.addEventListener("DOMContentLoaded", () => {
    apply(localStorage.getItem(KEY) || "light");
    document.querySelectorAll("#themeToggle").forEach((button) => button.addEventListener("click", () => {
      const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
      localStorage.setItem(KEY, next);
      apply(next);
      window.Craveo?.toast(`${next === "dark" ? "Dark" : "Light"} mode enabled`);
    }));
  });
})();

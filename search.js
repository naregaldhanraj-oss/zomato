(function () {
  "use strict";
  const debounce = (fn, wait = 180) => {
    let timer;
    return (...args) => {
      clearTimeout(timer);
      timer = setTimeout(() => fn(...args), wait);
    };
  };

  function suggestions(query) {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return [];
    return window.ZD_DATA.restaurants
      .filter((restaurant) => `${restaurant.name} ${restaurant.cuisine}`.toLowerCase().includes(normalized))
      .slice(0, 5);
  }

  function renderSuggestions(input) {
    const box = input.closest("label")?.querySelector(".search-suggestions") || document.getElementById("searchSuggestions");
    if (!box) return;
    const rows = suggestions(input.value);
    box.classList.toggle("open", rows.length > 0);
    box.innerHTML = rows.map((restaurant) => `
      <a class="suggestion-item" href="${window.Craveo.path("pages/restaurant.html")}?id=${restaurant.id}">
        <i class="ri-store-2-line"></i><span><strong>${restaurant.name}</strong><small> · ${restaurant.cuisine}</small></span>
      </a>
    `).join("");
  }

  function initSearch() {
    document.querySelectorAll("#globalSearch, #heroQuery").forEach((input) => {
      input.addEventListener("input", debounce(() => {
        renderSuggestions(input);
        document.dispatchEvent(new CustomEvent("search:changed", { detail: input.value }));
      }));
    });
    document.getElementById("heroSearch")?.addEventListener("submit", (event) => {
      event.preventDefault();
      document.getElementById("restaurants")?.scrollIntoView({ behavior: "smooth" });
      document.dispatchEvent(new CustomEvent("search:changed", { detail: document.getElementById("heroQuery").value }));
    });
    document.addEventListener("click", (event) => {
      if (!event.target.closest(".nav-search") && !event.target.closest(".hero-search")) {
        document.querySelectorAll(".search-suggestions").forEach((box) => box.classList.remove("open"));
      }
    });
  }

  document.addEventListener("DOMContentLoaded", initSearch);
  window.SearchUI = { debounce, suggestions };
})();

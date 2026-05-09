(function () {
  "use strict";

  const rootPath = () => (location.pathname.includes("/pages/") ? "../" : "");
  const money = (value) => window.CartStore?.money(value) || `₹${value}`;
  let activeQuery = "";

  function toast(message) {
    let wrap = document.querySelector(".toast-wrap");
    if (!wrap) {
      wrap = document.createElement("div");
      wrap.className = "toast-wrap";
      document.body.appendChild(wrap);
    }
    const item = document.createElement("div");
    item.className = "toast";
    item.textContent = message;
    wrap.appendChild(item);
    setTimeout(() => item.remove(), 2800);
  }

  window.Craveo = { toast, path: (target) => (location.pathname.includes("/pages/") && target.startsWith("pages/") ? target.replace("pages/", "") : target) };

  function restaurantCard(restaurant) {
    const favorite = getWishlist().includes(restaurant.id);
    const menuItem = window.ZD_DATA.menuItems.find((item) => item.restaurantId === restaurant.id) || window.ZD_DATA.menuItems[0];
    return `
      <article class="restaurant-card reveal" data-restaurant-card data-name="${restaurant.name}" data-cuisine="${restaurant.cuisine}" data-rating="${restaurant.rating}" data-time="${restaurant.time}" data-price="${restaurant.price}" data-offer="${restaurant.offer}" data-veg="${restaurant.veg}">
        <a href="${rootPath()}pages/restaurant.html?id=${restaurant.id}" class="restaurant-media" aria-label="Open ${restaurant.name}">
          <img src="${restaurant.image}" alt="${restaurant.name}" loading="lazy" />
          <span class="veg-badge" title="${restaurant.veg ? "Veg friendly" : "Non veg available"}"></span>
          <span class="rating-badge"><i class="ri-star-fill"></i> ${restaurant.rating}</span>
          <span class="offer-badge">${restaurant.offer}% OFF</span>
        </a>
        <button class="favorite-btn icon-btn ${favorite ? "active" : ""}" data-fav="${restaurant.id}" aria-label="Save ${restaurant.name}"><i class="${favorite ? "ri-heart-fill" : "ri-heart-line"}"></i></button>
        <div class="restaurant-body">
          <div class="restaurant-title"><h3>${restaurant.name}</h3><span>${money(restaurant.price)} for two</span></div>
          <p>${restaurant.cuisine}</p>
          <div class="meta-row"><span><i class="ri-time-line"></i> ${restaurant.time} min</span><span><i class="ri-motorbike-line"></i> Free above ₹699</span></div>
          <button class="primary-btn order-btn" data-add-cart="${menuItem.id}"><i class="ri-shopping-bag-3-line"></i> Order now</button>
        </div>
      </article>
    `;
  }

  function getWishlist() {
    return JSON.parse(localStorage.getItem("craveo_wishlist") || "[]");
  }

  function setWishlist(items) {
    localStorage.setItem("craveo_wishlist", JSON.stringify(items));
  }

  function toggleWishlist(id) {
    const numeric = Number(id);
    const current = getWishlist();
    const next = current.includes(numeric) ? current.filter((item) => item !== numeric) : [...current, numeric];
    setWishlist(next);
    toast(next.includes(numeric) ? "Saved to wishlist" : "Removed from wishlist");
    renderWishlistPage();
    updateFavoriteButtons();
  }

  function updateFavoriteButtons() {
    const saved = getWishlist();
    document.querySelectorAll("[data-fav]").forEach((button) => {
      const active = saved.includes(Number(button.dataset.fav));
      button.classList.toggle("active", active);
      button.querySelector("i").className = active ? "ri-heart-fill" : "ri-heart-line";
    });
    const savedCount = document.getElementById("savedCount");
    if (savedCount) savedCount.textContent = saved.length;
  }

  function bindDynamic(scope = document) {
    scope.querySelectorAll("[data-add-cart]").forEach((button) => {
      if (button.dataset.bound) return;
      button.dataset.bound = "true";
      button.addEventListener("click", (event) => {
        addRipple(event, button);
        window.CartStore.add(button.dataset.addCart);
      });
    });
    scope.querySelectorAll("[data-fav]").forEach((button) => {
      if (button.dataset.bound) return;
      button.dataset.bound = "true";
      button.addEventListener("click", () => toggleWishlist(button.dataset.fav));
    });
    observeReveals();
  }

  function addRipple(event, button) {
    const rect = button.getBoundingClientRect();
    const ripple = document.createElement("span");
    ripple.className = "ripple";
    ripple.style.left = `${event.clientX - rect.left}px`;
    ripple.style.top = `${event.clientY - rect.top}px`;
    button.appendChild(ripple);
    setTimeout(() => ripple.remove(), 650);
  }

  function renderCategories() {
    const mount = document.getElementById("categoryGrid");
    if (!mount) return;
    mount.innerHTML = window.ZD_DATA.categories.map((category) => `
      <button class="category-card reveal" data-category="${category.name}">
        <img src="${category.image}" alt="${category.name}" loading="lazy" />
        <h3>${category.name}</h3>
        <p>${category.description}</p>
      </button>
    `).join("");
    mount.querySelectorAll("[data-category]").forEach((button) => button.addEventListener("click", () => {
      activeQuery = button.dataset.category;
      document.getElementById("restaurants")?.scrollIntoView({ behavior: "smooth" });
      renderRestaurantGrid();
    }));
  }

  function filteredRestaurants() {
    const cuisine = document.getElementById("cuisineFilter")?.value || "";
    const time = Number(document.getElementById("timeFilter")?.value || 60);
    const deals = document.getElementById("dealsOnly")?.checked;
    const veg = document.getElementById("vegOnly")?.checked;
    const sort = document.getElementById("sortSelect")?.value || "recommended";
    const query = activeQuery.toLowerCase();
    let rows = window.ZD_DATA.restaurants.filter((restaurant) => {
      const haystack = `${restaurant.name} ${restaurant.cuisine}`.toLowerCase();
      return (!query || haystack.includes(query)) &&
        (!cuisine || restaurant.cuisine.includes(cuisine)) &&
        restaurant.time <= time &&
        (!deals || restaurant.offer >= 20) &&
        (!veg || restaurant.veg);
    });
    const sorters = {
      rating: (a, b) => b.rating - a.rating,
      time: (a, b) => a.time - b.time,
      price: (a, b) => a.price - b.price,
      recommended: (a, b) => Number(b.featured) - Number(a.featured) || b.rating - a.rating
    };
    return rows.sort(sorters[sort]);
  }

  function renderRestaurantGrid() {
    const mount = document.getElementById("restaurantGrid");
    if (!mount) return;
    mount.innerHTML = Array.from({ length: 6 }, () => `<div class="skeleton"></div>`).join("");
    setTimeout(() => {
      const rows = filteredRestaurants();
      mount.innerHTML = rows.length ? rows.map(restaurantCard).join("") : `<div class="empty-state"><div><i class="ri-search-eye-line"></i><h3>No restaurants found</h3><p>Try another cuisine, time, or search term.</p></div></div>`;
      bindDynamic(mount);
    }, 360);
  }

  function renderFilters() {
    const cuisineFilter = document.getElementById("cuisineFilter");
    if (!cuisineFilter) return;
    const cuisines = [...new Set(window.ZD_DATA.restaurants.flatMap((item) => item.cuisine.split(", ").map((part) => part.trim())))].sort();
    cuisineFilter.insertAdjacentHTML("beforeend", cuisines.map((cuisine) => `<option>${cuisine}</option>`).join(""));
    ["cuisineFilter", "sortSelect", "dealsOnly", "vegOnly"].forEach((id) => document.getElementById(id)?.addEventListener("change", renderRestaurantGrid));
    document.getElementById("timeFilter")?.addEventListener("input", (event) => {
      document.getElementById("timeFilterValue").textContent = event.target.value;
      renderRestaurantGrid();
    });
    document.getElementById("clearFilters")?.addEventListener("click", () => {
      activeQuery = "";
      document.getElementById("cuisineFilter").value = "";
      document.getElementById("sortSelect").value = "recommended";
      document.getElementById("timeFilter").value = 60;
      document.getElementById("timeFilterValue").textContent = 60;
      document.getElementById("dealsOnly").checked = false;
      document.getElementById("vegOnly").checked = false;
      renderRestaurantGrid();
    });
  }

  function renderDynamicSections() {
    const mount = document.getElementById("dynamicSections");
    if (!mount) return;
    const sections = ["Trending Restaurants", "Top Rated Near You", "Popular This Week", "Quick Delivery", "Best Food Deals", "Luxury Dining", "Recommended For You", "Recently Viewed", "Featured Brands"];
    mount.innerHTML = sections.map((title, index) => {
      const rows = window.ZD_DATA.restaurants.filter((restaurant) => restaurant.tags.includes(title)).slice(0, 7);
      return `
        <section class="slider-section reveal">
          <div class="slider-head"><div><p class="eyebrow">${index % 2 ? "Fresh picks" : "City pulse"}</p><h2>${title}</h2></div><div class="slider-controls"><button class="icon-btn" data-slide-prev="${index}"><i class="ri-arrow-left-line"></i></button><button class="icon-btn" data-slide-next="${index}"><i class="ri-arrow-right-line"></i></button></div></div>
          <div class="restaurant-slider" data-slider="${index}">${rows.map(restaurantCard).join("")}</div>
        </section>
      `;
    }).join("");
    mount.querySelectorAll("[data-slide-prev], [data-slide-next]").forEach((button) => button.addEventListener("click", () => {
      const id = button.dataset.slidePrev || button.dataset.slideNext;
      const slider = mount.querySelector(`[data-slider="${id}"]`);
      slider.scrollBy({ left: button.dataset.slideNext ? 340 : -340, behavior: "smooth" });
    }));
  }

  function renderRestaurantDetail() {
    const mount = document.getElementById("restaurantDetail");
    if (!mount) return;
    const id = Number(new URLSearchParams(location.search).get("id")) || 1;
    const restaurant = window.ZD_DATA.restaurants.find((item) => item.id === id) || window.ZD_DATA.restaurants[0];
    const menu = window.ZD_DATA.menuItems.filter((item) => item.restaurantId === restaurant.id);
    const fallbackMenu = menu.length ? menu : window.ZD_DATA.menuItems.slice(0, 6);
    document.title = `${restaurant.name} | Craveo`;
    mount.innerHTML = `
      <section class="detail-hero" style="--hero-img:url('${restaurant.image}')"><div class="container reveal"><p class="eyebrow">${restaurant.cuisine}</p><h1>${restaurant.name}</h1><div class="detail-meta"><span><i class="ri-star-fill"></i> ${restaurant.rating}</span><span>${restaurant.time} min delivery</span><span>${money(restaurant.price)} for two</span><span>${restaurant.offer}% off today</span></div></div></section>
      <section class="container detail-layout">
        <div>
          <div class="gallery reveal">${[restaurant.image, window.ZD_DATA.foodImages.dessert, window.ZD_DATA.foodImages.drinks].map((img) => `<img src="${img}" alt="${restaurant.name} gallery" loading="lazy" />`).join("")}</div>
          <div class="section-heading compact reveal"><p class="eyebrow">Menu</p><h2>Signature dishes</h2></div>
          <div class="menu-list">${fallbackMenu.map((item) => `<article class="menu-item reveal"><img src="${item.image}" alt="${item.name}" loading="lazy" /><div><strong>${item.name}</strong><p>${item.description}</p><b>${money(item.price)}</b></div><button class="primary-btn" data-add-cart="${item.id}">Add</button></article>`).join("")}</div>
          <div class="section-heading compact reveal" style="margin-top:36px"><p class="eyebrow">Reviews</p><h2>What diners say</h2></div>
          ${window.ZD_DATA.reviews.map((review) => `<article class="review-card reveal"><strong>${review.name} · ${review.rating}<i class="ri-star-fill"></i></strong><p>${review.text}</p></article>`).join("")}
        </div>
        <aside class="summary-card glass sticky-summary reveal"><h2>Quick order</h2><p>${restaurant.name} is accepting orders with live cart sync.</p><div id="detailSummary"></div><a href="checkout.html" class="primary-btn full">Go to checkout</a></aside>
      </section>
    `;
    const detailSummary = document.getElementById("detailSummary");
    if (detailSummary && window.CartStore) detailSummary.innerHTML = window.CartStore.summaryHtml(false);
  }

  function renderWishlistPage() {
    const mount = document.getElementById("wishlistGrid");
    if (!mount) return;
    const saved = getWishlist();
    const rows = window.ZD_DATA.restaurants.filter((restaurant) => saved.includes(restaurant.id));
    mount.innerHTML = rows.length ? rows.map(restaurantCard).join("") : `<div class="empty-state"><div><i class="ri-heart-3-line"></i><h3>No saved restaurants</h3><p>Tap the heart on any restaurant card to save it here.</p><a class="primary-btn" href="../index.html">Find restaurants</a></div></div>`;
    bindDynamic(mount);
  }

  function initShell() {
    const header = document.getElementById("siteHeader") || document.querySelector(".site-header");
    const progress = document.getElementById("scrollProgress");
    const back = document.createElement("button");
    back.className = "icon-btn back-to-top";
    back.innerHTML = `<i class="ri-arrow-up-line"></i>`;
    back.ariaLabel = "Back to top";
    document.body.appendChild(back);
    back.addEventListener("click", () => scrollTo({ top: 0, behavior: "smooth" }));
    const onScroll = () => {
      header?.classList.toggle("scrolled", scrollY > 20);
      if (progress) progress.style.width = `${(scrollY / (document.documentElement.scrollHeight - innerHeight)) * 100}%`;
      back.classList.toggle("show", scrollY > 650);
      const heroMedia = document.querySelector(".hero-media");
      if (heroMedia) heroMedia.style.transform = `scale(1.04) translateY(${scrollY * 0.08}px)`;
    };
    addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    document.getElementById("navToggle")?.addEventListener("click", () => document.getElementById("navPanel")?.classList.toggle("open"));
    document.querySelectorAll(".primary-btn").forEach((button) => button.addEventListener("click", (event) => addRipple(event, button)));
    renderFooter();
  }

  function renderFooter() {
    if (document.querySelector(".site-footer") || document.body.dataset.page === "login") return;
    document.body.insertAdjacentHTML("beforeend", `
      <footer class="site-footer">
        <div class="container footer-grid">
          <div>
            <a class="brand" href="${rootPath()}index.html"><span class="brand-mark">C</span><span>Craveo</span></a>
            <p>Premium food discovery, delivery carts, restaurant wishlists, and checkout flows crafted as a frontend showcase.</p>
            <form class="newsletter"><input type="email" placeholder="Email for delicious updates" aria-label="Newsletter email" /><button class="primary-btn">Join</button></form>
          </div>
          <div><h3>Company</h3><a href="#">About</a><br><a href="#">Careers</a><br><a href="#">Press</a></div>
          <div><h3>For partners</h3><a href="#">Partner with us</a><br><a href="#">Restaurant app</a><br><a href="#">Delivery fleet</a></div>
          <div><h3>Policies</h3><a href="#">Privacy</a><br><a href="#">Terms</a><br><a href="#">Refunds</a></div>
          <div><h3>Get the app</h3><a href="#"><i class="ri-apple-fill"></i> App Store</a><br><a href="#"><i class="ri-google-play-fill"></i> Google Play</a><p><i class="ri-instagram-line"></i> <i class="ri-twitter-x-line"></i> <i class="ri-linkedin-box-line"></i></p></div>
        </div>
      </footer>
    `);
  }

  let revealObserver;
  function observeReveals() {
    if (!revealObserver) {
      revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            revealObserver.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12 });
    }
    document.querySelectorAll(".reveal:not(.visible)").forEach((item) => revealObserver.observe(item));
  }

  function animateCounters() {
    document.querySelectorAll("[data-count]").forEach((item) => {
      const end = Number(item.dataset.count);
      let current = 0;
      const step = Math.max(1, Math.ceil(end / 42));
      const timer = setInterval(() => {
        current += step;
        item.textContent = Math.min(current, end);
        if (current >= end) clearInterval(timer);
      }, 34);
    });
  }

  function initCheckout() {
    document.getElementById("checkoutForm")?.addEventListener("submit", (event) => {
      event.preventDefault();
      document.getElementById("successModal")?.classList.add("open");
      window.CartStore.clear();
    });
  }

  function initHome() {
    renderCategories();
    renderFilters();
    renderRestaurantGrid();
    renderDynamicSections();
    animateCounters();
  }

  document.addEventListener("search:changed", (event) => {
    activeQuery = event.detail || "";
    renderRestaurantGrid();
  });

  document.addEventListener("DOMContentLoaded", () => {
    initShell();
    if (document.body.dataset.page === "home") initHome();
    if (document.body.dataset.page === "restaurant") renderRestaurantDetail();
    if (document.body.dataset.page === "wishlist") renderWishlistPage();
    initCheckout();
    bindDynamic(document);
    updateFavoriteButtons();
  });
})();

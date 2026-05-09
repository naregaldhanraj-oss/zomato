(function () {
  "use strict";

  const CART_KEY = "craveo_cart";
  const read = () => JSON.parse(localStorage.getItem(CART_KEY) || "[]");
  const write = (items) => {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
    document.dispatchEvent(new CustomEvent("cart:updated"));
  };

  const findMenuItem = (id) => window.ZD_DATA.menuItems.find((item) => item.id === Number(id));
  const money = (value) => `₹${Math.round(value).toLocaleString("en-IN")}`;
  const totals = () => {
    const items = read();
    const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
    const delivery = subtotal > 699 || subtotal === 0 ? 0 : 39;
    const tax = subtotal * 0.05;
    return { items, subtotal, delivery, tax, total: subtotal + delivery + tax };
  };

  function add(id, qty = 1) {
    const menuItem = findMenuItem(id);
    if (!menuItem) return;
    const cart = read();
    const existing = cart.find((item) => item.id === menuItem.id);
    if (existing) existing.qty += qty;
    else cart.push({ ...menuItem, qty });
    write(cart);
    window.Craveo?.toast(`${menuItem.name} added to cart`);
  }

  function update(id, qty) {
    const cart = read().map((item) => item.id === Number(id) ? { ...item, qty: Math.max(1, qty) } : item);
    write(cart);
  }

  function remove(id) {
    write(read().filter((item) => item.id !== Number(id)));
    window.Craveo?.toast("Item removed");
  }

  function clear() {
    write([]);
  }

  function summaryHtml(showCheckout = true) {
    const total = totals();
    const checkoutHref = location.pathname.includes("/pages/") ? "checkout.html" : "pages/checkout.html";
    return `
      <h2>Order summary</h2>
      <div class="promo-row"><input id="promoInput" placeholder="Promo code" /><button class="ghost-btn" id="applyPromo">Apply</button></div>
      <div class="summary-line"><span>Subtotal</span><strong>${money(total.subtotal)}</strong></div>
      <div class="summary-line"><span>Delivery</span><strong>${total.delivery ? money(total.delivery) : "Free"}</strong></div>
      <div class="summary-line"><span>Taxes</span><strong>${money(total.tax)}</strong></div>
      <div class="summary-line total"><span>Total</span><strong>${money(total.total)}</strong></div>
      ${showCheckout ? `<a class="primary-btn full" href="${checkoutHref}">Checkout</a>` : ""}
    `;
  }

  function itemHtml(item) {
    return `
      <article class="cart-item">
        <img src="${item.image}" alt="${item.name}" loading="lazy" />
        <div><strong>${item.name}</strong><small>${money(item.price)}</small><div class="qty-controls"><button data-cart-dec="${item.id}">-</button><span>${item.qty}</span><button data-cart-inc="${item.id}">+</button></div></div>
        <button class="icon-btn" data-cart-remove="${item.id}" aria-label="Remove ${item.name}"><i class="ri-close-line"></i></button>
      </article>
    `;
  }

  function bindCartControls(scope = document) {
    scope.querySelectorAll("[data-cart-inc]").forEach((button) => button.addEventListener("click", () => {
      const item = read().find((entry) => entry.id === Number(button.dataset.cartInc));
      if (item) update(item.id, item.qty + 1);
    }));
    scope.querySelectorAll("[data-cart-dec]").forEach((button) => button.addEventListener("click", () => {
      const item = read().find((entry) => entry.id === Number(button.dataset.cartDec));
      if (item && item.qty > 1) update(item.id, item.qty - 1);
    }));
    scope.querySelectorAll("[data-cart-remove]").forEach((button) => button.addEventListener("click", () => remove(button.dataset.cartRemove)));
    scope.querySelectorAll("#applyPromo").forEach((button) => button.addEventListener("click", () => window.Craveo?.toast("Promo applied visually: CRAVEO30")));
  }

  function renderCartShell() {
    const mount = document.getElementById("sharedUi");
    if (!mount || document.getElementById("cartSidebar")) return;
    mount.insertAdjacentHTML("beforeend", `
      <div class="cart-overlay" id="cartOverlay"></div>
      <aside class="cart-sidebar" id="cartSidebar" aria-label="Shopping cart">
        <div class="cart-head"><h2>Your cart</h2><button class="icon-btn" id="cartClose"><i class="ri-close-line"></i></button></div>
        <div class="cart-items" id="cartItems"></div>
        <div class="cart-summary" id="cartSummary"></div>
      </aside>
    `);
    document.getElementById("cartTrigger")?.addEventListener("click", openSidebar);
    document.getElementById("cartOverlay")?.addEventListener("click", closeSidebar);
    document.getElementById("cartClose")?.addEventListener("click", closeSidebar);
  }

  function openSidebar() {
    render();
    document.getElementById("cartSidebar")?.classList.add("open");
    document.getElementById("cartOverlay")?.classList.add("open");
  }

  function closeSidebar() {
    document.getElementById("cartSidebar")?.classList.remove("open");
    document.getElementById("cartOverlay")?.classList.remove("open");
  }

  function render() {
    const cart = read();
    document.querySelectorAll("#cartBadge").forEach((badge) => {
      badge.textContent = cart.reduce((sum, item) => sum + item.qty, 0);
      badge.classList.add("badge-pop");
      setTimeout(() => badge.classList.remove("badge-pop"), 350);
    });
    const itemsMount = document.getElementById("cartItems");
    const summaryMount = document.getElementById("cartSummary");
    if (itemsMount) itemsMount.innerHTML = cart.length ? cart.map(itemHtml).join("") : `<div class="empty-state"><div><i class="ri-shopping-basket-2-line"></i><h3>Your cart is empty</h3><p>Add something wonderful from a restaurant menu.</p></div></div>`;
    if (summaryMount) summaryMount.innerHTML = summaryHtml(true);
    const pageItems = document.getElementById("cartPageItems");
    const pageSummary = document.getElementById("cartPageSummary");
    if (pageItems) pageItems.innerHTML = cart.length ? cart.map(itemHtml).join("") : `<div class="empty-state"><div><i class="ri-bowl-line"></i><h3>No items yet</h3><p>Your next craving is waiting on the homepage.</p><a class="primary-btn" href="../index.html">Discover restaurants</a></div></div>`;
    if (pageSummary) pageSummary.innerHTML = summaryHtml(true);
    const checkoutSummary = document.getElementById("checkoutSummary");
    if (checkoutSummary) checkoutSummary.innerHTML = summaryHtml(false);
    bindCartControls(document);
  }

  document.addEventListener("cart:updated", render);
  document.addEventListener("DOMContentLoaded", () => {
    renderCartShell();
    render();
  });

  window.CartStore = { add, update, remove, clear, read, totals, money, render, summaryHtml };
})();

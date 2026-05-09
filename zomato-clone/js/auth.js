(function () {
  "use strict";

  const forms = {
    login: { title: "Welcome back", subtitle: "Login to sync rewards and faster checkout.", cta: "Login", fields: [["email", "Email"], ["password", "Password"]] },
    signup: { title: "Create your account", subtitle: "Join Craveo for saved places and member offers.", cta: "Create account", fields: [["text", "Full name"], ["email", "Email"], ["password", "Password"]] },
    forgot: { title: "Reset password", subtitle: "We will send a secure reset link.", cta: "Send reset link", fields: [["email", "Email"]] },
    otp: { title: "OTP verification", subtitle: "Enter the six-digit code from your phone.", cta: "Verify OTP", fields: [["text", "OTP code"]] }
  };

  function field([type, label]) {
    const isPass = type === "password";
    return `<label class="floating-field"><input ${type === "email" ? "type='email'" : `type='${type}'`} placeholder=" " required /> <span>${label}</span>${isPass ? `<button type="button" class="show-pass" aria-label="Show password"><i class="ri-eye-line"></i></button>` : ""}</label>`;
  }

  function renderModal() {
    const mount = document.getElementById("sharedUi");
    if (!mount || document.getElementById("authModal")) return;
    mount.insertAdjacentHTML("beforeend", `
      <div class="modal-overlay" id="modalOverlay"></div>
      <section class="auth-modal glass" id="authModal" aria-label="Authentication dialog">
        <div class="modal-head"><div><h2 id="authTitle">Welcome back</h2><p id="authSubtitle"></p></div><button class="icon-btn" id="authClose"><i class="ri-close-line"></i></button></div>
        <div class="auth-tabs">${Object.keys(forms).map((key) => `<button data-auth-tab="${key}">${key}</button>`).join("")}</div>
        <div id="authForms"></div>
      </section>
    `);
    document.getElementById("authClose").addEventListener("click", close);
    document.getElementById("modalOverlay").addEventListener("click", close);
    document.querySelectorAll("[data-auth-tab]").forEach((tab) => tab.addEventListener("click", () => open(tab.dataset.authTab)));
    document.getElementById("authForms").innerHTML = Object.entries(forms).map(([key, form]) => `
      <form class="auth-form" data-auth-form="${key}">
        ${form.fields.map(field).join("")}
        <button class="primary-btn full" type="submit">${form.cta}</button>
      </form>
    `).join("");
    document.querySelectorAll(".auth-form").forEach((form) => form.addEventListener("submit", (event) => {
      event.preventDefault();
      localStorage.setItem("craveo_user", JSON.stringify({ name: "Aarav Mehta", loggedIn: true }));
      window.Craveo?.toast("Signed in for this demo");
      close();
    }));
    document.querySelectorAll(".show-pass").forEach((button) => button.addEventListener("click", () => {
      const input = button.parentElement.querySelector("input");
      input.type = input.type === "password" ? "text" : "password";
      button.querySelector("i").className = input.type === "password" ? "ri-eye-line" : "ri-eye-off-line";
    }));
  }

  function open(type = "login") {
    renderModal();
    const config = forms[type] || forms.login;
    document.getElementById("authTitle").textContent = config.title;
    document.getElementById("authSubtitle").textContent = config.subtitle;
    document.querySelectorAll("[data-auth-tab]").forEach((tab) => tab.classList.toggle("active", tab.dataset.authTab === type));
    document.querySelectorAll("[data-auth-form]").forEach((form) => form.classList.toggle("active", form.dataset.authForm === type));
    document.getElementById("authModal").classList.add("open");
    document.getElementById("modalOverlay").classList.add("open");
  }

  function close() {
    document.getElementById("authModal")?.classList.remove("open");
    document.getElementById("modalOverlay")?.classList.remove("open");
  }

  document.addEventListener("DOMContentLoaded", () => {
    renderModal();
    document.querySelectorAll("[data-auth]").forEach((button) => button.addEventListener("click", () => open(button.dataset.auth)));
    if (document.body.dataset.page === "login") setTimeout(() => open("login"), 350);
  });

  window.AuthUI = { open, close };
})();

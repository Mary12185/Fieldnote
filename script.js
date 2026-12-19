/* =========================================================
   FIELDNOTE – script.js (shared by all 3 pages)
   1. Dark / light mode (remembered with localStorage)
   2. Hamburger menu
   3. Contact form validation
   ========================================================= */

/* ---------- 1. THEME ---------- */
const THEME_KEY = "fieldnote-theme";
const root = document.documentElement;
const themeButton = document.getElementById("theme-toggle");

function updateThemeButton() {
  const isLight = root.classList.contains("light");
  const label = isLight ? "Switch to dark mode" : "Switch to light mode";
  themeButton.title = label;                                   // tooltip on hover
  themeButton.setAttribute("aria-label", label);
}

if (themeButton) {
  updateThemeButton();                                         // the <head> script already applied the saved theme
  themeButton.addEventListener("click", () => {
    const isLight = root.classList.toggle("light");
    try { localStorage.setItem(THEME_KEY, isLight ? "light" : "dark"); } catch (e) { /* storage blocked – ignore */ }
    updateThemeButton();
  });
}

/* ---------- 2. HAMBURGER MENU ---------- */
const header = document.getElementById("site-header");
const menuButton = document.getElementById("menu-toggle");

function setMenu(open) {
  header.classList.toggle("open", open);
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.setAttribute("aria-label", open ? "Close menu" : "Open menu");
}

if (header && menuButton) {
  menuButton.addEventListener("click", () => setMenu(!header.classList.contains("open")));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });          // Esc closes it
  document.addEventListener("click", (e) => { if (!header.contains(e.target)) setMenu(false); });    // click outside closes it
  window.matchMedia("(min-width: 761px)").addEventListener("change", (e) => { if (e.matches) setMenu(false); });
}

/* ---------- 3. CONTACT FORM VALIDATION ---------- */
const form = document.getElementById("contact-form");

if (form) {
  const successMessage = document.getElementById("form-success");
  const counter = document.getElementById("message-count");
  const MIN_MESSAGE = 20;

  // each rule returns an error message, or "" when the value is fine
  const rules = {
    name(value) {
      if (value.trim() === "") return "Please tell us your name.";
      if (value.trim().length < 2) return "Name must be at least 2 characters.";
      return "";
    },
    email(value) {
      if (value.trim() === "") return "Please enter your email address.";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim())) return "Please enter a valid email address.";
      return "";
    },
    message(value) {
      const length = value.trim().length;
      if (length === 0) return "Please tell us a little about your project.";
      if (length < MIN_MESSAGE) return `Please write at least ${MIN_MESSAGE} characters (${length} / ${MIN_MESSAGE}).`;
      return "";
    }
  };

  // show or clear the error under one field; returns true when the field is valid
  function validateField(input) {
    const message = rules[input.name](input.value);
    const wrapper = input.closest(".field");
    document.getElementById(input.id + "-error").textContent = message;
    wrapper.classList.toggle("is-invalid", message !== "");
    wrapper.classList.toggle("is-valid", message === "");
    input.setAttribute("aria-invalid", String(message !== ""));
    return message === "";
  }

  const fields = [...form.querySelectorAll("input, textarea")];

  fields.forEach((input) => {
    input.addEventListener("blur", () => validateField(input));            // check when leaving a field
    input.addEventListener("input", () => {
      successMessage.classList.remove("show");
      if (input.name === "message") counter.textContent = `${Math.min(input.value.trim().length, 999)} / ${MIN_MESSAGE}`;
      if (input.closest(".field").classList.contains("is-invalid")) validateField(input);   // re-check while typing
    });
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();                                                // no backend needed
    const results = fields.map(validateField);

    if (results.every(Boolean)) {
      successMessage.classList.add("show");                                // "✓ Message sent — thank you!"
      form.reset();
      counter.textContent = `0 / ${MIN_MESSAGE}`;
      form.querySelectorAll(".field").forEach((f) => f.classList.remove("is-valid", "is-invalid"));
    } else {
      successMessage.classList.remove("show");
      fields[results.indexOf(false)].focus();                              // jump to the first problem
    }
  });
}

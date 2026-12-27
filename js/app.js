/**
 * NEXORA — interactive behavior.
 * Classic script (no ES modules) so pages work over file:// as well as HTTP.
 * Reads CONFIG (js/config.js). Contact-form pure logic lives in
 * js/form-logic.js (loaded only on contact.html) — guarded here.
 */

function initNav() {
  const toggle = document.getElementById("nav-toggle");
  const menu = document.getElementById("mobile-menu");
  if (!toggle || !menu) return;

  const close = () => {
    menu.classList.add("hidden");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Open menu");
  };

  toggle.addEventListener("click", () => {
    const open = menu.classList.toggle("hidden") === false;
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  });

  menu.addEventListener("click", (event) => {
    if (event.target.closest("a")) close();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !menu.classList.contains("hidden")) close();
  });
}

function initYear() {
  const el = document.getElementById("year");
  if (el) el.textContent = String(new Date().getFullYear());
}

function initFooter() {
  const box = document.getElementById("footer-contact");
  if (!box || typeof CONFIG === "undefined") return;

  const links = [];
  if (CONFIG.contact.email) {
    links.push(`<a href="mailto:${CONFIG.contact.email}" class="hover:text-lime">${CONFIG.contact.email}</a>`);
  }
  for (const [name, url] of Object.entries(CONFIG.contact.social)) {
    if (url) {
      links.push(`<a href="${url}" target="_blank" rel="noopener" class="capitalize hover:text-lime">${name}</a>`);
    }
  }
  links.push(`<a href="contact.html" class="hover:text-lime">Send us a message →</a>`);
  box.innerHTML = links.join("<br>");
}

document.addEventListener("DOMContentLoaded", () => {
  initNav();
  initYear();
  initFooter();
});
/**
 * VOLEX — interactive behavior.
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
    links.push(`<a href="mailto:${CONFIG.contact.email}" class="hover:text-accent">${CONFIG.contact.email}</a>`);
  }
  for (const [name, url] of Object.entries(CONFIG.contact.social)) {
    if (url) {
      links.push(`<a href="${url}" target="_blank" rel="noopener" class="capitalize hover:text-accent">${name}</a>`);
    }
  }
  links.push(`<a href="contact.html" class="hover:text-accent">Send us a message →</a>`);
  box.innerHTML = links.join("<br>");
}

function initContactForm() {
  const form = document.getElementById("contact-form");
  if (!form || typeof window.FormLogic === "undefined") return;

  const status = document.getElementById("form-status");
  const fallbackBox = document.getElementById("form-fallback");
  const fieldOrder = ["name", "email", "whatsapp", "industry", "services"];

  const setStatus = (text, tone) => {
    if (!status) return;
    status.textContent = text;
    status.className =
      "mt-6 rounded-lg px-4 py-3 text-sm " +
      (tone === "success"
        ? "border border-accent/40 bg-accent/10 text-accent"
        : tone === "error"
          ? "border border-red-400/50 bg-red-400/10 text-red-700"
          : "border border-ink/10 bg-surface text-muted");
  };

  const clearErrors = () => {
    form.querySelectorAll("[data-error-for]").forEach((el) => (el.textContent = ""));
    form.querySelectorAll("[aria-invalid]").forEach((el) => el.removeAttribute("aria-invalid"));
  };

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    clearErrors();
    if (fallbackBox) {
      fallbackBox.classList.add("hidden");
      fallbackBox.innerHTML = "";
    }

    const get = (id) => {
      const el = form.querySelector("#" + id);
      return el ? el.value : "";
    };
    const data = {
      name: get("name"),
      business: get("business"),
      email: get("email"),
      whatsapp: get("whatsapp"),
      industry: get("industry"),
      services: Array.from(form.querySelectorAll('input[name="services"]:checked')).map((i) => i.value),
      goals: get("goals"),
      message: get("message")
    };

    const result = window.FormLogic.validateForm(data);
    if (!result.valid) {
      let firstInvalid = null;
      for (const field of fieldOrder) {
        const message = result.errors[field];
        if (!message) continue;
        const box = form.querySelector('[data-error-for="' + field + '"]');
        if (box) box.textContent = message;
        if (!firstInvalid) {
          firstInvalid =
            field === "services"
              ? form.querySelector('input[name="services"]')
              : form.querySelector("#" + field);
        }
      }
      form.querySelectorAll("[aria-invalid]").forEach((el) => el.removeAttribute("aria-invalid"));
      for (const field of fieldOrder) {
        if (!result.errors[field]) continue;
        const el = field === "services" ? form.querySelector('input[name="services"]') : form.querySelector("#" + field);
        if (el) el.setAttribute("aria-invalid", "true");
      }
      setStatus("Please fix the highlighted fields and try again.", "error");
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    const mode = window.FormLogic.submissionMode(typeof CONFIG !== "undefined" ? CONFIG : null);

    if (mode === "mailto-fallback") {
      // Honest fallback: no key configured ⇒ never claim "sent".
      const email = typeof CONFIG !== "undefined" ? CONFIG.contact.email : "";
      const payload = window.FormLogic.buildSubmission(data, "");
      const bodyLines = ["name", "business", "email", "whatsapp", "industry", "services", "goals", "message"]
        .filter((k) => payload[k])
        .map((k) => k + ": " + payload[k])
        .join("\n");
      if (email) {
        const mailto =
          "mailto:" +
          email +
          "?subject=" + encodeURIComponent(payload.subject) +
          "&body=" + encodeURIComponent(bodyLines);
        if (fallbackBox) {
          fallbackBox.classList.remove("hidden");
          fallbackBox.innerHTML =
            '<p class="text-sm text-muted">Online submission is not connected yet. Your details are ready — send them by email instead:</p>' +
            '<a href="' + mailto + '" class="mt-3 inline-block text-sm font-semibold text-accent hover:text-accent">Open your email app →</a>';
        }
        setStatus("Form validated. Use the email link above to send your inquiry.", "info");
      } else {
        if (fallbackBox) {
          fallbackBox.classList.remove("hidden");
          fallbackBox.innerHTML =
            '<p class="text-sm text-muted">Online submission is not connected yet and no business email is configured. Please check back soon — we will not pretend your message was sent.</p>';
        }
        setStatus("Submission unavailable — see the notice above.", "error");
      }
      return;
    }

    // web3forms mode: POST and report the REAL response.
    const payload = window.FormLogic.buildSubmission(data, CONFIG.form.accessKey);
    setStatus("Sending your inquiry…", "info");
    fetch(CONFIG.form.endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(payload)
    })
      .then((res) =>
        res
          .json()
          .catch(() => ({}))
          .then((json) => ({ ok: res.ok, json }))
      )
      .then(({ ok, json }) => {
        if (ok && json.success) {
          setStatus("Thank you — your inquiry was sent. We'll review it and reply with a clear, honest assessment.", "success");
          form.reset();
        } else {
          setStatus(
            (json && json.message) || "Something went wrong while sending. Please try again, or reach out via the contact details below.",
            "error"
          );
        }
      })
      .catch(() => {
        setStatus("Network error — your message was not sent. Please try again.", "error");
      });
  });
}

function initReveal() {
  const targets = Array.from(document.querySelectorAll("[data-reveal]"));
  if (!targets.length) return;
  // Respect the user's motion preference: never hide anything, skip entirely.
  if (typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (!("IntersectionObserver" in window)) return;

  // Stagger siblings that reveal together (grid cards, list rows).
  const groups = new Map();
  for (const el of targets) {
    const parent = el.parentElement;
    if (!groups.has(parent)) groups.set(parent, []);
    groups.get(parent).push(el);
  }
  for (const list of groups.values()) {
    list.forEach((el, i) => {
      el.style.transitionDelay = `${Math.min(i * 60, 300)}ms`;
      el.classList.add("reveal");
    });
  }

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const el = entry.target;
        observer.unobserve(el);
        el.classList.add("is-visible");
        // Hand control back to the base styles (.card hover etc.) once done.
        el.addEventListener(
          "transitionend",
          () => {
            el.classList.remove("reveal", "is-visible");
            el.style.transitionDelay = "";
          },
          { once: true }
        );
      }
    },
    { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
  );

  for (const el of targets) observer.observe(el);
}

document.addEventListener("DOMContentLoaded", () => {
  initNav();
  initYear();
  initFooter();
  initContactForm();
  initReveal();
});
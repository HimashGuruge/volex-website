/**
 * NEXORA — contact form pure logic (Task 10).
 * No DOM access here: every function is pure and unit-tested
 * (tests/form.test.mjs). DOM wiring lives in js/app.js → initContactForm().
 *
 * Dual export: module.exports for Node tests, window.FormLogic for the browser.
 */
(function () {
  "use strict";

  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  /**
   * validateForm(data) -> { valid: boolean, errors: {field: string} }
   * Required: name, email, whatsapp, industry, services (non-empty array).
   * Optional: business, goals, message.
   */
  function validateForm(data) {
    var d = data || {};
    var errors = {};

    if (!d.name || !String(d.name).trim()) {
      errors.name = "Please enter your full name.";
    }

    if (!d.email || !String(d.email).trim()) {
      errors.email = "Please enter your email address.";
    } else if (!EMAIL_RE.test(String(d.email).trim())) {
      errors.email = "Please enter a valid email address (e.g. name@example.com).";
    }

    var whatsapp = String(d.whatsapp || "").trim();
    var digits = whatsapp.replace(/[^\d]/g, "");
    if (!whatsapp) {
      errors.whatsapp = "Please enter your WhatsApp number.";
    } else if (digits.length < 7 || digits.length > 15) {
      errors.whatsapp = "Please enter a valid WhatsApp number (7–15 digits, e.g. +94 77 123 4567).";
    }

    if (!d.industry) {
      errors.industry = "Please select your industry.";
    }

    if (!Array.isArray(d.services) || d.services.length === 0) {
      errors.services = "Please select at least one service.";
    }

    return { valid: Object.keys(errors).length === 0, errors: errors };
  }

  /**
   * buildSubmission(data, accessKey) -> Web3Forms payload object.
   * Maps form fields to the payload keys Web3Forms expects.
   */
  function buildSubmission(data, accessKey) {
    var d = data || {};
    var services = Array.isArray(d.services) ? d.services.join(", ") : String(d.services || "");
    var name = String(d.name || "").trim();
    var email = String(d.email || "").trim();

    return {
      access_key: accessKey || "",
      subject: "New consultation request" + (d.business ? " — " + String(d.business).trim() : ""),
      name: name,
      business: String(d.business || "").trim(),
      email: email,
      whatsapp: String(d.whatsapp || "").trim(),
      industry: String(d.industry || ""),
      services: services,
      goals: String(d.goals || "").trim(),
      message: String(d.message || "").trim(),
      from_email: email,
      from_name: name
    };
  }

  /**
   * submissionMode(cfg?) -> "web3forms" | "mailto-fallback"
   * Uses the passed config, or the global CONFIG when available.
   * Empty/missing access key ⇒ honest fallback, never a fake "sent".
   */
  function submissionMode(cfg) {
    // Classic-script `const CONFIG` is a global *lexical* binding, not a
    // globalThis property (review C1) — check the bare binding first.
    var c =
      cfg ||
      (typeof CONFIG !== "undefined" ? CONFIG : null) ||
      (typeof globalThis !== "undefined" && globalThis.CONFIG) ||
      null;
    var key = c && c.form && c.form.accessKey;
    return key && String(key).trim() !== "" ? "web3forms" : "mailto-fallback";
  }

  var api = {
    validateForm: validateForm,
    buildSubmission: buildSubmission,
    submissionMode: submissionMode
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
  if (typeof window !== "undefined") {
    window.FormLogic = api;
  }
})();
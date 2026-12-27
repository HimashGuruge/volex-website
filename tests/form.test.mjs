/**
 * NEXORA — contact form pure-logic tests (Task 10, TDD).
 * Loads js/form-logic.js through its CommonJS dual export.
 * Run: node --test tests/form.test.mjs
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import vm from "node:vm";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(import.meta.url);
const { validateForm, buildSubmission, submissionMode } = require("../js/form-logic.js");

const validData = () => ({
  name: "Nimal Perera",
  business: "Perera Studio",
  email: "nimal@example.com",
  whatsapp: "+94 77 123 4567",
  industry: "photography",
  services: ["strategy", "social"],
  goals: "More confirmed bookings",
  message: "We want more wedding-season bookings."
});

// ── validateForm ──────────────────────────────────────────────────────

test("validateForm: complete valid object → valid:true, no errors", () => {
  const result = validateForm(validData());
  assert.equal(result.valid, true);
  assert.deepEqual(result.errors, {});
});

test("validateForm: empty name → errors.name, valid:false", () => {
  const data = { ...validData(), name: "" };
  const result = validateForm(data);
  assert.equal(result.valid, false);
  assert.ok(result.errors.name, "expected errors.name");
});

test("validateForm: missing name (undefined) → errors.name", () => {
  const data = validData();
  delete data.name;
  const result = validateForm(data);
  assert.equal(result.valid, false);
  assert.ok(result.errors.name);
});

test("validateForm: bad email → errors.email", () => {
  const data = { ...validData(), email: "not-an-email" };
  const result = validateForm(data);
  assert.equal(result.valid, false);
  assert.ok(result.errors.email);
});

test("validateForm: empty email → errors.email", () => {
  const data = { ...validData(), email: "" };
  const result = validateForm(data);
  assert.equal(result.valid, false);
  assert.ok(result.errors.email);
});

test("validateForm: bad whatsapp (too short / letters) → errors.whatsapp", () => {
  const data = { ...validData(), whatsapp: "abc" };
  const result = validateForm(data);
  assert.equal(result.valid, false);
  assert.ok(result.errors.whatsapp);
});

test("validateForm: empty whatsapp → errors.whatsapp", () => {
  const data = { ...validData(), whatsapp: "" };
  const result = validateForm(data);
  assert.equal(result.valid, false);
  assert.ok(result.errors.whatsapp);
});

test("validateForm: no services selected → errors.services", () => {
  const data = { ...validData(), services: [] };
  const result = validateForm(data);
  assert.equal(result.valid, false);
  assert.ok(result.errors.services);
});

test("validateForm: missing industry → errors.industry", () => {
  const data = { ...validData(), industry: "" };
  const result = validateForm(data);
  assert.equal(result.valid, false);
  assert.ok(result.errors.industry);
});

test("validateForm: optional fields may be empty without errors", () => {
  const data = { ...validData(), business: "", goals: "", message: "" };
  const result = validateForm(data);
  assert.equal(result.valid, true);
  assert.deepEqual(result.errors, {});
});

// ── buildSubmission ───────────────────────────────────────────────────

test("buildSubmission: payload contains access_key, subject, and field keys", () => {
  const payload = buildSubmission(validData(), "TEST-ACCESS-KEY");
  assert.equal(payload.access_key, "TEST-ACCESS-KEY");
  assert.ok(typeof payload.subject === "string" && payload.subject.length > 0);
  assert.equal(payload.name, "Nimal Perera");
  assert.equal(payload.email, "nimal@example.com");
  assert.equal(payload.whatsapp, "+94 77 123 4567");
  assert.equal(payload.industry, "photography");
  assert.ok("services" in payload);
  assert.ok("business" in payload);
  assert.ok("goals" in payload);
  assert.ok("message" in payload);
  assert.equal(payload.from_email, "nimal@example.com");
  assert.equal(payload.from_name, "Nimal Perera");
});

test("buildSubmission: services array is joined into a readable string", () => {
  const payload = buildSubmission(validData(), "KEY");
  assert.equal(typeof payload.services, "string");
  assert.ok(payload.services.includes("strategy"));
  assert.ok(payload.services.includes("social"));
});

// ── submissionMode (honest fallback — Review Focus #3) ────────────────

test("submissionMode: empty accessKey → 'mailto-fallback' (never pretend success)", () => {
  const mode = submissionMode({ form: { accessKey: "" } });
  assert.equal(mode, "mailto-fallback");
});

test("submissionMode: accessKey set → 'web3forms'", () => {
  const mode = submissionMode({ form: { accessKey: "abc123" } });
  assert.equal(mode, "web3forms");
});

test("submissionMode: missing form config → 'mailto-fallback'", () => {
  const mode = submissionMode({});
  assert.equal(mode, "mailto-fallback");
});

// ── Browser classic-script semantics (review C1 regression) ───────────
// config.js declares `const CONFIG` at the top level of a classic script.
// That creates a global *lexical* binding — NOT a globalThis property.
// A no-arg submissionMode() must still see it in the browser, or the
// Web3Forms path silently dies on launch day (reviewer finding C1).

test("browser semantics: no-arg submissionMode() sees top-level const CONFIG (lexical binding)", () => {
  const ctx = vm.createContext({ window: {} });
  vm.runInContext(readFileSync(join(root, "js", "config.js"), "utf8"), ctx);
  vm.runInContext(readFileSync(join(root, "js", "form-logic.js"), "utf8"), ctx);
  // Simulate launch day: a real access key is configured.
  vm.runInContext("CONFIG.form.accessKey = 'launch-key'", ctx);
  const mode = vm.runInContext("window.FormLogic.submissionMode()", ctx);
  assert.equal(mode, "web3forms");
});
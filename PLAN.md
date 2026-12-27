# NEXORA Website — Implementation Plan

> **Historical record:** this is the original NEXORA-era build plan, kept as built. The brand is now **VOLEX** — current work lives in `docs/superpowers/plans/2026-12-27-volex-rebrand.md`.

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build an 8-page premium static marketing website for NEXORA (AI-powered growth & creative company) with Tailwind CSS, a real Web3Forms contact form, and complete technical SEO — no invented business data.

**Architecture:** Multi-page static HTML (one file per route) styled with Tailwind CSS compiled by the CLI into a single static `css/output.css`. Shared header/footer markup duplicated per page (works without JS). Small vanilla JS for nav toggle, scroll reveal, and contact-form behavior — pure form logic isolated in `js/form-logic.js` (unit-testable via dual export), DOM wiring in `js/app.js`. Brand/contact/form config isolated in `js/config.js`. A dependency-free Node verification script (`tests/verify.mjs`) checks structure across all pages.

**Tech Stack:** HTML5, Tailwind CSS v4 (CLI-compiled, `@theme` tokens), vanilla JavaScript (ES modules-free, plain scripts), Google Fonts (Space Grotesk + Inter), Web3Forms (form service), Node built-ins only for tests/verification (no npm dependencies shipped).

**Spec:** `SPEC.md` (authoritative content) and `DESIGN.md` (design decisions) in this folder. The plan argues from both; executors read both.

## Global Constraints

- **Static only:** no server-side runtime, no backend, no database. Deployed site = HTML + compiled CSS + vanilla JS.
- **Tailwind via CLI build** (`npx @tailwindcss/cli`), NOT the browser Play CDN. Output is a static `css/output.css`.
- **No npm dependencies shipped.** Tests/verification use Node built-ins only (`node:test`, `node:fs`).
- **Never invent business data:** no fake results, testimonials, prices, client names, history, awards, or statistics. Copy comes from `SPEC.md`.
- **No fake success states:** the contact form must reflect the real submission result; future products (portal, dashboard, AI audit, AI assistant) are marked "Planned / Roadmap", never presented as live.
- **Brand name "NEXORA" is provisional** and must stay configurable via `js/config.js`.
- **Advertising budget ≠ agency revenue** wherever pricing/packages are mentioned.
- **Responsive + accessible:** mobile-first, WCAG AA contrast, keyboard navigation, `prefers-reduced-motion` respected.
- **English only** for now; keep content separable for future i18n.
- Plan location: workspace root `PLAN.md` (matches the user's existing DESIGN.md/SPEC.md convention; overrides the skill's `docs/superpowers/plans/` default).

## Review Focus

These are the failure modes most likely to bite a real visitor that no single page-task's happy-path check covers. Each is pinned to a test in the owning task.

1. **Small-screen visitor** — nav must collapse to a working mobile menu; content must reflow without overflow. → Pinned in Task 2 (nav toggle test) and Task 13 (responsive check).
2. **Visitor submits the form with missing/invalid fields** — must show inline errors and NOT report success. → Pinned in Task 10 (validation unit tests).
3. **Form service key not configured yet** — must show an honest fallback (reveal business email / mailto), never a fake "sent". → Pinned in Task 10 (fallback test).
4. **JavaScript disabled visitor** — header/footer/nav links and page content must still be usable; the form must degrade to a non-JS path (mailto), not silently fail. → Pinned in Task 2 (static nav) and Task 10 (no-JS form fallback).
5. **Motion-sensitive visitor (`prefers-reduced-motion`)** — scroll-reveal/animations must be disabled. → Pinned in Task 12 (reduced-motion check).

---

## File Structure

```
New folder/
  index.html            Home
  about.html            About
  services.html         Services (7 services)
  industries.html       Industries (6 engines)
  growth-os.html        GROWTH OS + SIGNAL → SALE (flagship)
  case-studies.html     Case study system (honest "pending" states)
  insights.html         Insights landing (categories; no articles yet)
  contact.html          Contact (real form)
  css/
    input.css           Tailwind source: @import, @theme tokens, @layer components
    output.css          Compiled static CSS (linked by every page)  [generated]
  js/
    config.js           Brand, contact, form service, domain, analytics placeholder
    form-logic.js       Pure form logic: validateForm, buildSubmission, submissionMode (dual export: window + module.exports)
    app.js              Nav toggle, scroll reveal, year, contact-form DOM wiring
  assets/img/
    logo.svg            Wordmark + geometric mark
    favicon.svg
    og-image.png        Branded placeholder (configurable)
  robots.txt            [generated]
  sitemap.xml           [generated]
  tests/
    verify.mjs          Structural checks across all pages (node:test, no deps)
  DESIGN.md  SPEC.md  PLAN.md
```

**Responsibilities:**
- `css/input.css` — single source of design tokens + reusable component classes. Never hand-edit `output.css`.
- `js/config.js` — all mutable brand/contact/domain/form values in one place. Pages read it for dynamic bits (footer year, contact links).
- `js/form-logic.js` — pure form logic (`validateForm`, `buildSubmission`, `submissionMode`), dual-exported (`module.exports` for Node tests, `window.FormLogic` for the browser) so it is unit-testable without a DOM.
- `js/app.js` — all interactive behavior and DOM wiring; classic script that reads `CONFIG` and `window.FormLogic`.
- `tests/verify.mjs` — the structural test harness; fails until pages satisfy the contract.

---

## Design Tokens & Shared Components (pinned values)

Define in `css/input.css` via `@theme` (Tailwind v4) so utilities like `bg-obsidian`, `text-lime`, `font-display` exist.

```css
@import "tailwindcss";

@theme {
  --color-obsidian:   #0B0B0D;   /* base background */
  --color-obsidian-2: #16161A;   /* elevated surfaces / cards */
  --color-silver:     #B8BBBF;   /* secondary text */
  --color-silver-dim: #7E8286;   /* muted text */
  --color-white:      #FFFFFF;   /* primary text on dark */
  --color-lime:       #C9F227;   /* electric lime accent */
  --color-lime-600:   #A8D116;   /* hover / pressed */
  --font-display: "Space Grotesk", ui-sans-serif, system-ui, sans-serif;
  --font-body:    "Inter", ui-sans-serif, system-ui, sans-serif;
}
```

Reusable component classes (in `@layer components`) — used by every page:
- `.btn-primary` — lime bg, obsidian text, hover `lime-600`, focus-visible ring.
- `.btn-ghost` — transparent, silver border/text, hover lime.
- `.card` — `obsidian-2` surface, subtle border `white/10`, rounded.
- `.badge` — small pill; variants `.badge-planned` (silver) and `.badge-pilot` (lime outline).
- `.section-title` — display font, tight tracking.
- `.stage` — SIGNAL→SALE stage block (number, title, list).

**Canonical header** (duplicated in every page; nav links to all 8 pages; mobile menu toggled by `#nav-toggle`):

```html
<header class="sticky top-0 z-50 bg-obsidian/90 backdrop-blur border-b border-white/10">
  <nav class="mx-auto max-w-7xl px-6 h-16 flex items-center justify-between" aria-label="Main">
    <a href="index.html" class="font-display text-xl font-bold tracking-tight text-white">NEXORA</a>
    <ul class="hidden md:flex items-center gap-7 text-sm text-silver">
      <li><a class="hover:text-lime" href="index.html">Home</a></li>
      <li><a class="hover:text-lime" href="about.html">About</a></li>
      <li><a class="hover:text-lime" href="services.html">Services</a></li>
      <li><a class="hover:text-lime" href="industries.html">Industries</a></li>
      <li><a class="hover:text-lime" href="growth-os.html">Growth OS</a></li>
      <li><a class="hover:text-lime" href="case-studies.html">Case Studies</a></li>
      <li><a class="hover:text-lime" href="insights.html">Insights</a></li>
    </ul>
    <a href="contact.html" class="btn-primary hidden md:inline-block">Get a Consultation</a>
    <button id="nav-toggle" class="md:hidden text-white" aria-expanded="false" aria-controls="mobile-menu" aria-label="Open menu">
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 7h16M4 12h16M4 17h16"/></svg>
    </button>
  </nav>
  <div id="mobile-menu" class="hidden md:hidden border-t border-white/10 bg-obsidian">
    <ul class="px-6 py-4 flex flex-col gap-3 text-silver">
      <li><a href="index.html">Home</a></li><li><a href="about.html">About</a></li>
      <li><a href="services.html">Services</a></li><li><a href="industries.html">Industries</a></li>
      <li><a href="growth-os.html">Growth OS</a></li><li><a href="case-studies.html">Case Studies</a></li>
      <li><a href="insights.html">Insights</a></li><li><a class="text-lime" href="contact.html">Get a Consultation</a></li>
    </ul>
  </div>
</header>
```

**Canonical footer** (duplicated in every page): brand + tagline, quick links, services links, contact (email/WhatsApp/social from `config.js`), copyright with JS-filled year (`#year`).

**`js/config.js` shape:**

```js
const CONFIG = {
  brand: { name: "NEXORA", tagline: "We Don't Just Market. We Engineer Growth." },
  contact: { email: "", whatsapp: "", social: { facebook: "", instagram: "", linkedin: "", tiktok: "" } },
  form: { service: "web3forms", endpoint: "https://api.web3forms.com/submit", accessKey: "" },
  domain: "",          // base URL for canonical/sitemap/OG; set before launch
  analytics: null      // placeholder; GA4 or privacy counter added later
};
```

**`js/form-logic.js` pure functions (unit-tested in Task 10):**
- `validateForm(data) -> { valid: boolean, errors: {field: string} }` — `data` has `name, business, email, whatsapp, industry, services[], goals, message`. Required: `name, email, whatsapp, industry, services`. Email/phone format checked.
- `buildSubmission(data) -> object` — maps form fields to a Web3Forms payload (`access_key`, `subject`, field keys, `from_email`, `from_name`).
- DOM wiring (`initNav`, `initContactForm`, `initScrollReveal`, `initYear`) lives in `js/app.js` and calls these via `window`; kept separate so logic is testable without a DOM.
- Dual-export pattern in `form-logic.js`: `if (typeof module !== "undefined") module.exports = { ... }; if (typeof window !== "undefined") window.FormLogic = { ... };`

**Build command (run from workspace root):**
`npx -y @tailwindcss/cli -i css/input.css -o css/output.css`

**Verification command:** `node --test tests/verify.mjs`

---

### Task 1: Project Setup, Tailwind Pipeline & Test Harness

**Files:**
- Create: `css/input.css`, `js/config.js`, `tests/verify.mjs`, `assets/img/logo.svg`, `assets/img/favicon.svg`
- Generate: `css/output.css`
- Create: `.gitignore`

**Interfaces:**
- Produces: design tokens (above), `CONFIG` object, `verify.mjs` harness, Tailwind build command.

- [ ] **Step 1: Init git + folder structure** (flagged: skip if user declines git)

Run: `git init` ; create `css/`, `js/`, `assets/img/`, `tests/`. Create `.gitignore` (ignore nothing shipped; optionally `node_modules/` if ever added).

- [ ] **Step 2: Write `css/input.css`** with the `@theme` tokens and `@layer components` classes exactly as pinned above. Add `@source` directives if needed so the CLI scans `*.html` and `js/*.js`.

- [ ] **Step 3: Write `js/config.js`** with the `CONFIG` shape above (empty contact/domain values are fine — they are pre-launch placeholders).

- [ ] **Step 4: Create `assets/img/logo.svg` + `favicon.svg`** — simple geometric mark + "NEXORA" wordmark (no invented logo history).

- [ ] **Step 5: Write `tests/verify.mjs`** (node:test, no deps). It reads every `*.html` at root and asserts: file exists; has `<title>`; has `meta[name=description]`; has exactly one `<h1>`; has `link[rel=canonical]`; has OG tags; all internal `href="*.html"` targets exist on disk; `css/output.css` exists. `robots.txt`/`sitemap.xml` checks are added in Task 11 (staged — they don't exist yet). **This test FAILS initially** (no pages yet) — that is the point.

- [ ] **Step 6: Run the Tailwind build**

Run: `npx -y @tailwindcss/cli -i css/input.css -o css/output.css`
Expected: `css/output.css` created; contains the theme colors (grep for `#C9F227` or `lime`).

- [ ] **Step 7: Run verification to confirm it fails for the right reason**

Run: `node --test tests/verify.mjs`
Expected: FAIL — "no HTML pages / missing output". Confirms the harness works.

- [ ] **Step 8: Commit**

```bash
git add -A
git commit -m "chore: project setup, Tailwind pipeline, config, verification harness"
```

---

### Task 2: Shared Layout — Header, Footer, Nav JS, Base Shell

**Files:**
- Create: `index.html` (minimal shell with canonical header/footer, used to validate the layout)
- Modify: `js/app.js` (add `initNav`, `initYear`)

**Interfaces:**
- Consumes: `CONFIG` (footer contact/year), canonical header/footer markup.
- Produces: `initNav()` (mobile toggle), `initYear()` (footer year); the canonical header/footer that all page tasks reuse.

- [ ] **Step 1: Add `initNav()` and `initYear()` to `js/app.js`**

`initNav()`: toggles `#mobile-menu` hidden class on `#nav-toggle` click; flips `aria-expanded`; closes on link click / Escape. `initYear()`: sets `#year` textContent to current year. Both guard against missing elements.

- [ ] **Step 2: Build minimal `index.html`** — full `<head>` (charset, viewport, title, description, canonical, OG, Google Fonts preconnect + Space Grotesk/Inter, `css/output.css`, `favicon.svg`), canonical header, a placeholder `<main>` with one `<h1>`, canonical footer, `<script src="js/config.js"></script><script src="js/app.js"></script>` (defer).

- [ ] **Step 3: Rebuild Tailwind** so header/footer/component classes are in `output.css`.

Run: `npx -y @tailwindcss/cli -i css/input.css -o css/output.css`

- [ ] **Step 4: Verify layout renders + nav works (mobile)**

Open `index.html` in a browser (or serve via `npx -y serve`). Check: header sticky; desktop nav shows 7 links + CTA; at mobile width the hamburger appears, clicking toggles `#mobile-menu`, `aria-expanded` flips; footer year is filled. **Review Focus #1 (small screen) + #4 (static nav present without JS).**

- [ ] **Step 5: Commit**

```bash
git add index.html js/app.js css/output.css
git commit -m "feat: shared header/footer layout + nav toggle"
```

---

### Task 3–9: Content Pages (Home, About, Services, Industries, Growth OS, Case Studies, Insights)

Each page task follows the **same step pattern** (substituting the page's sections from `SPEC.md`). They are listed individually below; keep copy strictly from `SPEC.md` — no invention.

**Shared per-page pattern:**
- **Files:** Create `/<page>.html`.
- **Interfaces:** Consumes canonical header/footer (Task 2), component classes (Task 1), `CONFIG`.
- **Steps:**
  1. Write `<head>`: unique `<title>`, meta description, canonical (`CONFIG.domain` + path), OG/Twitter tags; fonts + `output.css`.
  2. Write `<main>` sections using the page's section list (below) with Tailwind + component classes; one `<h1>`, logical `<h2>`/`<h3>`.
  3. Reuse canonical header/footer; add page to nav (already present).
  4. Rebuild Tailwind.
  5. Verify: `node --test tests/verify.mjs` passes for this page; open in browser; check responsive (mobile + desktop) and no console errors.
  6. Commit: `git add <page>.html css/output.css && git commit -m "feat: <page> page"`.

**Page section lists (from SPEC.md):**

- **Task 3 — `index.html` (Home):** hero (tagline + headline + CTA), intro, "what makes us different", GROWTH OS summary, SIGNAL→SALE 5 stages (`.stage`), services overview (7 cards), industries overview (6 cards), process (9 steps), technology/innovation, pilot highlights (`.badge-pilot` "in progress", no results), case-studies teaser (pending), consultation CTA. *(Replaces Task 2's placeholder `<main>`.)*
- **Task 4 — `about.html`:** company story (founding intent only — no invented history), mission, vision, core values (8), business philosophy, approach to growth, future direction.
- **Task 5 — `services.html`:** 7 services; each: what it is, why needed, problems solved, how delivered, benefits, CTA.
- **Task 6 — `industries.html`:** 6 engines; each: challenges, customer needs, opportunities, solutions, outcomes.
- **Task 7 — `growth-os.html` (flagship):** GROWTH OS explanation, SIGNAL→SALE 5 connected stages, business problems solved, industry applications, use cases.
- **Task 8 — `case-studies.html`:** reusable case-study structure (client, industry, challenge, objectives, strategy, execution, leads, orders, revenue, performance, learnings) with honest "awaiting real data" states for the 2 pilots; distinguish verified vs estimated vs target. No fake results.
- **Task 9 — `insights.html`:** category cards (digital marketing, AI, business growth, social trends, automation, industry insights); note articles are coming; no fake articles.

- [ ] **Step (each task): Build, verify (`node --test tests/verify.mjs`), browser-check responsive + console, commit.**

---

### Task 10: Contact Page + Real Form (Web3Forms)

**Files:**
- Create: `contact.html`, `js/form-logic.js`, `tests/form.test.mjs`
- Modify: `js/app.js` (add `initContactForm` DOM wiring)

**Interfaces:**
- Consumes: `CONFIG.form` (endpoint, accessKey), `CONFIG.contact.email`.
- Produces: `validateForm(data)`, `buildSubmission(data)` (pure, tested); `initContactForm()` (DOM wiring).

- [ ] **Step 1: Write failing tests `tests/form.test.mjs`** (node:test, loads the pure functions from `js/form-logic.js` via its CommonJS dual export). Assert:
  - `validateForm` returns `valid:false` with `errors.name` when name empty; `errors.email` on bad email; `errors.whatsapp` on bad phone; `errors.services` when none selected; `valid:true` on a complete valid object. *(Review Focus #2.)*
  - `buildSubmission` returns an object containing `access_key`, `subject`, and the field keys.
  - Fallback: when `CONFIG.form.accessKey === ""`, the submit path must NOT pretend success — it reveals the email/mailto. *(Review Focus #3 — assert via a `submissionMode()` helper returning `"web3forms" | "mailto-fallback"`.)*

- [ ] **Step 2: Run tests to verify they fail**

Run: `node --test tests/form.test.mjs` → FAIL (functions not defined).

- [ ] **Step 3: Implement `validateForm`, `buildSubmission`, `submissionMode`** as pure functions in `js/form-logic.js` (dual export: `module.exports` for Node tests + `window.FormLogic` for the browser). Load it in `contact.html` with `<script src="js/form-logic.js"></script>` before `app.js`. Then `initContactForm()` in `app.js`: on submit, prevent default, run `validateForm`, render inline errors (`aria-live`), and if valid + key set, POST to `CONFIG.form.endpoint` via `fetch` and show success/error from the **real** response; if no key, show the honest mailto fallback. **No-JS path:** the form's `action`/`method` degrades to a mailto or the fallback notice (Review Focus #4).

- [ ] **Step 4: Build `contact.html`** — fields exactly per DESIGN.md §9 (full name*, business name, email*, WhatsApp number*, industry select [6 + other], required services multi-select [7], business goals, message), labels bound to inputs, inline error containers, submit button. Include canonical header/footer + `<head>` meta.

- [ ] **Step 5: Run tests to verify they pass**

Run: `node --test tests/form.test.mjs` → PASS.

- [ ] **Step 6: Rebuild Tailwind; browser-test**

Open `contact.html`. Submit empty → inline errors, no success. Submit valid with empty key → honest fallback (email revealed), no fake "sent". (Real delivery test happens after the user supplies a Web3Forms key — pre-launch.)

- [ ] **Step 7: Commit**

```bash
git add contact.html js/form-logic.js js/app.js tests/form.test.mjs css/output.css
git commit -m "feat: contact page + validated Web3Forms submission with honest fallback"
```

---

### Task 11: Site-wide SEO Artifacts

**Files:**
- Create: `robots.txt`, `sitemap.xml`
- Modify: every `*.html` (add JSON-LD where specified)

**Interfaces:**
- Consumes: `CONFIG.domain`, page list.
- Produces: `robots.txt`, `sitemap.xml`, JSON-LD blocks.

- [ ] **Step 1: Write `robots.txt`** (allow all; sitemap line using `CONFIG.domain`).
- [ ] **Step 2: Write `sitemap.xml`** listing all 8 pages with `CONFIG.domain` base URLs.
- [ ] **Step 3: Add JSON-LD** — `Organization` (site-wide, in every page's head), `WebSite` (home), `BreadcrumbList` (inner pages), `ContactPage` (contact). Use `SPEC.md` facts only.
- [ ] **Step 4: Run verification** — `node --test tests/verify.mjs` (now checks robots/sitemap exist + per-page meta). Expected: PASS.
- [ ] **Step 5: Commit**

```bash
git add robots.txt sitemap.xml *.html
git commit -m "feat: SEO artifacts (sitemap, robots, JSON-LD)"
```

---

### Task 12: Performance & Accessibility Pass

**Files:** Modify `css/input.css`, `*.html`, `js/app.js` as needed.

- [ ] **Step 1: Accessibility** — verify keyboard nav (tab through nav + form), visible focus states, `aria-live` on form errors, labels bound, skip-link present. Check WCAG AA contrast for lime-on-obsidian and white-on-obsidian; adjust `--color-lime` if it fails. *(Review Focus #5 is next step.)*
- [ ] **Step 2: Reduced motion** — ensure `initScrollReveal` and any transitions are disabled under `prefers-reduced-motion: reduce`. Add a CSS media query guard. Verify by emulating the setting in devtools.
- [ ] **Step 3: Performance** — confirm `output.css` is the only stylesheet; JS deferred; fonts `preconnect` + `display=swap`; SVGs optimized; no render-blocking external scripts (no CDN).
- [ ] **Step 4: Rebuild Tailwind; run `node --test tests/verify.mjs`; commit**

```bash
git add -A && git commit -m "feat: accessibility, reduced-motion, performance pass"
```

---

### Task 13: Final Review & Full Verification

**Files:** none (verification only) unless bugs found.

- [ ] **Step 1: Full link check** — crawl every internal link across all 8 pages (verify.mjs + manual click-through). No 404s.
- [ ] **Step 2: Console check** — open every page; zero JS console errors.
- [ ] **Step 3: Responsive check** — at mobile (375px), tablet (768px), desktop (1440px): nav, grids, forms reflow without overflow. *(Review Focus #1.)*
- [ ] **Step 4: Content integrity audit** — grep for any invented data (prices, fake results, testimonials, "guaranteed"). Confirm pilots marked "in progress", future products marked "Planned". Confirm ad-budget ≠ revenue wording.
- [ ] **Step 5: Run full test suite** — `node --test tests/` → all PASS.
- [ ] **Step 6: Lighthouse (optional but recommended)** — run in devtools; aim for strong Performance/Accessibility/Best Practices/SEO.
- [ ] **Step 7: Completion report** — summarize what was built, files, tests/results, and remaining pre-launch items (Web3Forms key, domain, email, social, WhatsApp number). Commit any final fixes.

---

## Self-Review Notes

- **Spec coverage:** every SPEC.md website requirement (8 pages, 7 services, 6 industries, GROWTH OS, case studies, insights, contact form, SEO, future-product honesty) maps to a task. Roadmap/tools/team (SPEC §13–15) are business context, not website features — intentionally not built.
- **Step scan:** page tasks share one pattern (no duplicated transcripts); copy is referenced to SPEC.md, not transcribed.
- **Type consistency:** `validateForm`/`buildSubmission`/`submissionMode` names are consistent between Task 10 tests and implementation; `CONFIG` shape consistent across tasks.
- **Review Focus:** all 5 failure modes pinned to tests in Tasks 2, 10, 12, 13.
- **Proportion:** plan references SPEC.md for copy rather than reproducing it; no full HTML/CSS transcripts.
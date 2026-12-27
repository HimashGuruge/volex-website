# VOLEX — Website Design Doc

**Date:** 2026-12-27
**Status:** Draft — pending builder review + user approval
**Built at:** workspace root `C:\Users\Himash Guruge\Desktop\New folder`

---

## 1. Intent & Why

VOLEX is the brand for an **AI-powered growth & creative company** starting from Sri Lanka with international ambition. The website is its public face. It must communicate positioning *beyond a generic agency* — connected business growth systems (**GROWTH OS**, **SIGNAL → SALE**) — and turn visitors into real inquiries.

**Copy source:** `SPEC.md` (this folder) — the user's master prompt, persisted as the authoritative content file. All named content (7 services, 5 SIGNAL→SALE stages, 8 values, 9-step process, 6 industry engines, mission/vision, packages, pilot info) lives there. The builder writes polished website copy strictly from `SPEC.md`.

**Hard rule (SPEC.md §16):** no invented business data. No fake results, testimonials, prices, client names, history, or awards. The two pilot opportunities (photography studio, beauty salon) are real but have **no results yet** — they must be presented honestly as "in progress."

## 2. Goals

1. Eight-page static website: Home, About, Services, Industries, Growth OS, Case Studies, Insights, Contact.
2. Premium, distinctive visual identity — not a generic agency template.
3. Fully responsive (mobile-first), accessible, fast.
4. Complete technical SEO (meta, Open Graph, canonical, sitemap, robots, JSON-LD, semantic HTML).
5. A **real** contact form: validated, submits via WhatsApp (see §9).
6. Brand configurable in one file (name settled as VOLEX but kept configurable; tagline, contact details, colors as theme tokens).
7. Clear separation of **implemented** vs **planned** features. Future products (portal, dashboard, AI audit, AI assistant) are marked "Planned / Roadmap" — never faked.

## 3. Non-Goals (this build)

- Client portal, live dashboard, AI audit tool, AI customer assistant — future products; notes only.
- Blog articles — the Insights page shows structure/categories; no articles yet (do not invent content).
- Backend, database, server-side logic.
- Sinhala or other languages — English only; structure keeps content separable for future i18n.
- E-commerce, payments, checkout.

## 4. Anti-Goals

- Generic digital-agency template look.
- Fake success messages or non-functional buttons.
- Guaranteed sales/revenue promises.
- Excessive gradients, glassmorphism, clutter, random stock photos, marketing clichés.
- Inventing prices, results, testimonials, or history.

## 5. Constraints

- **Static HTML + Tailwind CSS** (user decisions, 2026-12-27). No server-side runtime.
- **Tailwind via CLI build** (not the browser Play CDN, which Tailwind marks dev-only / not for production). The CLI compiles a static `output.css`; pages link to it. Node v26 is available on the machine.
- Avoid unnecessary dependencies (user rule). Build tooling is dev-time only; the deployed site is pure static HTML + CSS + small vanilla JS.
- Hosts anywhere (any static host). Domain unknown → canonical URLs and sitemap use a configurable base URL placeholder, set before launch.
- WhatsApp number, email, social links unknown → config placeholders, filled before launch.
- Windows 11 dev environment; target modern browsers.

## 6. Approaches

**Chosen: multi-page static HTML + Tailwind (compiled) + small vanilla JS + one config file.**
- One HTML page per route; shared compiled `css/output.css`; `js/app.js` + `js/config.js`.
- Why: zero runtime dependencies, instant loads, full SEO control, hosts anywhere, matches the proven subwave-site pattern the user already uses. Tailwind gives a consistent design system without hand-writing all CSS.

**Rejected:**
- *Next.js / Astro / framework:* adds a build step + node_modules and runtime, contradicts "static HTML, avoid unnecessary dependencies."
- *Single-page app:* poor SEO for 8 content-heavy pages, complex client routing, overkill.
- *Tailwind Play CDN:* explicitly dev-only, not for production; runtime script hurts performance/SEO.

## 7. Design System (builder's calls — correctable)

- **Palette:** Obsidian black (base), titanium silver (secondary), pure white (text), **electric lime** accent. *Call: lime over ice blue — distinctive and premium; ice blue is the generic SaaS look the spec says to avoid.* Exact values defined as Tailwind theme tokens (`@theme`), e.g. lime in the `#C8F031` range; all as CSS variables.
- **Typography:** Space Grotesk (headings, wordmark) + Inter (body), loaded via Google Fonts with `preconnect` + `display=swap`. *Call.*
- **Logo:** text wordmark "VOLEX" + a simple geometric SVG mark (configurable). *Call — no invented logo history.*
- **Theme:** dark-first (obsidian) with light contrast sections; strong hierarchy, generous whitespace.
- **Motion:** subtle scroll-reveal + hover states; respects `prefers-reduced-motion`.
- **Components:** nav, footer, hero, section headers, cards (service / industry / package), SIGNAL→SALE stage timeline, form, badges ("Planned", "Pilot in progress"), CTA blocks.

## 8. Site Structure

```
index.html            Home
about.html            About
services.html         Services (7 services, detailed)
industries.html       Industries (6 growth engines)
growth-os.html        GROWTH OS + SIGNAL → SALE (flagship page)
case-studies.html     Case study system (template + honest "pending" states)
insights.html         Insights landing (categories; no articles yet)
contact.html          Contact (real form)
css/input.css         Tailwind source (@import "tailwindcss"; @theme {...}; custom layers)
css/output.css        Compiled static CSS (what HTML links to)
js/config.js          Brand name, tagline, WhatsApp/email/social, base URL
js/app.js             Nav toggle, form validation + WhatsApp submit, scroll reveal
assets/img/           SVG logo/mark, favicon, OG image placeholder (no fake photos)
robots.txt
sitemap.xml
DESIGN.md             (this doc)
PLAN.md               (implementation plan — next step)
```

### Per-page content (all from `SPEC.md`, no invention)

- **Home:** hero (tagline "We Don't Just Market. We Engineer Growth."), intro, what makes us different, GROWTH OS summary, SIGNAL→SALE 5 stages, services overview, industries overview, process (9 steps), technology/innovation, pilot highlights (honest "in progress"), case-studies teaser (pending), CTA.
- **About:** story (founding intent, no invented history), mission, vision, values (8), philosophy, approach, future direction.
- **Services:** 7 services, each with: what it is, why businesses need it, problems it solves, how we deliver it, benefits, CTA.
- **Industries:** 6 engines (Visual Booking, Beauty Client Retention, Smart Booking, Property Lead, Sales Automation, Student Enrollment), each with challenges, customer needs, opportunities, solutions, outcomes.
- **Growth OS:** flagship page — framework explanation, 5 connected stages, business problems solved, industry applications, use cases.
- **Case Studies:** reusable structure (client, industry, challenge, objectives, strategy, execution, leads, orders, revenue, performance, learnings) with clearly-marked placeholder/"awaiting real data" states for the 2 pilots. Distinguish verified vs estimated vs target.
- **Insights:** category cards (digital marketing, AI, business growth, social trends, automation, industry insights); note articles are coming. No fake articles.
- **Contact:** form (§9) + contact placeholders + consultation CTA.

## 9. Contact Form (form service → email)

- **Fields:** full name*, business name, email*, WhatsApp number*, industry* (select: 6 industries + other), required services* (multi-select: 7 services), business goals (textarea), message (textarea).
- **Validation:** client-side; required fields, email format, phone format; inline error messages; accessible (`aria-live`, bound labels).
- **Submission:** the form POSTs to a third-party form service — **Web3Forms** (access-key only, free plan; Formspree as the alternative). Submissions are delivered to the business email. The success/error state reflects the service's **real** response — no fake "sent" message.
- **Fallback:** if the service key is not configured, the form shows an honest notice and reveals the business email (mailto) so the visitor can still reach VOLEX. Never a silent fake success.
- **Config:** `config.formService` (endpoint + access key), `config.email`, `config.domain` in `js/config.js`. The user creates a free account and supplies the key before launch.

## 10. SEO & Performance

- Per-page `<title>`, meta description, canonical (config base URL), Open Graph + Twitter cards.
- JSON-LD: Organization (site-wide), WebSite, BreadcrumbList (inner pages), ContactPage (contact).
- Semantic HTML5, one `<h1>` per page, logical heading order, alt text, skip link.
- `robots.txt`, `sitemap.xml` (generated from the page list; base URL configurable).
- Tailwind compiled + purged CSS (small); deferred JS; optimized SVGs; no heavy libraries.
- Lighthouse-friendly: aim for strong Performance / Accessibility / Best Practices / SEO.
- **Analytics (builder-review decision):** none in the first build — keeps the site dependency-free and fast. `js/config.js` carries an `analytics` placeholder so GA4 or a privacy-friendly counter can be added later with one line. (User can override.)

## 11. Accessibility

- Keyboard-navigable nav and form; visible focus states.
- Color contrast: verify lime-on-black and white-on-black meet WCAG AA; adjust the lime shade if needed.
- `prefers-reduced-motion` disables scroll animations.
- Form errors announced via `aria-live`; labels bound to inputs.

## 12. Content Integrity Rules

- Pilot clients presented as "pilot projects in progress" — no leads, orders, revenue, or testimonials.
- Case studies: template + "awaiting real data" states; when real data arrives, mark verified vs estimated vs target.
- No prices anywhere (pricing decided later; custom proposals).
- No invented team, awards, years of experience, or international clients.
- Future products (portal, dashboard, AI audit, AI assistant) carry a "Planned / Roadmap" badge — never presented as live.
- Advertising budget ≠ agency revenue (stated where relevant).

## 13. What's Left to the Builder

- Exact color values, spacing scale, type scale, component styling (as Tailwind theme tokens).
- SVG logo/mark design and favicon.
- Scroll-reveal and micro-interaction implementation.
- WhatsApp message template formatting.
- OG image (simple branded placeholder, configurable).
- Build tooling detail: run Tailwind CLI via `npx` (cache) or a standalone binary to keep the project folder clean — decide at build time.

## 14. Open Items for the User (before launch, not blocking the build)

- Form service access key (sign up at Web3Forms / Formspree with the business email).
- WhatsApp number (optional — for contact-page display).
- Business email.
- Social links (Facebook, Instagram, LinkedIn, TikTok).
- Final domain (for canonical / sitemap / OG).
- Confirmation of the brand name "VOLEX" (settled 2026-12-27; configurable).
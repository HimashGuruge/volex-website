# VOLEX Rebrand + Minimal Clean Theme — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rename the brand NEXORA → VOLEX across the shipped site and flip the dark obsidian/lime theme to a minimal clean light theme, then republish.

**Architecture:** The site is 8 static HTML pages sharing one compiled Tailwind stylesheet (`css/output.css` from `css/input.css`) and small vanilla JS. The theme is token-driven (`@theme` in `input.css`) plus utility classes in the pages. Rebrand = ordered text replacement; theme flip = token rename + component restyle + page-utility migration + recompile, done atomically so no broken intermediate is committed.

**Tech Stack:** Static HTML, Tailwind CSS v4 (CLI build), vanilla JS, node:test harness, PowerShell 7 on Windows 11.

**Spec:** `docs/superpowers/specs/2026-12-27-volex-rebrand-design.md`

## Global Constraints

- Static HTML + Tailwind CLI only; no new runtime dependencies; shipped site stays dependency-free.
- No invented business data (SPEC.md §16): no fake results, testimonials, prices, client names, history, awards. Content/structure unchanged — only name + theme.
- Test suite must stay green: `npm test` = `node --test tests/verify.mjs tests/form.test.mjs` (80 tests today).
- Accessibility: WCAG AA contrast (≥ 4.5:1 normal text, ≥ 3:1 large text); keep skip link, focus-visible, reduced-motion guards.
- Windows 11, PowerShell 7. No bash. Never kill/restart the Basalt server.
- Domain placeholder becomes `volex.example` (still a placeholder until a real domain is set).

## Review Focus

Failure modes the spec implies that no single existing test covers, and where each is pinned:

1. **A `NEXORA` instance missed in a shipped file** (rename incomplete) → pinned by Task 1's "no shipped file references NEXORA" test.
2. **Muted/accent text unreadable on the light background** (contrast regression) → pinned by Task 2's contrast-verification step (compute every pair, adjust hex if short).
3. **A dark-theme utility left in a page** (`text-white`, `bg-obsidian`, `border-white/…`) → pinned by Task 2's "pages use light tokens" test + a post-migration grep.
4. **Accent text rendered in electric lime** (lime on off-white fails contrast) → pinned by the `text-lime → text-accent` mapping + Task 2's light-token test.
5. **Broken intermediate during the theme flip** (tokens changed but pages not migrated, or vice-versa) → pinned by doing tokens + components + page migration + recompile inside one task (Task 2) and testing only after the recompile.
6. **Repo/Vercel rename breaks the live deploy** → pinned by Task 5's live-URL verification (fetch pages + assets, assert 200).
7. **Contact form/JS broken by the `config.js` edit** → pinned by `form.test.mjs` staying green + Task 4's browser spot check.

---

### Task 1: Brand rename to VOLEX (shipped files + docs + guards)

**Files:**
- Modify: `tests/verify.mjs` (add 2 rebrand guards)
- Modify: `index.html`, `about.html`, `services.html`, `industries.html`, `growth-os.html`, `case-studies.html`, `insights.html`, `contact.html`
- Modify: `js/config.js`, `js/app.js`, `js/form-logic.js` (comment + `brand.name`)
- Modify: `sitemap.xml`, `robots.txt` (`nexora.example` → `volex.example`)
- Modify: `package.json` (`name`, `description`)
- Modify: `DESIGN.md`, `SPEC.md` (name references; fix "provisional" framing)
- **Not** touched here: `assets/img/logo.svg` (rewritten wholesale in Task 3), `assets/img/og-image.png` (binary).

**Interfaces:**
- Consumes: nothing (first task).
- Produces: every shipped file uses `VOLEX` / `volex`; two new verify.mjs tests exist for later tasks to rely on.

- [ ] **Step 1: Add the failing rebrand guards to `tests/verify.mjs`**

Append two tests. Scope the "no NEXORA" scan to shipped text files only (exclude `logo.svg`, which Task 3 rewrites):

```js
const SHIPPED_TEXT = [
  ...PAGES, "js/config.js", "js/app.js", "js/form-logic.js",
  "sitemap.xml", "robots.txt", "package.json"
];

test("rebrand: no shipped file still references NEXORA", () => {
  for (const f of SHIPPED_TEXT) {
    const body = readFileSync(join(root, f), "utf8");
    assert.ok(!/nexora/i.test(body), `${f}: still contains "nexora"`);
  }
});

test("rebrand: every page title contains VOLEX", () => {
  for (const page of PAGES) {
    const html = readFileSync(join(root, page), "utf8");
    assert.match(html, /<title>[^<]*VOLEX[^<]*<\/title>/, `${page}: title missing VOLEX`);
  }
});
```

- [ ] **Step 2: Run the suite to verify the new guards FAIL**

Run: `npm test`
Expected: the 2 new tests FAIL (pages still say NEXORA); the other 80 still pass.

- [ ] **Step 3: Replace the brand across shipped files**

Two case-sensitive `replaceAll` passes over every file in `SHIPPED_TEXT` plus `DESIGN.md`/`SPEC.md`:
- `NEXORA` → `VOLEX` (uppercase occurrences: titles, wordmark, JSON-LD `"name"`, footer, package description).
- `nexora` → `volex` (lowercase: `nexora.example` → `volex.example`, `nexora-website` → `volex-website` in `package.json` name).

In `js/config.js` also update the comment on `brand.name` from "provisional" to reflect VOLEX as the settled brand. In `DESIGN.md`/`SPEC.md`, after the replace, fix any sentence that now reads wrongly (e.g. "VOLEX is a provisional brand" → "VOLEX is the brand, settled 2026-12-27").

- [ ] **Step 4: Run the suite to verify the guards PASS**

Run: `npm test`
Expected: all tests pass (82 now), including both rebrand guards.

- [ ] **Step 5: Commit**

```powershell
git add tests/verify.mjs index.html about.html services.html industries.html growth-os.html case-studies.html insights.html contact.html js/config.js js/app.js js/form-logic.js sitemap.xml robots.txt package.json DESIGN.md SPEC.md
git commit -m "feat: rebrand NEXORA -> VOLEX across site + rebrand guards"
```

---

### Task 2: Minimal clean light theme (tokens + components + page migration + rebuild)

This is one atomic change: tokens, components, page utilities, and the recompile must land together, or the site renders broken.

**Files:**
- Modify: `css/input.css` (`@theme` tokens, `@layer base`, `@layer components`)
- Modify: `css/output.css` (rebuilt — never hand-edit)
- Modify: all 8 `*.html` (color-utility migration)
- Modify: `tests/verify.mjs` (add light-theme guards)

**Interfaces:**
- Consumes: Task 1's renamed files.
- Produces: new token names used by every page — `base`, `surface`, `ink`, `muted`, `muted-dim`, `lime`, `lime-600`, `accent`.

**New `@theme` tokens (exact values):**

```css
--color-base: #FAFAFA;        /* page background (off-white) */
--color-surface: #FFFFFF;     /* cards / elevated surfaces */
--color-ink: #111827;         /* primary text (near-black) */
--color-muted: #4B5563;       /* secondary text */
--color-muted-dim: #6B7280;   /* muted text — verify >= 4.5:1, darken if short */
--color-lime: #C9F227;        /* accent — BACKGROUNDS/marks only (buttons, skip link) */
--color-lime-600: #A8D116;    /* lime hover/pressed */
--color-accent: #3F6212;      /* readable accent TEXT (deep lime-green) */
/* fonts unchanged: --font-display Space Grotesk, --font-body Inter */
```

Removed tokens: `obsidian`, `obsidian-2`, `silver`, `silver-dim`.

- [ ] **Step 1: Add the failing light-theme guards to `tests/verify.mjs`**

```js
test("light theme: pages use light tokens, not dark-theme utilities", () => {
  for (const page of PAGES) {
    const html = readFileSync(join(root, page), "utf8");
    assert.ok(!/bg-obsidian|text-silver|text-white|border-white\//.test(html),
      `${page}: still uses a dark-theme utility`);
    assert.ok(!/\btext-lime\b|\bborder-lime\/|\bring-lime\b/.test(html),
      `${page}: accent text should use text-accent, not electric lime`);
  }
});

test("compiled CSS defines the light-theme tokens", () => {
  const css = readFileSync(join(root, "css", "output.css"), "utf8");
  assert.match(css, /--color-base/, "output.css: missing --color-base");
  assert.match(css, /--color-ink/, "output.css: missing --color-ink");
  assert.match(css, /--color-accent/, "output.css: missing --color-accent");
});
```

- [ ] **Step 2: Run the suite to verify the guards FAIL**

Run: `npm test`
Expected: the 2 new tests FAIL (pages still dark; output.css still has old tokens).

- [ ] **Step 3: Rewrite `css/input.css` for the light theme**

- `@theme`: replace the token block with the 8 tokens above.
- `@layer base` body: `@apply bg-base font-body text-ink antialiased;`
- focus-visible rule: `@apply outline-2 outline-offset-2 outline-accent;` (lime outline is too low-contrast on off-white).
- Keep the `prefers-reduced-motion` guard exactly as-is (a test depends on it).
- `@layer components` (exact restyle):
  - `.btn-primary`: `... bg-lime ... text-ink ... hover:bg-lime-600 focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-base`
  - `.btn-ghost`: `... border border-ink/20 ... text-ink ... hover:border-accent hover:text-accent focus-visible:ring-accent focus-visible:ring-offset-base`
  - `.card`: `rounded-xl border border-ink/10 bg-surface p-6`
  - `.badge-planned`: `border-ink/20 text-muted`
  - `.badge-pilot`: `border-accent/40 text-accent`
  - `.section-title`: `... text-ink ...`
  - `.stage`: `... border border-ink/10 bg-surface ...`

- [ ] **Step 4: Migrate page color utilities across all 8 `*.html`**

Apply these `replaceAll` edits **in this exact order** (order prevents partial-match bugs). A one-off script or per-file `edit replaceAll` both work; a script is more reliable across 8 files:

1. `bg-obsidian-2` → `bg-surface`
2. `bg-obsidian` → `bg-base`  *(also turns `bg-obsidian/90` into `bg-base/90`)*
3. `text-silver-dim` → `text-muted-dim`
4. `text-silver` → `text-muted`
5. `border-silver/40` → `border-ink/20`
6. `border-silver/30` → `border-ink/15`
7. `text-white` → `text-ink`
8. `text-obsidian` → `text-ink`  *(skip-link focus text; dark text on lime)*
9. `border-white/10` → `border-ink/10`
10. `border-white/20` → `border-ink/15`
11. `hover:text-lime-600` → `hover:text-accent`
12. `text-lime-600` → `text-accent`
13. `hover:text-lime` → `hover:text-accent`
14. `text-lime` → `text-accent`
15. `border-lime/40` → `border-accent/40`
16. `border-lime/50` → `border-accent/40`
17. `ring-offset-obsidian` → `ring-offset-base`
18. `ring-lime` → `ring-accent`

Leave `bg-lime` and `hover:bg-lime-600` (button backgrounds) as electric lime.

- [ ] **Step 5: Confirm no dark-theme utility survives**

Run: `Select-String -Path *.html -Pattern 'obsidian|silver|-white|text-lime|border-lime|ring-lime'`
Expected: no matches (`bg-lime`/`lime-600` on buttons are fine — they don't match these patterns).

- [ ] **Step 6: Recompile and run the suite**

Run: `npm run build` then `npm test`
Expected: build succeeds; all tests pass, including both light-theme guards.

- [ ] **Step 7: Verify WCAG AA contrast for the new palette**

Compute contrast ratios (off-white `#FAFAFA` base unless noted):
- `ink #111827` on base → expect ≈ 16:1
- `muted #4B5563` on base → expect ≈ 7:1
- `muted-dim #6B7280` on base → expect ≈ 4.6:1 (**must be ≥ 4.5:1**; if short, darken toward `#5B6472`)
- `accent #3F6212` on base → expect ≈ 6.5:1
- `ink #111827` on `lime #C9F227` (button text) → expect ≈ 12:1

Document the computed ratios in the commit message or ledger. Adjust any hex that fails before committing.

- [ ] **Step 8: Commit**

```powershell
git add css/input.css css/output.css tests/verify.mjs index.html about.html services.html industries.html growth-os.html case-studies.html insights.html contact.html
git commit -m "feat: minimal clean light theme (VOLEX) - tokens, components, page migration"
```

---

### Task 3: Regenerate brand assets (logo.svg + og-image.png)

**Files:**
- Modify: `assets/img/logo.svg`
- Modify: `assets/img/og-image.png`

**Interfaces:**
- Consumes: Task 1's `VOLEX` name, Task 2's light palette (`base`/`ink`/`lime`/`accent`).
- Produces: light-theme VOLEX assets; the existing `og-image asset exists` test keeps passing.

- [ ] **Step 1: Rewrite `assets/img/logo.svg` for VOLEX / light**

Keep the 220×48 viewBox and the geometric up-arrow mark. Changes: mark tile fill → `#111827` (ink) with the arrow stroke in `#C9F227` (lime), wordmark text → `VOLEX` in `#111827` (ink), font-family unchanged. (This file is only referenced in JSON-LD, not rendered on-page, but keep it consistent.)

- [ ] **Step 2: Regenerate `assets/img/og-image.png` (1200×630)**

Use the one-off PIL script pattern from the original build (`C:\Users\Himash Guruge\AppData\Local\Temp\opencode\make_og_image.py`), restyled: off-white `#FAFAFA` background, ink `VOLEX` wordmark, lime accent mark/bar, silver-gray tagline. Overwrite the existing file.

- [ ] **Step 3: Verify**

Run: `npm test`
Expected: `og-image asset exists` passes; all tests green. Optionally confirm the PNG is 1200×630.

- [ ] **Step 4: Commit**

```powershell
git add assets/img/logo.svg assets/img/og-image.png
git commit -m "feat: VOLEX light-theme logo + og-image"
```

---

### Task 4: Full verification (suite + browser spot check)

**Files:** none (verification only).

**Interfaces:**
- Consumes: Tasks 1–3.
- Produces: confidence the rebrand/theme didn't break behavior; go/no-go for Task 5.

- [ ] **Step 1: Run the full suite**

Run: `npm test`
Expected: all tests pass (82+).

- [ ] **Step 2: Serve locally and spot-check in the browser**

Start `python -m http.server 8123` (background), then use the agent-browser skill to load `http://127.0.0.1:8123/index.html` and `contact.html`:
- Zero console errors / zero JS errors.
- Light theme renders (off-white bg, ink text, lime buttons) — no dark remnants.
- Mobile nav toggle opens/closes; no horizontal overflow at 375px.
- Contact form: empty submit shows inline errors; valid submit shows the honest "not connected" notice (accessKey still empty).
Stop the server and close the browser session when done.

- [ ] **Step 3: Record the result in the ledger** (`.superpowers/sdd/PLAN/progress.md`) — no commit needed (ledger is gitignored).

---

### Task 5: Publish (repo + Vercel rename, deploy, live verify)

**Files:** none local (external actions).

**Interfaces:**
- Consumes: Tasks 1–4 green.
- Produces: live VOLEX site at the renamed Vercel URL.

- [ ] **Step 1: Rename the GitHub repo and update the remote**

```powershell
& "C:\Program Files\GitHub CLI\gh.exe" repo rename volex-website
git remote set-url origin https://github.com/HimashGuruge/volex-website.git
& "C:\Program Files\GitHub CLI\gh.exe" repo edit HimashGuruge/volex-website --description "VOLEX - AI-powered growth & creative company. Minimal clean static marketing website (HTML + Tailwind CSS)."
```

- [ ] **Step 2: Push `main`**

```powershell
git push origin main
```

- [ ] **Step 3: Rename the Vercel project and re-point its git source**

Use the Vercel MCP `update_project` on `prj_B9JtYonisg071ARAOkF28sJgJuYv` (team `team_b1U0HS3cXzL8tNAnDuKuLxF6`) to set `name: "volex-website"`. If the git source still references the old repo name, re-link it (or trigger a manual deploy with `gitSource` pointing at `HimashGuruge/volex-website`).

- [ ] **Step 4: Deploy and wait for READY**

Trigger a production deployment from `main`; poll `get_deployment` until `readyState === "READY"`.

- [ ] **Step 5: Verify the live URL**

Fetch the production URL: assert `/`, `/contact.html`, `/css/output.css`, `/js/config.js`, `/assets/img/og-image.png` all return 200, and the homepage HTML contains `VOLEX`. Report the new live URL to the user.

---

## Self-Review notes

- **Spec coverage:** rename (Task 1), theme (Task 2), assets (Task 3), verification (Task 4), publish/rename (Task 5) — all spec goals mapped.
- **Type consistency:** token names (`base`/`surface`/`ink`/`muted`/`muted-dim`/`lime`/`lime-600`/`accent`) are defined in Task 2 and used identically in the page-migration mapping and the guards.
- **Proportion:** the plan is mostly the mapping table + token values (decisions the implementer cannot make alone); no code transcripts.
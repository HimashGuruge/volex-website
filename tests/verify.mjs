/**
 * Structural verification harness — node:test, zero dependencies.
 * Run: node --test tests/verify.mjs
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

const PAGES = [
  "index.html",
  "about.html",
  "services.html",
  "industries.html",
  "growth-os.html",
  "case-studies.html",
  "insights.html",
  "contact.html"
];

test("all 8 pages exist", () => {
  for (const page of PAGES) {
    assert.ok(existsSync(join(root, page)), `missing page: ${page}`);
  }
});

test("compiled stylesheet exists", () => {
  assert.ok(existsSync(join(root, "css", "output.css")), "missing css/output.css");
});

test("og-image asset exists (referenced by every page's OG tag)", () => {
  assert.ok(
    existsSync(join(root, "assets", "img", "og-image.png")),
    "missing assets/img/og-image.png — social shares would show a broken preview card"
  );
});

for (const page of PAGES) {
  test(`${page}: head meta contract (title, description, canonical, OG)`, () => {
    const html = readFileSync(join(root, page), "utf8");
    assert.match(html, /<title>[^<]+<\/title>/, `${page}: missing <title>`);
    assert.match(html, /<meta\s+name="description"\s+content="[^"]+"/, `${page}: missing meta description`);
    assert.match(html, /<link\s+rel="canonical"\s+href="[^"]+"/, `${page}: missing canonical link`);
    for (const prop of ["og:title", "og:description", "og:image"]) {
      assert.ok(html.includes(`property="${prop}"`), `${page}: missing ${prop}`);
    }
  });

  test(`${page}: exactly one h1`, () => {
    const html = readFileSync(join(root, page), "utf8");
    const count = (html.match(/<h1[\s>]/g) || []).length;
    assert.equal(count, 1, `${page}: expected 1 h1, found ${count}`);
  });

  test(`${page}: internal links resolve on disk`, () => {
    const html = readFileSync(join(root, page), "utf8");
    const links = [...html.matchAll(/href="([^"#:]+\.html)(?:#[^"]*)?"/g)].map((m) => m[1]);
    for (const link of links) {
      assert.ok(existsSync(join(root, link)), `${page}: broken internal link ${link}`);
    }
  });
}

// ── Task 11: SEO artifacts ────────────────────────────────────────────

test("robots.txt exists, allows all, and points to the sitemap", () => {
  assert.ok(existsSync(join(root, "robots.txt")), "missing robots.txt");
  const robots = readFileSync(join(root, "robots.txt"), "utf8");
  assert.match(robots, /User-agent:\s*\*/i, "robots.txt: missing User-agent: *");
  assert.match(robots, /Sitemap:\s*https?:\/\/\S+\/sitemap\.xml/i, "robots.txt: missing Sitemap line");
});

test("sitemap.xml exists and lists all 8 pages", () => {
  assert.ok(existsSync(join(root, "sitemap.xml")), "missing sitemap.xml");
  const sitemap = readFileSync(join(root, "sitemap.xml"), "utf8");
  assert.match(sitemap, /<urlset/, "sitemap.xml: missing <urlset>");
  for (const page of PAGES) {
    assert.ok(sitemap.includes(page), `sitemap.xml: missing ${page}`);
  }
});

for (const page of PAGES) {
  test(`${page}: has JSON-LD structured data`, () => {
    const html = readFileSync(join(root, page), "utf8");
    assert.match(html, /<script type="application\/ld\+json">/, `${page}: missing JSON-LD script`);
  });

  test(`${page}: Organization JSON-LD present`, () => {
    const html = readFileSync(join(root, page), "utf8");
    assert.match(html, /"@type":\s*"Organization"/, `${page}: missing Organization schema`);
  });
}

test("home has WebSite schema; inner pages have BreadcrumbList; contact has ContactPage", () => {
  const home = readFileSync(join(root, "index.html"), "utf8");
  assert.match(home, /"@type":\s*"WebSite"/, "index.html: missing WebSite schema");
  for (const page of PAGES.filter((p) => p !== "index.html")) {
    const html = readFileSync(join(root, page), "utf8");
    assert.match(html, /"@type":\s*"BreadcrumbList"/, `${page}: missing BreadcrumbList schema`);
  }
  const contact = readFileSync(join(root, "contact.html"), "utf8");
  assert.match(contact, /"@type":\s*"ContactPage"/, "contact.html: missing ContactPage schema");
});

// ── Review fix pass (I3): nav-toggle contract + a11y structure ────────
// Behaviour was browser-verified in Task 13 (toggle opens/closes, Escape
// closes, aria-expanded flips, Tab order). These structural guards keep
// the contract intact without pulling a DOM library into the suite.

for (const page of PAGES) {
  test(`${page}: mobile nav toggle contract (aria-expanded, aria-controls, hidden menu)`, () => {
    const html = readFileSync(join(root, page), "utf8");
    assert.match(html, /id="nav-toggle"[^>]*aria-expanded="false"/, `${page}: nav-toggle missing aria-expanded="false"`);
    assert.match(html, /id="nav-toggle"[^>]*aria-controls="mobile-menu"/, `${page}: nav-toggle missing aria-controls="mobile-menu"`);
    assert.match(html, /id="mobile-menu"[^>]*class="[^"]*\bhidden\b/, `${page}: mobile-menu missing hidden class`);
  });

  test(`${page}: skip link targets an existing #main`, () => {
    const html = readFileSync(join(root, page), "utf8");
    assert.match(html, /<a href="#main"[^>]*>Skip to content<\/a>/, `${page}: missing skip link`);
    assert.match(html, /id="main"/, `${page}: skip-link target #main missing`);
  });
}

test("contact.html: form status is a polite live region", () => {
  const html = readFileSync(join(root, "contact.html"), "utf8");
  assert.match(
    html,
    /id="form-status"[^>]*role="status"[^>]*aria-live="polite"/,
    "contact.html: form-status missing role=status + aria-live=polite"
  );
});

test("compiled CSS keeps the prefers-reduced-motion guard", () => {
  const css = readFileSync(join(root, "css", "output.css"), "utf8");
  assert.match(css, /prefers-reduced-motion/, "css/output.css: missing prefers-reduced-motion guard");
});

// ── VOLEX rebrand guards (Task 1) ─────────────────────────────────────
// Shipped text files only. logo.svg / og-image.png are excluded here and
// rewritten wholesale in Task 3, so they are not part of this scan.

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

// ── VOLEX light-theme guards (Task 2) ──────────────────────────────────
// The site flipped from dark obsidian/lime to a minimal clean light theme.
// These guards keep the flip intact: no dark-theme utility may survive in
// shipped markup, and the compiled stylesheet must define the new tokens.
// js/app.js is scanned too — it injects footer/badge/status classes that
// Tailwind compiles via @source, so it is part of the theme surface.

const THEME_FILES = [...PAGES, "js/app.js"];

test("light theme: pages and app.js use light tokens, not dark-theme utilities", () => {
  for (const file of THEME_FILES) {
    const body = readFileSync(join(root, file), "utf8");
    assert.ok(!/bg-obsidian|text-silver|text-white|border-white\//.test(body),
      `${file}: still uses a dark-theme utility`);
    assert.ok(!/\btext-lime\b|\bborder-lime\/|\bring-lime\b/.test(body),
      `${file}: accent text should use text-accent, not electric lime`);
  }
});

test("compiled CSS defines the light-theme tokens", () => {
  const css = readFileSync(join(root, "css", "output.css"), "utf8");
  assert.match(css, /--color-base/, "output.css: missing --color-base");
  assert.match(css, /--color-ink/, "output.css: missing --color-ink");
  assert.match(css, /--color-accent/, "output.css: missing --color-accent");
});

// ── Media & motion guards (real photos + scroll reveal, 2026-12-27) ───
// The site ships curated Unsplash photos in assets/img/ and a progressive
// scroll-reveal (data-reveal hooks + IntersectionObserver in js/app.js).
// These guards keep both contracts intact without pulling a DOM library in.

const IMG_TAGS = /<img\s[^>]*>/g;

test("every page except contact.html ships at least one real photo", () => {
  for (const page of PAGES.filter((p) => p !== "contact.html")) {
    const html = readFileSync(join(root, page), "utf8");
    const imgs = html.match(IMG_TAGS) || [];
    assert.ok(imgs.length >= 1, `${page}: expected at least one <img>, found 0`);
  }
});

test("every <img> src resolves to a file under assets/img/ on disk", () => {
  for (const page of PAGES) {
    const html = readFileSync(join(root, page), "utf8");
    for (const m of html.matchAll(/<img\s[^>]*\bsrc="([^"]+)"/g)) {
      assert.ok(m[1].startsWith("assets/img/"), `${page}: image src ${m[1]} must live under assets/img/`);
      assert.ok(existsSync(join(root, m[1])), `${page}: broken image reference ${m[1]}`);
    }
  }
});

test("every <img> has alt text, explicit loading, and intrinsic width/height", () => {
  let total = 0;
  for (const page of PAGES) {
    const html = readFileSync(join(root, page), "utf8");
    for (const tag of html.match(IMG_TAGS) || []) {
      total += 1;
      assert.match(tag, /\balt="[^"]{3,}"/, `${page}: <img> needs descriptive alt text`);
      assert.match(tag, /\bloading="(lazy|eager)"/, `${page}: <img> needs an explicit loading mode`);
      assert.match(tag, /\bwidth="\d+"/, `${page}: <img> missing width (layout-shift guard)`);
      assert.match(tag, /\bheight="\d+"/, `${page}: <img> missing height (layout-shift guard)`);
    }
  }
  assert.ok(total >= 12, `expected a real photo set across the site, found ${total} <img> tags`);
});

test("scroll reveal: pages carry data-reveal hooks and app.js observes them", () => {
  for (const page of PAGES) {
    const html = readFileSync(join(root, page), "utf8");
    const count = (html.match(/data-reveal/g) || []).length;
    assert.ok(count >= 3, `${page}: expected data-reveal hooks, found ${count}`);
  }
  const app = readFileSync(join(root, "js", "app.js"), "utf8");
  assert.match(app, /IntersectionObserver/, "js/app.js: missing IntersectionObserver reveal logic");
  assert.match(app, /prefers-reduced-motion/, "js/app.js: reveal must respect prefers-reduced-motion");
});

test("compiled CSS defines the reveal styles", () => {
  const css = readFileSync(join(root, "css", "output.css"), "utf8");
  assert.match(css, /\.reveal\s*\{/, "css/output.css: missing .reveal rule");
  assert.match(css, /\.is-visible/, "css/output.css: missing .is-visible state");
});
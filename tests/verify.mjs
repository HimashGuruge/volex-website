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
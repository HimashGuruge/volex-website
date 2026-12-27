/**
 * Structural verification harness — node:test, zero dependencies.
 * Run: node --test tests/verify.mjs
 *
 * Staged checks: robots.txt / sitemap.xml assertions are added in Task 11
 * (they don't exist until then).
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
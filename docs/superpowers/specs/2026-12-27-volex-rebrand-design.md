# VOLEX Rebrand + Minimal Clean Theme — Design

**Date:** 2026-12-27
**Status:** Approved by user ("go", 2026-12-27)
**Updates:** DESIGN.md (brand + theme); supersedes the provisional NEXORA naming

## Intent & Why

NEXORA was a **provisional** brand name (DESIGN.md §1, §15). The user has settled on
**VOLEX** as the real brand and wants the site restyled to a **minimal clean** theme.
Content and the 8-page structure stay unchanged; only the name and the visual theme change.

## Goals

1. Rename NEXORA → VOLEX everywhere: 8 pages (title, meta, JSON-LD, header, footer),
   `js/config.js`, `package.json`, `sitemap.xml`, `robots.txt`, `logo.svg`, `og-image.png`,
   and the DESIGN.md / SPEC.md name references.
2. Minimal clean theme: light base, one accent, more whitespace, simpler components.
3. Rename GitHub repo + Vercel project `nexora-website` → `volex-website` (live URL changes).
4. Preserve: static HTML + Tailwind CLI build, green test suite, accessibility (WCAG AA), SEO.

## Non-Goals

- No content or structure changes (8 pages, services, values, SIGNAL→SALE, etc. stay).
- No new features; no tagline/positioning change.
- No invented data (SPEC.md §16 hard rule unchanged).

## Approaches (theme direction — chosen in conversation)

- **Base:** light off-white vs. keep dark obsidian. Picked **light** — "minimal clean" reads
  as light, and it's the biggest visible shift from the current dark-lime look. User approved.
- **Accent:** keep electric lime vs. switch to a muted color. Picked **keep lime, used
  sparingly** — brand continuity ("spark"). Dark text on lime for contrast. User approved.
- **Typography:** keep Space Grotesk + Inter vs. single font. Picked **keep both** — already
  clean, less churn.

## Design Decisions (as agreed)

- **Base:** off-white background (~#FAFAFA), near-black ink text (~#111).
- **Accent:** electric lime `#C9F227`, used sparingly (buttons, highlights, small marks).
  Buttons: lime background + dark text.
- **Components:** simpler cards — fewer borders/shadows, more whitespace, cleaner type.
- **Contrast:** WCAG AA required. Ink on off-white = high contrast; lime needs dark text.
- **Domain placeholder:** `nexora.example` → `volex.example` (canonical / OG / JSON-LD /
  sitemap / robots).

## Constraints

- Static HTML + Tailwind CLI (unchanged). Node build tooling is dev-only.
- Test suite (`verify.mjs` + `form.test.mjs`) must stay green; structural guards preserved.
- Windows 11, PowerShell 7. No bash.

## Left to the builder (the plan)

- Exact token values + component restyle in `css/input.css`, recompile `css/output.css`.
- Contrast re-verification for the new palette.
- Regenerate `logo.svg` + `og-image.png` for VOLEX / light theme.
- Repo/Vercel rename mechanics + re-deploy.
- Update DESIGN.md / SPEC.md name references.
# All Packed Icon System Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace every preset and trip-detail Unicode glyph with the exact locally hosted Lucide icon system from the approved design.

**Architecture:** The data model stores canonical Lucide names. A small renderer in `app.js` outputs decorative mask spans whose URL points to a vendored SVG. CSS owns the two optical sizes and all selected/inactive colours, keeping the assets reusable and the app offline.

**Tech Stack:** Static HTML/CSS, browser ES modules, Node.js built-in test runner, Lucide Static 1.31.0 SVG assets, Playwright CLI, Netlify CLI.

## Global Constraints

- Use the exact icon names and 15 px / 13 px sizing from `docs/superpowers/specs/2026-08-12-icon-system-design.md`.
- Do not add a runtime CDN, package dependency, or network request.
- Keep the existing All Packed logo, trip logic, labels, order, layout, and persistence unchanged.
- Regenerate the public screenshots and social preview after visual verification.

---

### Task 1: Local icon contract

**Files:**
- Create: `assets/icons/*.svg`
- Create: `assets/icons/LICENSE-lucide`
- Modify: `data.js`
- Modify: `tests/app.test.mjs`

**Interfaces:**
- Consumes: `PRESETS` and `FILTERS` arrays from `data.js`.
- Produces: canonical `icon` values that resolve as `./assets/icons/<name>.svg`.

- [ ] **Step 1: Write the failing asset contract test**

Add a test that iterates through all preset/filter icons, asserts every icon name is one of the approved names, confirms its SVG exists locally, and confirms the SVG contains a `viewBox`.

- [ ] **Step 2: Run the focused test and confirm failure**

Run: `node --test tests/app.test.mjs`

Expected: failure because the current icon aliases do not match the approved names and local files do not exist.

- [ ] **Step 3: Vendor the exact Lucide Static 1.31.0 assets**

Download `backpack`, `building-2`, `globe`, `briefcase`, `mountain-snow`, `mountain`, `footprints`, `umbrella`, `calendar-days`, `plane`, `car`, `snowflake`, `sun`, `laptop`, `camera`, `tent`, `waves`, and `baby` from the pinned package. Save the Lucide ISC license beside them.

- [ ] **Step 4: Replace the data aliases with canonical names**

Update `data.js` so its mappings match the approved reference exactly, including `building-2`, `mountain-snow`, `footprints`, `umbrella`, `calendar-days`, `snowflake`, `laptop`, and `baby`.

- [ ] **Step 5: Run the focused test and confirm success**

Run: `node --test tests/app.test.mjs`

Expected: all app tests pass.

### Task 2: Mask-based icon renderer

**Files:**
- Modify: `app.js`
- Modify: `styles.css`
- Modify: `tests/app.test.mjs`

**Interfaces:**
- Consumes: canonical icon names from `data.js`.
- Produces: `iconMask(name)` HTML using `--icon-url:url('./assets/icons/<name>.svg')` and `.chip__icon` mask styling.

- [ ] **Step 1: Write failing renderer tests**

Assert that `app.js` exports or contains the local mask URL renderer, contains no Unicode `ICONS` map, and does not introduce `fetch`, CDN URLs, or remote services.

- [ ] **Step 2: Run the focused test and confirm failure**

Run: `node --test tests/app.test.mjs`

Expected: failure while the Unicode map is still present.

- [ ] **Step 3: Implement the renderer and exact states**

Replace the Unicode map with an escaped local asset URL. Render the same mask span in presets and filters. In CSS, set presets to 15 × 15 px, filters to 13 × 13 px, `mask: var(--icon-url) center / contain no-repeat`, inactive preset grey, active preset foreground, filter category colour, and inactive filter opacity.

- [ ] **Step 4: Run all tests**

Run: `npm test`

Expected: every test passes with zero failures.

- [ ] **Step 5: Commit the functional change**

Run:

```bash
git add assets/icons data.js app.js styles.css tests/app.test.mjs
git commit -m "fix: restore designed icon system"
```

### Task 3: Visual verification and public assets

**Files:**
- Modify: `docs/screenshots/all-packed-app.png`
- Modify: `docs/screenshots/all-packed-mobile.png`
- Modify: `docs/screenshots/all-packed-hero.png`
- Modify: `assets/og-all-packed.png`

**Interfaces:**
- Consumes: the locally served production app and existing marketing compositions.
- Produces: updated public raster assets at their existing dimensions.

- [ ] **Step 1: Capture mobile and desktop app screenshots**

Serve the repository locally, use Playwright at 390 × 844 and the established desktop viewport, and verify the icon family, sizing, selected states, wrapping, and absence of broken masks.

- [ ] **Step 2: Compare mobile output to the approved reference**

Use the visual-analysis workflow on the reference and new screenshots. Correct any icon sizing, colour, or alignment regression before continuing.

- [ ] **Step 3: Regenerate the README and social images**

Capture the app screenshot, then the existing `marketing/hero.html` at 1600 × 900 and `og.html` at 1200 × 630. Replace only the four tracked PNG outputs.

- [ ] **Step 4: Verify dimensions and the full test suite**

Run: `npm test`

Expected: all tests pass, including the existing exact PNG dimension checks.

- [ ] **Step 5: Commit the refreshed visuals**

Run:

```bash
git add docs/screenshots assets/og-all-packed.png
git commit -m "docs: refresh icon screenshots"
```

### Task 4: Publish and production-check

**Files:**
- No source changes expected.

**Interfaces:**
- Consumes: clean, tested `main` branch.
- Produces: synced GitHub repository and production deployment at `https://allpacked.virpo.io`.

- [ ] **Step 1: Confirm repository scope**

Run: `git status --short && git log -3 --oneline`

Expected: only known temporary visual-review output remains untracked; source changes are committed.

- [ ] **Step 2: Push the approved commits**

Switch GitHub CLI to `virpo` if needed, then push `main` to `origin`.

- [ ] **Step 3: Deploy the linked site**

Run the repository's linked Netlify production deployment from `/Users/hraska/Code/all-packed`.

- [ ] **Step 4: Verify production in the real browser**

Open `https://allpacked.virpo.io` in Playwright at mobile and desktop sizes. Confirm local SVG requests return 200, all chip icons render, selected/inactive colours match the reference, and there are no browser console errors.

- [ ] **Step 5: Confirm remote state**

Run: `git status --short && git rev-parse HEAD && git ls-remote origin refs/heads/main`

Expected: local and remote commit hashes match; only ignored or temporary review output is outside the commit.

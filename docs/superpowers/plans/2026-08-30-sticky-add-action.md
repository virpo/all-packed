# Sticky Add Action Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Move the existing add-item action into the sticky header as a compact, always-reachable button.

**Architecture:** Keep the existing `data-add-item` event path and dialog unchanged. Move its sole HTML control into a new header action group beside progress, localize its `aria-label` through the existing render pass, and style it as a 32 px circular blue control.

**Tech Stack:** Static HTML/CSS, browser ES modules, Node.js built-in test runner, Playwright CLI, Netlify CLI.

## Global Constraints

- Keep exactly one add-item control.
- Preserve the existing 57 px header height, progress display, dialog, persistence, and footer utilities.
- Use `Pridať vec` / `Add item` as the localized accessible name.
- Verify at 320 × 700, 390 × 844, and 1200 × 900.

---

### Task 1: Sticky header action

**Files:**
- Modify: `tests/structure.test.mjs`
- Modify: `index.html`
- Modify: `app.js`
- Modify: `styles.css`

**Interfaces:**
- Consumes: existing `COPY[language].add`, `data-add-item` click delegation, and `openItemEditor()`.
- Produces: one `.header-add-item[data-add-item]` button in `.app-header__actions`, localized through `aria-label` and `title`.

- [ ] **Step 1: Write the failing structural test**

Add a test that asserts one `data-add-item` occurrence, places it inside `.app-header__actions`, keeps `.progress` there, removes `.add-item` from the footer, and requires 32 px button dimensions in CSS.

- [ ] **Step 2: Verify the test fails for the footer placement**

Run: `node --test tests/structure.test.mjs`

Expected: FAIL because `.app-header__actions` and `.header-add-item` do not exist.

- [ ] **Step 3: Move and style the control**

Replace the header's standalone progress element with:

```html
<div class="app-header__actions">
  <div class="progress" data-progress aria-live="polite">…</div>
  <button class="header-add-item" type="button" data-add-item aria-label="Add item" title="Add item">
    <span aria-hidden="true">+</span>
  </button>
</div>
```

Delete the footer `.add-item`. Style `.app-header__actions` as a compact flex group and `.header-add-item` as a 32 × 32 px circle with blue foreground, quiet blue background/border, and restrained pressed state.

- [ ] **Step 4: Localize the icon-only control**

Replace the `addLabel` node reference with `addItem`, then set both `aria-label` and `title` to `COPY[language].add` inside `renderStaticCopy()`. Keep the existing delegated `data-add-item` click handler unchanged.

- [ ] **Step 5: Run all automated checks**

Run: `npm test && git diff --check`

Expected: all tests pass and no whitespace errors are reported.

- [ ] **Step 6: Commit**

```bash
git add index.html app.js styles.css tests/structure.test.mjs
git commit -m "fix: keep add item in sticky header"
```

### Task 2: Real-interface verification and release

**Files:**
- No tracked source changes expected.

**Interfaces:**
- Consumes: the local static app and linked Netlify site.
- Produces: verified production at `https://allpacked.virpo.io`.

- [ ] **Step 1: Verify responsive header states**

Use Playwright at 320 × 700, 390 × 844, and 1200 × 900. Confirm the logo, progress, and plus remain on one row; the plus is 32 px; no control overlaps; and scrolling keeps the action visible.

- [ ] **Step 2: Verify interaction and accessibility**

Activate the header plus in Slovak and English, confirm the localized accessible name, verify the existing dialog opens, and confirm the modal visually covers the sticky header.

- [ ] **Step 3: Push and deploy**

Push `main` to `origin`, deploy the linked Netlify site with `npx netlify-cli deploy --prod --dir .`, then repeat the 390 px browser check against production.

- [ ] **Step 4: Final verification**

Run: `npm test`, confirm production returns HTTP 200 with the new `.header-add-item`, confirm zero browser console errors, and verify local/remote commit hashes match.

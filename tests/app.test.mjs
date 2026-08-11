import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

import {
  PENDING_SETTLEMENT_MS,
  resolveLanguage,
  sortPackingItems,
  toggleChecked,
} from "../app.js";
import { FILTERS, PRESETS } from "../data.js";

test("uses the approved local Lucide assets for every trip chip", () => {
  const approved = new Set([
    "backpack", "building-2", "globe", "briefcase", "mountain-snow", "mountain",
    "footprints", "umbrella", "calendar-days", "plane", "car", "snowflake", "sun",
    "laptop", "camera", "tent", "waves", "baby",
  ]);

  for (const { icon } of [...PRESETS, ...FILTERS]) {
    assert.equal(approved.has(icon), true, `${icon} must use the approved Lucide name`);
    const path = `assets/icons/${icon}.svg`;
    assert.equal(fs.existsSync(path), true, `${path} must be shipped locally`);
    assert.match(fs.readFileSync(path, "utf8"), /<svg[^>]+viewBox="0 0 24 24"/);
  }
});

test("renders chip icons as local colourable masks instead of text glyphs", () => {
  const source = fs.readFileSync("app.js", "utf8");
  const css = fs.readFileSync("styles.css", "utf8");

  assert.match(source, /function iconMask\(name\)/);
  assert.match(source, /\.\/assets\/icons\/\$\{name\}\.svg/);
  assert.match(source, /--chip-color:\$\{filter\.color\}/);
  assert.doesNotMatch(source, /const ICONS\s*=/);
  assert.equal(FILTERS.every(({ color }) => /^oklch\(/.test(color)), true);
  assert.match(css, /\.chip__icon\s*\{[^}]*inline-size:\s*15px[^}]*block-size:\s*15px/s);
  assert.match(css, /\.chip--filter \.chip__icon\s*\{[^}]*inline-size:\s*13px[^}]*block-size:\s*13px/s);
  assert.match(css, /mask:\s*var\(--icon-url\) center\s*\/\s*contain no-repeat/);
});

test("resolves language from saved choice, locale, then timezone", () => {
  assert.equal(resolveLanguage("en", ["sk-SK"], "Europe/Bratislava"), "en");
  assert.equal(resolveLanguage(null, ["cs-CZ"], "Europe/London"), "sk");
  assert.equal(resolveLanguage(null, ["en-GB"], "Europe/Bratislava"), "sk");
  assert.equal(resolveLanguage(null, ["de-DE"], "Europe/Berlin"), "en");
});

test("leaves newly checked items in place until they settle", () => {
  const items = [{ id: "a" }, { id: "b" }, { id: "c" }];
  assert.deepEqual(sortPackingItems(items, { b: true }, {}).map((item) => item.id), ["a", "b", "c"]);
  assert.deepEqual(sortPackingItems(items, { b: true }, { b: true }).map((item) => item.id), ["a", "c", "b"]);
  assert.equal(PENDING_SETTLEMENT_MS, 2000);
});

test("undoing a pending check removes its settlement state", () => {
  const checked = toggleChecked({ checked: { a: true }, settled: { a: true } }, "a");
  assert.deepEqual(checked, { checked: {}, settled: {} });
  const unchecked = toggleChecked({ checked: {}, settled: {} }, "a");
  assert.deepEqual(unchecked, { checked: { a: true }, settled: {} });
});

test("wires the packing behaviors without remote services", () => {
  const source = fs.readFileSync("app.js", "utf8");
  assert.match(source, /navigator\.wakeLock\.request\("screen"\)/);
  assert.match(source, /addEventListener\("scroll"[^]*passive:\s*true/);
  assert.match(source, /setTimeout\([^]*PENDING_SETTLEMENT_MS/);
  assert.match(source, /data-promote-item/);
  assert.match(source, /showModal\(\)/);
  assert.match(source, /saveState\(/);
  assert.doesNotMatch(source, /fetch\(|XMLHttpRequest|WebSocket/);
});

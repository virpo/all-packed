import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

import {
  PENDING_SETTLEMENT_MS,
  resolveLanguage,
  sortPackingItems,
  toggleChecked,
} from "../app.js";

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

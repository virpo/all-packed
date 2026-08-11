import test from "node:test";
import assert from "node:assert/strict";

import {
  STORAGE_KEY,
  defaultState,
  loadState,
  restoreInventory,
  sanitizeState,
  saveState,
  startNewTrip,
} from "../state.js";

function memoryStorage(initial = {}) {
  const values = new Map(Object.entries(initial));
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    snapshot: () => Object.fromEntries(values),
  };
}

test("uses the All Packed storage namespace", () => {
  assert.equal(STORAGE_KEY, "allpacked.v1");
});

test("creates a stable first-trip state", () => {
  assert.deepEqual(defaultState("sk"), {
    version: 1,
    language: "sk",
    presetId: "weekend",
    filters: [],
    days: 3,
    checked: {},
    settled: {},
    added: {},
    unlikelyOpen: true,
    inventory: { customItems: [], renamed: {}, hidden: {} },
  });
});

test("new trip clears progress but preserves personal inventory and language", () => {
  const state = defaultState("sk");
  state.presetId = "ski";
  state.filters = ["kid", "cold"];
  state.days = 8;
  state.checked.passport = true;
  state.settled.passport = true;
  state.added.umbrella = true;
  state.inventory.hidden.guitar = true;
  state.inventory.customItems.push({ id: "custom-cpap", sk: "CPAP", en: "CPAP", category: "gear", base: 100, tags: [] });
  const next = startNewTrip(state);
  assert.equal(next.language, "sk");
  assert.equal(next.presetId, "weekend");
  assert.equal(next.days, 3);
  assert.deepEqual(next.filters, []);
  assert.deepEqual(next.checked, {});
  assert.deepEqual(next.settled, {});
  assert.deepEqual(next.added, {});
  assert.equal(next.inventory.hidden.guitar, true);
  assert.equal(next.inventory.customItems.length, 1);
});

test("restoring inventory does not erase the current trip", () => {
  const state = defaultState("en");
  state.checked.passport = true;
  state.inventory.hidden.guitar = true;
  const next = restoreInventory(state);
  assert.equal(next.checked.passport, true);
  assert.deepEqual(next.inventory, { customItems: [], renamed: {}, hidden: {} });
});

test("sanitizes corrupt persisted fields independently", () => {
  const next = sanitizeState({
    version: 1,
    language: "xx",
    presetId: "unknown",
    filters: ["cold", "invalid", "cold"],
    days: -9,
    checked: "bad",
    settled: { passport: 1 },
    added: { umbrella: true },
    inventory: { customItems: "bad", renamed: null, hidden: { guitar: true } },
  });
  assert.equal(next.language, null);
  assert.equal(next.presetId, "weekend");
  assert.deepEqual(next.filters, ["cold"]);
  assert.equal(next.days, 3);
  assert.deepEqual(next.checked, {});
  assert.deepEqual(next.settled, { passport: true });
  assert.deepEqual(next.added, { umbrella: true });
  assert.deepEqual(next.inventory, { customItems: [], renamed: {}, hidden: { guitar: true } });
});

test("caps valid trip duration to sixty days", () => {
  assert.equal(sanitizeState({ days: 99 }).days, 60);
  assert.equal(sanitizeState({ days: 1 }).days, 1);
});

test("loads and saves a sanitized versioned record", () => {
  const storage = memoryStorage();
  const state = defaultState("en");
  state.days = 5;
  assert.equal(saveState(storage, state), true);
  assert.equal(loadState(storage).days, 5);
  assert.match(storage.snapshot()[STORAGE_KEY], /"version":1/);
});

test("keeps working when storage access fails", () => {
  const broken = {
    getItem: () => { throw new Error("blocked"); },
    setItem: () => { throw new Error("full"); },
  };
  assert.deepEqual(loadState(broken), defaultState());
  assert.equal(saveState(broken, defaultState()), false);
});

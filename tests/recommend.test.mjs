import test from "node:test";
import assert from "node:assert/strict";

import { CATEGORIES, FILTERS, ITEMS, PRESETS } from "../data.js";
import {
  buildPackingList,
  scoreItem,
  suggestQuantity,
} from "../recommend.js";

const activeIds = (list) => list.sections.flatMap((section) => section.items.map((item) => item.id));

test("puts everyday essentials into a short weekend", () => {
  const list = buildPackingList({ items: ITEMS, presetId: "weekend", filters: [], days: 3 });
  for (const id of ["tshirt", "socks", "boxers", "toothbrush", "passport", "phonecharger"]) {
    assert.ok(activeIds(list).includes(id), `${id} should be active`);
  }
});

test("keeps specialist gear out until its trip signal is active", () => {
  const weekend = buildPackingList({ items: ITEMS, presetId: "weekend", filters: [], days: 3 });
  const skiing = buildPackingList({ items: ITEMS, presetId: "ski", filters: [], days: 3 });
  assert.equal(activeIds(weekend).includes("skis"), false);
  assert.equal(activeIds(skiing).includes("skis"), true);
  assert.equal(activeIds(skiing).includes("skiboots"), true);
});

test("keeps Oliver isolated unless the child filter is selected", () => {
  const solo = buildPackingList({ items: ITEMS, presetId: "weekend", filters: [], days: 3 });
  const family = buildPackingList({ items: ITEMS, presetId: "weekend", filters: ["kid"], days: 3 });
  assert.equal(activeIds(solo).some((id) => id.startsWith("kid-")), false);
  assert.equal(solo.unlikely.some((item) => item.id.startsWith("kid-")), false);
  assert.ok(activeIds(family).includes("kid-nappies"));
  assert.ok(activeIds(family).includes("kid-pacifier"));
});

test("sorts probably-not-needed items by decreasing relevance", () => {
  const list = buildPackingList({ items: ITEMS, presetId: "weekend", filters: [], days: 3 });
  const scores = list.unlikely.map((item) => item.score);
  assert.deepEqual(scores, [...scores].sort((a, b) => b - a));
  assert.equal(list.unlikely.at(-1).id, "examnotes");
});

test("honors hidden, renamed, custom, and promoted inventory overrides", () => {
  const list = buildPackingList({
    items: ITEMS,
    presetId: "weekend",
    filters: [],
    days: 3,
    inventory: {
      hidden: { guitar: true },
      renamed: { tshirt: { sk: "tričká na cestu", en: "travel T-shirts" } },
      customItems: [{ id: "custom-cpap", sk: "CPAP", en: "CPAP", category: "gear", base: 100, tags: [], exclude: [], quantity: null }],
    },
    added: { umbrella: true },
  });
  const active = list.sections.flatMap((section) => section.items);
  assert.equal(list.unlikely.some((item) => item.id === "guitar"), false);
  assert.equal(active.find((item) => item.id === "tshirt").en, "travel T-shirts");
  assert.ok(active.some((item) => item.id === "custom-cpap"));
  assert.ok(active.some((item) => item.id === "umbrella"));
});

test("suggests deliberately lean quantities", () => {
  assert.equal(suggestQuantity(ITEMS.find((item) => item.id === "tshirt"), 3), 3);
  assert.equal(suggestQuantity(ITEMS.find((item) => item.id === "tshirt"), 30), 7);
  assert.equal(suggestQuantity(ITEMS.find((item) => item.id === "socks"), 3), 4);
  assert.equal(suggestQuantity(ITEMS.find((item) => item.id === "socks"), 30), 8);
  assert.equal(suggestQuantity(ITEMS.find((item) => item.id === "trousers"), 14), 3);
  assert.equal(suggestQuantity(ITEMS.find((item) => item.id === "passport"), 14), null);
});

test("uses deterministic additive scores with exclusions dominating", () => {
  const item = { base: 20, tags: ["cold"], exclude: ["hot"] };
  assert.ok(scoreItem(item, { tags: ["cold"] }) > 55);
  assert.ok(scoreItem(item, { tags: ["cold", "hot"] }) < 0);
});

test("contains complete bilingual public data and valid references", () => {
  const categoryIds = new Set(CATEGORIES.map((category) => category.id));
  const filterIds = new Set(FILTERS.map((filter) => filter.id));
  for (const value of [...CATEGORIES, ...PRESETS, ...FILTERS, ...ITEMS]) {
    assert.ok(value.sk?.trim(), `${value.id} missing sk`);
    assert.ok(value.en?.trim(), `${value.id} missing en`);
  }
  for (const item of ITEMS) assert.ok(categoryIds.has(item.category), `${item.id} has unknown category`);
  for (const preset of PRESETS) {
    for (const tag of preset.tags) assert.ok(filterIds.has(tag), `${preset.id} uses unknown ${tag}`);
  }
  assert.equal(new Set(ITEMS.map((item) => item.id)).size, ITEMS.length);
});

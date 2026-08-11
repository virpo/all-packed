import { CATEGORIES, PRESETS } from "./data.js";

export const ACTIVE_THRESHOLD = 55;
export const TAG_BONUS = 65;
export const EXCLUSION_PENALTY = 120;

export function suggestQuantity(item, days) {
  const count = Math.max(1, Math.min(60, Number(days) || 1));
  const strategies = {
    tshirts: () => Math.min(7, Math.max(1, Math.ceil(count * 0.6) + 1)),
    dailyPlusOne: () => Math.min(8, count + 1),
    trousers: () => Math.min(3, Math.max(1, Math.ceil(count / 4))),
    warmLayers: () => Math.min(2, Math.max(1, Math.ceil(count / 7))),
  };
  return item.quantity && strategies[item.quantity] ? strategies[item.quantity]() : null;
}

export function scoreItem(item, context) {
  const active = new Set(context.tags ?? []);
  const matches = (item.tags ?? []).filter((tag) => active.has(tag)).length;
  const excluded = (item.exclude ?? []).some((tag) => active.has(tag));
  return item.base + matches * TAG_BONUS - (excluded ? EXCLUSION_PENALTY : 0);
}

function applyInventory(items, inventory = {}) {
  const hidden = inventory.hidden ?? {};
  const renamed = inventory.renamed ?? {};
  const customItems = Array.isArray(inventory.customItems) ? inventory.customItems : [];
  return [...items, ...customItems]
    .filter((item) => !hidden[item.id])
    .map((item) => renamed[item.id] ? { ...item, ...renamed[item.id] } : item);
}

export function buildPackingList({
  items,
  presetId = "weekend",
  filters = [],
  days = 3,
  inventory = {},
  added = {},
} = {}) {
  const preset = PRESETS.find((candidate) => candidate.id === presetId) ?? PRESETS[0];
  const tags = [...new Set([...(preset.tags ?? []), ...filters])];
  const hasKid = tags.includes("kid");
  const ranked = applyInventory(items ?? [], inventory)
    .filter((item) => hasKid || item.category !== "kid")
    .map((item) => ({ ...item, score: scoreItem(item, { tags }), suggested: suggestQuantity(item, days) }));

  const active = ranked.filter((item) => added[item.id] || item.score >= ACTIVE_THRESHOLD);
  const unlikely = ranked
    .filter((item) => !added[item.id] && item.score < ACTIVE_THRESHOLD)
    .sort((a, b) => b.score - a.score || b.base - a.base || a.id.localeCompare(b.id));

  const sections = CATEGORIES.map((category) => ({
    ...category,
    items: active
      .filter((item) => item.category === category.id)
      .sort((a, b) => b.score - a.score || b.base - a.base || a.id.localeCompare(b.id)),
  })).filter((section) => section.items.length);

  return {
    sections,
    unlikely,
    totals: { active: active.length, unlikely: unlikely.length },
  };
}

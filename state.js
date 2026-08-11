import { CATEGORIES, FILTERS, PRESETS } from "./data.js";

export const STORAGE_KEY = "allpacked.v1";

const presetIds = new Set(PRESETS.map((preset) => preset.id));
const filterIds = new Set(FILTERS.map((filter) => filter.id));
const categoryIds = new Set(CATEGORIES.map((category) => category.id));

export function defaultState(language = null) {
  return {
    version: 1,
    language: language === "sk" || language === "en" ? language : null,
    presetId: "weekend",
    filters: [],
    days: 3,
    checked: {},
    settled: {},
    added: {},
    unlikelyOpen: true,
    inventory: { customItems: [], renamed: {}, hidden: {} },
  };
}

function boolMap(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  return Object.fromEntries(Object.entries(value).filter(([, enabled]) => Boolean(enabled)).map(([key]) => [key, true]));
}

function textMap(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  return Object.fromEntries(Object.entries(value).flatMap(([id, labels]) => {
    if (!labels || typeof labels !== "object") return [];
    const sk = typeof labels.sk === "string" ? labels.sk.trim() : "";
    const en = typeof labels.en === "string" ? labels.en.trim() : "";
    return sk || en ? [[id, { sk: sk || en, en: en || sk }]] : [];
  }));
}

function customItems(value) {
  if (!Array.isArray(value)) return [];
  const seen = new Set();
  return value.flatMap((item) => {
    if (!item || typeof item !== "object" || typeof item.id !== "string" || seen.has(item.id)) return [];
    const sk = typeof item.sk === "string" ? item.sk.trim() : "";
    const en = typeof item.en === "string" ? item.en.trim() : "";
    if ((!sk && !en) || !categoryIds.has(item.category)) return [];
    seen.add(item.id);
    return [{
      id: item.id,
      sk: sk || en,
      en: en || sk,
      category: item.category,
      base: Number.isFinite(item.base) ? Math.max(0, Math.min(100, item.base)) : 100,
      tags: Array.isArray(item.tags) ? [...new Set(item.tags.filter((tag) => filterIds.has(tag)))] : [],
      exclude: [],
      quantity: null,
    }];
  });
}

export function sanitizeState(value) {
  const clean = defaultState();
  if (!value || typeof value !== "object" || Array.isArray(value)) return clean;
  clean.language = value.language === "sk" || value.language === "en" ? value.language : null;
  clean.presetId = presetIds.has(value.presetId) ? value.presetId : "weekend";
  clean.filters = Array.isArray(value.filters)
    ? [...new Set(value.filters.filter((filter) => filterIds.has(filter)))]
    : [];
  clean.days = Number.isFinite(Number(value.days)) && Number(value.days) > 0
    ? Math.max(1, Math.min(60, Math.round(Number(value.days))))
    : 3;
  clean.checked = boolMap(value.checked);
  clean.settled = boolMap(value.settled);
  clean.added = boolMap(value.added);
  clean.unlikelyOpen = typeof value.unlikelyOpen === "boolean" ? value.unlikelyOpen : true;
  const inventory = value.inventory && typeof value.inventory === "object" ? value.inventory : {};
  clean.inventory = {
    customItems: customItems(inventory.customItems),
    renamed: textMap(inventory.renamed),
    hidden: boolMap(inventory.hidden),
  };
  return clean;
}

export function loadState(storage = globalThis.localStorage) {
  try {
    const raw = storage?.getItem(STORAGE_KEY);
    return raw ? sanitizeState(JSON.parse(raw)) : defaultState();
  } catch {
    return defaultState();
  }
}

export function saveState(storage = globalThis.localStorage, state) {
  try {
    storage?.setItem(STORAGE_KEY, JSON.stringify(sanitizeState(state)));
    return true;
  } catch {
    return false;
  }
}

export function startNewTrip(state) {
  return {
    ...sanitizeState(state),
    presetId: "weekend",
    filters: [],
    days: 3,
    checked: {},
    settled: {},
    added: {},
  };
}

export function restoreInventory(state) {
  return {
    ...sanitizeState(state),
    inventory: { customItems: [], renamed: {}, hidden: {} },
  };
}

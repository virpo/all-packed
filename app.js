import { CATEGORIES, COPY, FILTERS, ITEMS, PRESETS } from "./data.js";
import { buildPackingList } from "./recommend.js";
import {
  defaultState,
  loadState,
  restoreInventory,
  saveState,
  startNewTrip,
} from "./state.js";

export const PENDING_SETTLEMENT_MS = 2000;

const UI = {
  sk: {
    title: "All Packed · pokojné balenie",
    tripSetup: "Nastavenie cesty",
    preset: "Typ cesty",
    filters: "Detaily cesty",
    less: "O deň menej",
    more: "O deň viac",
    name: "Názov",
    translation: "Anglický názov",
    optional: "nepovinné",
    category: "Kategória",
    when: "Kedy sa má zobrazovať",
    save: "Uložiť",
    remove: "Odstrániť",
    close: "Zavrieť",
    edit: "Upraviť",
    addToList: "Pridať do zoznamu",
    newConfirm: "Začať novú cestu a zmazať zaškrtnutia?",
    restoreConfirm: "Obnoviť pôvodné názvy a odstrániť vlastné úpravy?",
    storageError: "Zmeny sa teraz nedajú uložiť. Tento zoznam však môžeš dokončiť.",
  },
  en: {
    title: "All Packed · calm packing",
    tripSetup: "Trip setup",
    preset: "Trip preset",
    filters: "Trip details",
    less: "One day less",
    more: "One day more",
    name: "Name",
    translation: "Slovak name",
    optional: "optional",
    category: "Category",
    when: "Show it for",
    save: "Save",
    remove: "Remove",
    close: "Close",
    edit: "Edit",
    addToList: "Add to list",
    newConfirm: "Start a new trip and clear packed items?",
    restoreConfirm: "Restore original names and remove your inventory changes?",
    storageError: "Changes cannot be saved right now. You can still finish this list.",
  },
};

const ICONS = {
  backpack: "◒", city: "▥", globe: "◎", briefcase: "▰", ski: "⌁", mountain: "⌃", boot: "◜", sun: "☀",
  calendar: "◫", plane: "✈", car: "▱", snow: "✣", camera: "◉", tent: "⌂", waves: "≈", kid: "●",
};

export function resolveLanguage(saved, languages = [], timezone = "") {
  if (saved === "sk" || saved === "en") return saved;
  if ((languages ?? []).some((value) => /^(sk|cs)(-|$)/i.test(String(value)))) return "sk";
  if (/bratislava|prague/i.test(timezone ?? "")) return "sk";
  return "en";
}

export function sortPackingItems(items, checked, settled) {
  return items
    .map((item, index) => ({ item, index }))
    .sort((a, b) => {
      const aDone = Boolean(checked[a.item.id] && settled[a.item.id]);
      const bDone = Boolean(checked[b.item.id] && settled[b.item.id]);
      return Number(aDone) - Number(bDone) || a.index - b.index;
    })
    .map(({ item }) => item);
}

export function toggleChecked(state, id) {
  const checked = { ...(state.checked ?? {}) };
  const settled = { ...(state.settled ?? {}) };
  if (checked[id]) {
    delete checked[id];
    delete settled[id];
  } else {
    checked[id] = true;
    delete settled[id];
  }
  return { checked, settled };
}

const escapeHtml = (value) => String(value ?? "")
  .replaceAll("&", "&amp;")
  .replaceAll("<", "&lt;")
  .replaceAll(">", "&gt;")
  .replaceAll('"', "&quot;")
  .replaceAll("'", "&#039;");

function boot() {
  let state = loadState();
  let language = resolveLanguage(
    state.language,
    navigator.languages?.length ? navigator.languages : [navigator.language],
    Intl.DateTimeFormat().resolvedOptions().timeZone,
  );
  let wakeLock = null;
  let storageWarningShown = false;
  const pending = new Map();
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const nodes = {
    controls: document.querySelector(".controls"),
    subtitle: document.querySelector("[data-subtitle]"),
    presets: document.querySelector("[data-presets]"),
    filters: document.querySelector("[data-filters]"),
    duration: document.querySelector("[data-duration]"),
    days: document.querySelector("[data-days]"),
    daysLabel: document.querySelector("[data-days-label]"),
    sections: document.querySelector("[data-sections]"),
    success: document.querySelector("[data-success]"),
    unlikely: document.querySelector("[data-unlikely]"),
    unlikelyToggle: document.querySelector("[data-unlikely-toggle]"),
    unlikelyTitle: document.querySelector("[data-unlikely-title]"),
    unlikelyHint: document.querySelector("[data-unlikely-hint]"),
    unlikelyCount: document.querySelector("[data-unlikely-count]"),
    unlikelyItems: document.querySelector("[data-unlikely-items]"),
    progress: document.querySelector("[data-progress]"),
    addLabel: document.querySelector("[data-add-label]"),
    newTrip: document.querySelector("[data-new-trip]"),
    restore: document.querySelector("[data-restore-inventory]"),
    wakeNote: document.querySelector("[data-wake-note]"),
    wakeLabel: document.querySelector("[data-wake-label]"),
    live: document.querySelector("[data-live]"),
    dialog: document.querySelector("[data-item-dialog]"),
    form: document.querySelector("[data-item-form]"),
  };

  function say(message) {
    nodes.live.textContent = "";
    requestAnimationFrame(() => { nodes.live.textContent = message; });
  }

  function persist() {
    if (saveState(localStorage, state)) return;
    if (!storageWarningShown) {
      storageWarningShown = true;
      say(UI[language].storageError);
    }
  }

  function rowPositions() {
    return Object.fromEntries([...document.querySelectorAll("[data-item-id]")].map((row) => [row.dataset.itemId, row.getBoundingClientRect().top]));
  }

  function animateFrom(before) {
    if (!before || reducedMotion.matches) return;
    for (const row of document.querySelectorAll("[data-item-id]")) {
      const previous = before[row.dataset.itemId];
      if (previous == null) continue;
      const delta = previous - row.getBoundingClientRect().top;
      if (Math.abs(delta) > 1 && Math.abs(delta) < 3000) {
        row.animate([{ transform: `translateY(${delta}px)` }, { transform: "translateY(0)" }], {
          duration: 320,
          easing: "cubic-bezier(.2,.75,.2,1)",
        });
      }
    }
  }

  function checkSvg() {
    return '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 6.3 4.6 8.9 10 3.2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path></svg>';
  }

  function renderPresets() {
    nodes.presets.innerHTML = PRESETS.map((preset) => `
      <button class="chip" type="button" data-preset="${preset.id}" aria-pressed="${preset.id === state.presetId}">
        <span class="chip__icon" aria-hidden="true">${ICONS[preset.icon] ?? "·"}</span>${escapeHtml(preset[language])}
      </button>`).join("");
    nodes.filters.innerHTML = FILTERS.map((filter) => `
      <button class="chip chip--filter" type="button" data-filter="${filter.id}" aria-pressed="${state.filters.includes(filter.id)}">
        <span class="chip__icon" aria-hidden="true">${ICONS[filter.icon] ?? "·"}</span>${escapeHtml(filter[language])}
      </button>`).join("");
  }

  function renderSections(list) {
    nodes.sections.innerHTML = list.sections.map((section) => {
      const rows = sortPackingItems(section.items, state.checked, state.settled);
      const done = rows.filter((item) => state.checked[item.id]).length;
      return `<section class="section" style="--category:${section.color}">
        <div class="section__head"><h2 class="section__title">${escapeHtml(section[language])}</h2><span class="section__count">${done}/${rows.length}</span></div>
        <div class="section__items">${rows.map((item) => {
          const checked = Boolean(state.checked[item.id]);
          const quantity = item.suggested && item.suggested > 1 ? `<span class="item-row__quantity">(${item.suggested})</span>` : "";
          return `<div class="item-row" data-item-id="${item.id}" data-checked="${checked}">
            <button class="item-row__toggle" type="button" data-toggle-item="${item.id}" aria-label="${escapeHtml(item[language])}" aria-pressed="${checked}"></button>
            <span class="check">${checkSvg()}</span>
            <span class="item-row__label">${escapeHtml(item[language])}${quantity}</span>
            <button class="item-row__edit" type="button" data-edit-item="${item.id}" aria-label="${UI[language].edit} ${escapeHtml(item[language])}">•••</button>
          </div>`;
        }).join("")}</div>
      </section>`;
    }).join("");
  }

  function renderUnlikely(list) {
    nodes.unlikely.hidden = list.unlikely.length === 0;
    nodes.unlikelyToggle.setAttribute("aria-expanded", String(state.unlikelyOpen));
    nodes.unlikelyCount.textContent = String(list.unlikely.length);
    nodes.unlikelyHint.hidden = !state.unlikelyOpen;
    nodes.unlikelyItems.hidden = !state.unlikelyOpen;
    nodes.unlikelyItems.innerHTML = state.unlikelyOpen ? list.unlikely.map((item) => {
      const category = CATEGORIES.find((entry) => entry.id === item.category);
      return `<button class="unlikely-row" type="button" data-promote-item="${item.id}" style="--category:${category.color}">
        <span class="unlikely-row__dot"></span><span class="unlikely-row__label">${escapeHtml(item[language])}</span>
        <span class="unlikely-row__category">${escapeHtml(category[language])}</span><span class="unlikely-row__add" aria-hidden="true">+</span>
      </button>`;
    }).join("") : "";
  }

  function renderProgress(list) {
    const all = list.sections.flatMap((section) => section.items);
    const done = all.filter((item) => state.checked[item.id]).length;
    const total = all.length;
    const complete = total > 0 && done === total;
    const percentage = total ? done / total : 0;
    nodes.progress.querySelector(".progress__text").textContent = complete ? COPY[language].allPacked : `${done}/${total}`;
    const ring = nodes.progress.querySelector(".progress__value");
    ring.style.strokeDasharray = `${(56.55 * percentage).toFixed(2)} 56.55`;
    ring.style.stroke = complete ? "oklch(0.62 0.14 145)" : "var(--blue)";
    nodes.success.hidden = !complete;
    nodes.success.textContent = complete ? `✓ ${COPY[language].done}` : "";
  }

  function renderStaticCopy() {
    const copy = COPY[language];
    const ui = UI[language];
    document.documentElement.lang = language;
    document.title = ui.title;
    nodes.subtitle.textContent = copy.subtitle;
    nodes.controls.setAttribute("aria-label", ui.tripSetup);
    nodes.presets.setAttribute("aria-label", ui.preset);
    nodes.filters.setAttribute("aria-label", ui.filters);
    nodes.duration.setAttribute("aria-label", language === "sk" ? "Dĺžka cesty" : "Trip length");
    document.querySelector("[data-days-down]").setAttribute("aria-label", ui.less);
    document.querySelector("[data-days-up]").setAttribute("aria-label", ui.more);
    nodes.days.textContent = String(state.days);
    nodes.daysLabel.textContent = state.days === 1 ? copy.oneDay : copy.days;
    nodes.unlikelyTitle.textContent = copy.unlikely;
    nodes.unlikelyHint.textContent = copy.unlikelyHint;
    nodes.addLabel.textContent = copy.add;
    nodes.newTrip.textContent = copy.newTrip;
    nodes.restore.textContent = copy.restore;
    nodes.wakeLabel.textContent = copy.wake;
    for (const button of document.querySelectorAll("[data-language]")) button.setAttribute("aria-pressed", String(button.dataset.language === language));
  }

  function renderApp(before = null) {
    const list = buildPackingList({
      items: ITEMS,
      presetId: state.presetId,
      filters: state.filters,
      days: state.days,
      inventory: state.inventory,
      added: state.added,
    });
    renderStaticCopy();
    renderPresets();
    renderSections(list);
    renderUnlikely(list);
    renderProgress(list);
    requestAnimationFrame(() => animateFrom(before));
  }

  function settlePending(ids = [...pending.keys()]) {
    const targets = ids.filter((id) => state.checked[id] && !state.settled[id]);
    if (!targets.length) return;
    const before = rowPositions();
    for (const id of targets) {
      clearTimeout(pending.get(id));
      pending.delete(id);
      state.settled[id] = true;
    }
    persist();
    renderApp(before);
  }

  function scheduleSettlement(id) {
    clearTimeout(pending.get(id));
    pending.set(id, setTimeout(() => settlePending([id]), PENDING_SETTLEMENT_MS));
  }

  async function requestWakeLock() {
    if (!("wakeLock" in navigator) || wakeLock) return;
    try {
      wakeLock = await navigator.wakeLock.request("screen");
      nodes.wakeNote.hidden = false;
      wakeLock.addEventListener("release", () => { wakeLock = null; });
    } catch {
      wakeLock = null;
    }
  }

  function findItem(id) {
    const custom = state.inventory.customItems.find((item) => item.id === id);
    const source = custom ?? ITEMS.find((item) => item.id === id);
    if (!source) return null;
    return state.inventory.renamed[id] ? { ...source, ...state.inventory.renamed[id] } : source;
  }

  function translateDialog(editing) {
    const ui = UI[language];
    document.querySelector("[data-item-dialog-title]").textContent = editing ? COPY[language].edit : COPY[language].add;
    document.querySelector("[data-name-label]").textContent = ui.name;
    document.querySelector("[data-translation-label]").innerHTML = `${ui.translation} <small>${ui.optional}</small>`;
    document.querySelector("[data-category-label]").textContent = ui.category;
    document.querySelector("[data-when-label]").textContent = ui.when;
    document.querySelector("[data-save-item]").textContent = ui.save;
    document.querySelector("[data-delete-item]").textContent = ui.remove;
    document.querySelector("[data-close-dialog]").setAttribute("aria-label", ui.close);
  }

  function openItemEditor(id = "") {
    const item = id ? findItem(id) : null;
    const custom = Boolean(item && id.startsWith("custom-"));
    const builtIn = Boolean(item && !custom);
    translateDialog(Boolean(item));
    nodes.form.reset();
    nodes.form.elements.id.value = item?.id ?? "";
    nodes.form.elements.name.value = item?.[language] ?? "";
    nodes.form.elements.translation.value = item?.[language === "sk" ? "en" : "sk"] ?? "";
    nodes.form.elements.category.innerHTML = CATEGORIES.map((category) => `<option value="${category.id}">${escapeHtml(category[language])}</option>`).join("");
    nodes.form.elements.category.value = item?.category ?? "other";
    nodes.form.elements.category.disabled = builtIn;
    document.querySelector("[data-item-tags]").innerHTML = FILTERS.map((filter) => `
      <label><input type="checkbox" name="tags" value="${filter.id}" ${item?.tags?.includes(filter.id) ? "checked" : ""} ${builtIn ? "disabled" : ""}><span>${escapeHtml(filter[language])}</span></label>
    `).join("");
    const deleteButton = document.querySelector("[data-delete-item]");
    deleteButton.hidden = !item;
    deleteButton.dataset.deleteItem = item?.id ?? "";
    nodes.dialog.showModal();
    requestAnimationFrame(() => nodes.form.elements.name.focus());
  }

  function saveItem(formData) {
    const id = String(formData.get("id") || "");
    const name = String(formData.get("name") || "").trim();
    const translation = String(formData.get("translation") || "").trim() || name;
    if (!name) return;
    const labels = language === "sk" ? { sk: name, en: translation } : { en: name, sk: translation };
    if (id && !id.startsWith("custom-")) {
      state.inventory.renamed[id] = labels;
    } else {
      const customId = id || `custom-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
      const next = {
        id: customId,
        ...labels,
        category: String(formData.get("category") || "other"),
        base: 100,
        tags: formData.getAll("tags").map(String),
        exclude: [],
        quantity: null,
      };
      const index = state.inventory.customItems.findIndex((item) => item.id === customId);
      if (index >= 0) state.inventory.customItems[index] = next;
      else state.inventory.customItems.push(next);
      state.added[customId] = true;
    }
    persist();
    nodes.dialog.close();
    renderApp();
  }

  function deleteItem(id) {
    if (id.startsWith("custom-")) {
      state.inventory.customItems = state.inventory.customItems.filter((item) => item.id !== id);
    } else {
      state.inventory.hidden[id] = true;
      delete state.inventory.renamed[id];
    }
    delete state.checked[id];
    delete state.settled[id];
    delete state.added[id];
    persist();
    nodes.dialog.close();
    renderApp();
  }

  document.addEventListener("click", (event) => {
    const target = event.target.closest("button");
    if (!target) return;
    if (target.dataset.preset) {
      state.presetId = target.dataset.preset;
      persist();
      renderApp();
    } else if (target.dataset.filter) {
      const filter = target.dataset.filter;
      state.filters = state.filters.includes(filter) ? state.filters.filter((entry) => entry !== filter) : [...state.filters, filter];
      persist();
      renderApp();
    } else if (target.matches("[data-days-down], [data-days-up]")) {
      state.days = Math.max(1, Math.min(60, state.days + (target.hasAttribute("data-days-up") ? 1 : -1)));
      persist();
      renderApp();
    } else if (target.dataset.toggleItem) {
      const id = target.dataset.toggleItem;
      const wasChecked = Boolean(state.checked[id]);
      const next = toggleChecked(state, id);
      state.checked = next.checked;
      state.settled = next.settled;
      if (wasChecked) {
        clearTimeout(pending.get(id));
        pending.delete(id);
      } else {
        scheduleSettlement(id);
        requestWakeLock();
      }
      persist();
      renderApp();
    } else if (target.dataset.editItem) {
      openItemEditor(target.dataset.editItem);
    } else if (target.dataset.promoteItem) {
      state.added[target.dataset.promoteItem] = true;
      persist();
      renderApp();
    } else if (target.hasAttribute("data-unlikely-toggle")) {
      state.unlikelyOpen = !state.unlikelyOpen;
      persist();
      renderApp();
    } else if (target.hasAttribute("data-add-item")) {
      openItemEditor();
    } else if (target.hasAttribute("data-close-dialog")) {
      nodes.dialog.close();
    } else if (target.dataset.deleteItem) {
      deleteItem(target.dataset.deleteItem);
    } else if (target.hasAttribute("data-new-trip") && window.confirm(UI[language].newConfirm)) {
      for (const timer of pending.values()) clearTimeout(timer);
      pending.clear();
      state = startNewTrip(state);
      persist();
      renderApp();
      window.scrollTo({ top: 0, behavior: reducedMotion.matches ? "auto" : "smooth" });
    } else if (target.hasAttribute("data-restore-inventory") && window.confirm(UI[language].restoreConfirm)) {
      state = restoreInventory(state);
      persist();
      renderApp();
    } else if (target.dataset.language) {
      language = target.dataset.language;
      state.language = language;
      persist();
      renderApp();
    }
  });

  nodes.form.addEventListener("submit", (event) => {
    event.preventDefault();
    saveItem(new FormData(nodes.form));
  });

  nodes.dialog.addEventListener("click", (event) => {
    if (event.target === nodes.dialog) nodes.dialog.close();
  });

  window.addEventListener("scroll", () => {
    if (pending.size) settlePending();
  }, { passive: true });

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible" && Object.keys(state.checked).length) requestWakeLock();
  });

  renderApp();
}

if (typeof document !== "undefined") boot();

/**
 * MathTools UI — wires convert.js to the precision-instrument interface.
 */
(function () {
  "use strict";

  const {
    CATEGORIES,
    POPULAR,
    getCategory,
    getUnit,
    parseInput,
    formatNumber,
    convert,
    describeConversion,
  } = window.MathToolsConvert;

  const STORAGE_KEY = "mathtools.converter.v1";

  const els = {
    categoryRail: document.getElementById("category-rail"),
    fromValue: document.getElementById("from-value"),
    fromUnit: document.getElementById("from-unit"),
    toValue: document.getElementById("to-value"),
    toUnit: document.getElementById("to-unit"),
    swapBtn: document.getElementById("swap-btn"),
    copyBtn: document.getElementById("copy-btn"),
    error: document.getElementById("input-error"),
    formula: document.getElementById("formula-note"),
    popular: document.getElementById("popular-list"),
    toast: document.getElementById("toast"),
  };

  /** @type {{ category: string, from: string, to: string, value: string }} */
  let state = loadState();

  function loadState() {
    const defaults = {
      category: "length",
      from: "km",
      to: "mi",
      value: "1",
    };
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaults;
      const parsed = JSON.parse(raw);
      const cat = getCategory(parsed.category);
      // Migrate older hour id
      let from = parsed.from === "hr" ? "h" : parsed.from;
      let to = parsed.to === "hr" ? "h" : parsed.to;
      const fromOk = cat.units.some((u) => u.id === from);
      const toOk = cat.units.some((u) => u.id === to);
      return {
        category: cat.id,
        from: fromOk ? from : cat.defaults.from,
        to: toOk ? to : cat.defaults.to,
        value: typeof parsed.value === "string" ? parsed.value : "1",
      };
    } catch {
      return defaults;
    }
  }

  function saveState() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          category: state.category,
          from: state.from,
          to: state.to,
          value: state.value,
        })
      );
    } catch {
      /* ignore quota / private mode */
    }
  }

  function showToast(message) {
    els.toast.textContent = message;
    els.toast.hidden = false;
    els.toast.classList.add("is-visible");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => {
      els.toast.classList.remove("is-visible");
      setTimeout(() => {
        els.toast.hidden = true;
      }, 220);
    }, 1600);
  }

  function fillUnitSelect(select, category, selectedId) {
    select.innerHTML = "";
    for (const unit of category.units) {
      const opt = document.createElement("option");
      opt.value = unit.id;
      opt.textContent = `${unit.symbol} — ${unit.label}`;
      if (unit.id === selectedId) opt.selected = true;
      select.appendChild(opt);
    }
  }

  function renderCategoryRail() {
    els.categoryRail.innerHTML = "";
    for (const cat of CATEGORIES) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "category-chip" + (cat.id === state.category ? " is-active" : "");
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", cat.id === state.category ? "true" : "false");
      btn.dataset.category = cat.id;
      btn.textContent = cat.label;
      btn.addEventListener("click", () => setCategory(cat.id));
      els.categoryRail.appendChild(btn);
    }
  }

  function renderPopular() {
    els.popular.innerHTML = "";
    for (const pick of POPULAR) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "popular-chip";
      btn.textContent = pick.label;
      btn.addEventListener("click", () => applyPopular(pick));
      els.popular.appendChild(btn);
    }
  }

  function applyPopular(pick) {
    const cat = getCategory(pick.category);
    state.category = cat.id;
    state.from = pick.from;
    state.to = pick.to;
    state.value = pick.value;
    els.fromValue.value = pick.value;
    renderCategoryRail();
    syncUnitSelects();
    update();
    saveState();
  }

  function setCategory(id) {
    if (id === state.category) return;
    const cat = getCategory(id);
    state.category = cat.id;
    state.from = cat.defaults.from;
    state.to = cat.defaults.to;
    renderCategoryRail();
    syncUnitSelects();
    update();
    saveState();
    const active = els.categoryRail.querySelector(".is-active");
    if (active) {
      active.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
    }
  }

  function syncUnitSelects() {
    const cat = getCategory(state.category);
    fillUnitSelect(els.fromUnit, cat, state.from);
    fillUnitSelect(els.toUnit, cat, state.to);
  }

  function tickResult(el) {
    el.classList.remove("is-ticking");
    void el.offsetWidth;
    el.classList.add("is-ticking");
  }

  function updateFormula() {
    const cat = getCategory(state.category);
    const from = getUnit(cat, state.from);
    const to = getUnit(cat, state.to);
    els.formula.textContent = describeConversion(from, to, cat);
  }

  function update() {
    const cat = getCategory(state.category);
    const from = getUnit(cat, state.from);
    const to = getUnit(cat, state.to);
    const num = parseInput(state.value);

    updateFormula();

    if (num === null) {
      const empty = state.value.trim() === "";
      els.error.hidden = empty;
      els.error.textContent = empty ? "" : "Enter a valid number";
      els.toValue.textContent = empty ? "" : "—";
      els.toValue.classList.toggle("is-error", !empty);
      els.copyBtn.disabled = true;
      return;
    }

    els.error.hidden = true;
    els.toValue.classList.remove("is-error");
    const result = convert(num, from, to, cat);
    const formatted = formatNumber(result);
    if (els.toValue.textContent !== formatted) {
      els.toValue.textContent = formatted;
      tickResult(els.toValue);
    }
    els.copyBtn.disabled = !Number.isFinite(result);
  }

  function swap() {
    const prevFrom = state.from;
    const prevTo = state.to;
    const resultText = els.toValue.textContent;

    state.from = prevTo;
    state.to = prevFrom;

    const resultNum = parseInput(resultText);
    if (resultNum !== null && els.error.hidden) {
      state.value = formatNumber(resultNum);
      els.fromValue.value = state.value;
    }

    els.swapBtn.classList.add("is-rotating");
    setTimeout(() => els.swapBtn.classList.remove("is-rotating"), 420);

    syncUnitSelects();
    update();
    saveState();
  }

  async function copyResult() {
    const text = els.toValue.textContent;
    if (!text || text === "—") return;
    try {
      await navigator.clipboard.writeText(text);
      showToast("Result copied");
      els.copyBtn.classList.add("is-copied");
      setTimeout(() => els.copyBtn.classList.remove("is-copied"), 900);
    } catch {
      showToast("Could not copy");
    }
  }

  function bind() {
    els.fromValue.addEventListener("input", () => {
      state.value = els.fromValue.value;
      update();
      saveState();
    });

    els.fromValue.addEventListener("keydown", (e) => {
      if (e.key === "Enter") e.preventDefault();
    });

    els.fromUnit.addEventListener("change", () => {
      state.from = els.fromUnit.value;
      if (state.from === state.to) {
        const cat = getCategory(state.category);
        const alt = cat.units.find((u) => u.id !== state.from);
        if (alt) {
          state.to = alt.id;
          els.toUnit.value = alt.id;
        }
      }
      update();
      saveState();
    });

    els.toUnit.addEventListener("change", () => {
      state.to = els.toUnit.value;
      if (state.to === state.from) {
        const cat = getCategory(state.category);
        const alt = cat.units.find((u) => u.id !== state.to);
        if (alt) {
          state.from = alt.id;
          els.fromUnit.value = alt.id;
        }
      }
      update();
      saveState();
    });

    els.toValue.addEventListener("focus", () => {
      els.toValue.contentEditable = "true";
      els.toValue.classList.add("is-editing");
    });

    els.toValue.addEventListener("blur", () => {
      els.toValue.contentEditable = "false";
      els.toValue.classList.remove("is-editing");
      const edited = parseInput(els.toValue.textContent);
      if (edited === null) {
        update();
        return;
      }
      const cat = getCategory(state.category);
      const from = getUnit(cat, state.from);
      const to = getUnit(cat, state.to);
      const reverse = convert(edited, to, from, cat);
      state.value = formatNumber(reverse);
      els.fromValue.value = state.value;
      update();
      saveState();
    });

    els.toValue.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        els.toValue.blur();
      }
    });

    els.swapBtn.addEventListener("click", swap);
    els.copyBtn.addEventListener("click", copyResult);

    document.addEventListener("keydown", (e) => {
      if (e.altKey && (e.key === "s" || e.key === "S")) {
        e.preventDefault();
        swap();
      }
    });
  }

  function init() {
    els.fromValue.value = state.value;
    renderCategoryRail();
    renderPopular();
    syncUnitSelects();
    bind();
    update();

    requestAnimationFrame(() => {
      document.body.classList.add("is-ready");
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();

/**
 * MathTools Formula Reference — browse/search UI.
 * Expects window.MATHTOOLS_REFERENCE from data/reference.js
 */
(function () {
  "use strict";

  const STORAGE_KEY = "mathtools.reference.filters.v1";
  const MAX_LIST = 200;

  const TYPE_LABELS = {
    formula: "Formula",
    concept: "Concept",
    identity: "Identity",
    theorem: "Theorem",
    constant: "Constant",
    law: "Law",
    definition: "Definition",
    table: "Table",
    procedure: "Procedure",
  };

  function $(id) {
    return document.getElementById(id);
  }

  function normalize(s) {
    return String(s || "")
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "");
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { q: "", field: "all", type: "all", selected: null };
      const parsed = JSON.parse(raw);
      return {
        q: typeof parsed.q === "string" ? parsed.q : "",
        field: typeof parsed.field === "string" ? parsed.field : "all",
        type: typeof parsed.type === "string" ? parsed.type : "all",
        selected: typeof parsed.selected === "string" ? parsed.selected : null,
      };
    } catch {
      return { q: "", field: "all", type: "all", selected: null };
    }
  }

  function saveState(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* ignore quota */
    }
  }

  function toast(msg) {
    const el = $("toast");
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toast._t);
    toast._t = setTimeout(() => {
      el.hidden = true;
    }, 1600);
  }

  function copyText(text) {
    if (!text) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        () => toast("Copied"),
        () => fallbackCopy(text)
      );
    } else {
      fallbackCopy(text);
    }
  }

  function fallbackCopy(text) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.left = "-9999px";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      toast("Copied");
    } catch {
      toast("Copy failed");
    }
    document.body.removeChild(ta);
  }

  function getCatalog() {
    const data = window.MATHTOOLS_REFERENCE;
    if (!data || !Array.isArray(data.entries) || !Array.isArray(data.fields)) {
      return null;
    }
    return data;
  }

  function buildIndex(entries) {
    return new Map(entries.map((e) => [e.id, e]));
  }

  function countByField(entries) {
    const m = new Map();
    for (const e of entries) {
      m.set(e.field, (m.get(e.field) || 0) + 1);
    }
    return m;
  }

  function matchEntry(entry, qNorm, field, type) {
    if (field !== "all" && entry.field !== field) return false;
    if (type !== "all" && entry.type !== type) return false;
    if (!qNorm) return true;
    const hay = normalize(
      [
        entry.name,
        entry.formula,
        entry.description,
        entry.notes,
        entry.subfield,
        entry.field,
        entry.type,
        ...(entry.tags || []),
        ...((entry.variables || []).map((v) => `${v.symbol} ${v.meaning}`) || []),
      ].join(" ")
    );
    return qNorm.split(/\s+/).filter(Boolean).every((token) => hay.includes(token));
  }

  function renderFieldChips(fields, counts, activeField, onSelect) {
    const host = $("field-filters");
    host.innerHTML = "";

    const allBtn = document.createElement("button");
    allBtn.type = "button";
    allBtn.className = "field-chip" + (activeField === "all" ? " is-active" : "");
    allBtn.innerHTML =
      'All <span class="chip-count">' +
      [...counts.values()].reduce((a, b) => a + b, 0) +
      "</span>";
    allBtn.addEventListener("click", () => onSelect("all"));
    host.appendChild(allBtn);

    for (const f of fields) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "field-chip" + (activeField === f.name ? " is-active" : "");
      btn.title = f.blurb || f.name;
      const n = counts.get(f.name) || 0;
      btn.innerHTML =
        escapeHtml(f.name) + ' <span class="chip-count">' + n + "</span>";
      btn.addEventListener("click", () => onSelect(f.name));
      host.appendChild(btn);
    }
  }

  function fillTypeSelect(entries, active) {
    const sel = $("type-filter");
    const types = [...new Set(entries.map((e) => e.type))].sort();
    sel.innerHTML = '<option value="all">All types</option>';
    for (const t of types) {
      const opt = document.createElement("option");
      opt.value = t;
      opt.textContent = TYPE_LABELS[t] || t;
      sel.appendChild(opt);
    }
    sel.value = types.includes(active) || active === "all" ? active : "all";
  }

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderList(matches, selectedId, onSelect) {
    const host = $("ref-list");
    const empty = $("ref-empty");
    host.innerHTML = "";

    if (!matches.length) {
      empty.hidden = false;
      return;
    }
    empty.hidden = true;

    const slice = matches.slice(0, MAX_LIST);
    for (const entry of slice) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "ref-card" + (entry.id === selectedId ? " is-active" : "");
      btn.setAttribute("role", "listitem");
      btn.dataset.id = entry.id;

      const formula = entry.formula
        ? `<p class="ref-card-formula">${escapeHtml(entry.formula)}</p>`
        : "";
      const desc = entry.description
        ? `<p class="ref-card-desc">${escapeHtml(entry.description)}</p>`
        : "";

      btn.innerHTML =
        `<div class="ref-card-top">` +
        `<h3 class="ref-card-name">${escapeHtml(entry.name)}</h3>` +
        `<span class="ref-badge">${escapeHtml(entry.field)}</span>` +
        `<span class="ref-badge ref-badge-type">${escapeHtml(
          TYPE_LABELS[entry.type] || entry.type
        )}</span>` +
        `</div>${formula}${desc}`;

      btn.addEventListener("click", () => onSelect(entry.id));
      host.appendChild(btn);
    }

    if (matches.length > MAX_LIST) {
      const note = document.createElement("p");
      note.className = "ref-card-desc";
      note.style.padding = "0.5rem 0.25rem";
      note.textContent =
        "Showing first " + MAX_LIST + " of " + matches.length + " matches — refine your search.";
      host.appendChild(note);
    }
  }

  function renderDetail(entry, byId, onRelated, onTag) {
    const host = $("ref-detail");
    if (!entry) {
      host.innerHTML =
        '<div class="ref-detail-placeholder"><p>Select an entry to view its formula, variables, and notes.</p></div>';
      return;
    }

    const badges =
      `<div class="ref-detail-header">` +
      `<span class="ref-badge">${escapeHtml(entry.field)}</span>` +
      (entry.subfield
        ? `<span class="ref-badge">${escapeHtml(entry.subfield)}</span>`
        : "") +
      `<span class="ref-badge ref-badge-type">${escapeHtml(
        TYPE_LABELS[entry.type] || entry.type
      )}</span>` +
      `</div>`;

    const formula = entry.formula
      ? `<pre class="ref-detail-formula">${escapeHtml(entry.formula)}</pre>`
      : "";

    let vars = "";
    if (entry.variables && entry.variables.length) {
      vars =
        `<section class="ref-detail-section"><h3>Variables</h3><ul class="ref-vars">` +
        entry.variables
          .map(
            (v) =>
              `<li><span class="sym">${escapeHtml(v.symbol)}</span><span>${escapeHtml(
                v.meaning
              )}</span></li>`
          )
          .join("") +
        `</ul></section>`;
    }

    const desc = entry.description
      ? `<section class="ref-detail-section"><h3>Description</h3><p>${escapeHtml(
          entry.description
        )}</p></section>`
      : "";

    const notes = entry.notes
      ? `<section class="ref-detail-section"><h3>Notes</h3><p>${escapeHtml(
          entry.notes
        )}</p></section>`
      : "";

    let tags = "";
    if (entry.tags && entry.tags.length) {
      tags =
        `<section class="ref-detail-section"><h3>Tags</h3><div class="ref-tags">` +
        entry.tags
          .map(
            (t) =>
              `<button type="button" class="ref-tag" data-tag="${escapeHtml(t)}">${escapeHtml(
                t
              )}</button>`
          )
          .join("") +
        `</div></section>`;
    }

    let related = "";
    const rel = (entry.related || []).map((id) => byId.get(id)).filter(Boolean);
    if (rel.length) {
      related =
        `<section class="ref-detail-section"><h3>Related</h3><div class="ref-related">` +
        rel
          .map(
            (r) =>
              `<button type="button" class="ref-related-btn" data-related="${escapeHtml(
                r.id
              )}">${escapeHtml(r.name)}</button>`
          )
          .join("") +
        `</div></section>`;
    }

    const copyBits = [];
    if (entry.formula) copyBits.push(entry.formula);
    copyBits.push(entry.name + (entry.description ? " — " + entry.description : ""));

    const actions =
      `<div class="ref-copy-row">` +
      (entry.formula
        ? `<button type="button" class="copy-btn" id="copy-formula"><span class="copy-label">Copy formula</span></button>`
        : "") +
      `<button type="button" class="copy-btn" id="copy-entry"><span class="copy-label">Copy entry</span></button>` +
      `</div>`;

    host.innerHTML =
      badges +
      `<h2 class="ref-detail-title">${escapeHtml(entry.name)}</h2>` +
      formula +
      desc +
      vars +
      notes +
      tags +
      related +
      actions;

    const cf = $("copy-formula");
    if (cf) cf.addEventListener("click", () => copyText(entry.formula));
    const ce = $("copy-entry");
    if (ce) {
      ce.addEventListener("click", () =>
        copyText(
          [
            entry.name,
            entry.formula,
            entry.description,
            entry.notes,
            (entry.variables || [])
              .map((v) => `${v.symbol}: ${v.meaning}`)
              .join("; "),
          ]
            .filter(Boolean)
            .join("\n")
        )
      );
    }

    host.querySelectorAll("[data-related]").forEach((btn) => {
      btn.addEventListener("click", () => onRelated(btn.getAttribute("data-related")));
    });
    host.querySelectorAll("[data-tag]").forEach((btn) => {
      btn.addEventListener("click", () => onTag(btn.getAttribute("data-tag")));
    });
  }

  function initThemeToggle() {
    if (window.MathToolsTheme && typeof window.MathToolsTheme.initThemeToggle === "function") {
      window.MathToolsTheme.initThemeToggle();
    }
  }

  function boot() {
    const catalog = getCatalog();
    if (!catalog) {
      $("ref-empty").hidden = false;
      $("ref-empty").textContent =
        "Reference data failed to load. Ensure data/reference.js is present.";
      document.body.classList.add("is-ready");
      return;
    }

    const entries = catalog.entries;
    const fields = catalog.fields;
    const byId = buildIndex(entries);
    const counts = countByField(entries);
    const state = loadState();

    $("ref-total").textContent = String(entries.length);
    $("ref-fields").textContent = String(fields.length);

    fillTypeSelect(entries, state.type);
    initThemeToggle();

    const search = $("ref-search");
    search.value = state.q;

    function refresh() {
      const qNorm = normalize(state.q);
      const matches = entries.filter((e) =>
        matchEntry(e, qNorm, state.field, state.type)
      );
      $("ref-shown").textContent = String(matches.length);

      if (state.selected && !matches.some((m) => m.id === state.selected)) {
        /* keep selection if it exists in catalog even when filtered out */
      }
      if (!state.selected && matches.length) state.selected = matches[0].id;
      if (state.selected && !byId.has(state.selected) && matches.length) {
        state.selected = matches[0].id;
      }

      renderFieldChips(fields, counts, state.field, (field) => {
        state.field = field;
        saveState(state);
        refresh();
      });

      renderList(matches, state.selected, (id) => {
        state.selected = id;
        saveState(state);
        refresh();
        const detail = $("ref-detail");
        if (detail) detail.scrollIntoView({ behavior: "smooth", block: "nearest" });
      });

      renderDetail(
        byId.get(state.selected),
        byId,
        (id) => {
          state.selected = id;
          state.field = "all";
          state.type = "all";
          $("type-filter").value = "all";
          saveState(state);
          refresh();
        },
        (tag) => {
          state.q = tag;
          search.value = tag;
          saveState(state);
          refresh();
        }
      );

      saveState(state);
    }

    let searchTimer;
    search.addEventListener("input", () => {
      clearTimeout(searchTimer);
      searchTimer = setTimeout(() => {
        state.q = search.value;
        saveState(state);
        refresh();
      }, 120);
    });

    $("type-filter").addEventListener("change", () => {
      state.type = $("type-filter").value;
      saveState(state);
      refresh();
    });

    refresh();
    document.body.classList.add("is-ready");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();

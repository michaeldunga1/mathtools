/**
 * Shared light/dark theme for MathTools pages.
 */
(function (global) {
  "use strict";

  const STORAGE_KEY = "mathtools-theme";

  function getPreferred() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === "light" || saved === "dark") return saved;
    } catch {
      /* ignore */
    }
    return "dark";
  }

  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      /* ignore */
    }
    const btn = document.getElementById("theme-toggle");
    if (btn) {
      btn.textContent = theme === "light" ? "Dark" : "Light";
      btn.setAttribute("aria-label", theme === "light" ? "Switch to dark theme" : "Switch to light theme");
    }
  }

  function initThemeToggle() {
    const current = getPreferred();
    applyTheme(current);

    const btn = document.getElementById("theme-toggle");
    if (!btn || btn.dataset.bound === "1") return;
    btn.dataset.bound = "1";
    btn.addEventListener("click", () => {
      const next = (document.documentElement.dataset.theme || "dark") === "dark" ? "light" : "dark";
      applyTheme(next);
    });
  }

  // Apply ASAP to avoid flash (script may load in <head> or early body)
  applyTheme(getPreferred());

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initThemeToggle);
  } else {
    initThemeToggle();
  }

  global.MathToolsTheme = { applyTheme, initThemeToggle, getPreferred };
})(typeof window !== "undefined" ? window : globalThis);

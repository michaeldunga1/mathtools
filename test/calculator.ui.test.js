/**
 * Calculator UI integration tests (jsdom).
 * Exercises keypad clicks against the real HTML/JS wiring.
 */
"use strict";

const assert = require("assert");
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");

const publicDir = path.join(__dirname, "../public");
const html = fs.readFileSync(path.join(publicDir, "calculator.html"), "utf8");
const js = fs.readFileSync(path.join(publicDir, "calculator.js"), "utf8");

function bootCalculator() {
  const dom = new JSDOM(html, {
    url: "http://localhost:3000/calculator.html",
    runScripts: "dangerously",
    pretendToBeVisual: true,
  });
  const { window } = dom;
  const scriptEl = window.document.createElement("script");
  scriptEl.textContent = js;
  window.document.body.appendChild(scriptEl);
  window.document.body.classList.add("is-ready");
  return window;
}

function click(window, label) {
  const btn = window.document.querySelector(
    `#calc-keypad button[aria-label="${label}"]`
  );
  assert.ok(btn, `button not found: ${label}`);
  btn.click();
}

function resultText(window) {
  return window.document.getElementById("calc-result").textContent.trim();
}

function expressionText(window) {
  return window.document.getElementById("calc-expression").textContent.trim();
}

function digitOrder(window) {
  return [...window.document.querySelectorAll(
    ".keypad-numblock .key-num[data-insert]"
  )]
    .map((el) => el.getAttribute("data-insert"))
    .filter((d) => /^[0-9]$/.test(d));
}

let passed = 0;
let failed = 0;

function test(name, fn) {
  try {
    fn();
    passed += 1;
    console.log(`PASS  ${name}`);
  } catch (err) {
    failed += 1;
    console.log(`FAIL  ${name}`);
    console.log(`      ${err.message}`);
  }
}

test("UI numpad digit order 7-8-9 / 4-5-6 / 1-2-3 / 0", () => {
  const w = bootCalculator();
  assert.deepStrictEqual(
    digitOrder(w),
    ["7", "8", "9", "4", "5", "6", "1", "2", "3", "0"]
  );
});

test("UI 3.14 × 2 = 6.28", () => {
  const w = bootCalculator();
  click(w, "Clear all");
  click(w, "3");
  click(w, "Decimal point");
  click(w, "1");
  click(w, "4");
  click(w, "Multiply");
  click(w, "2");
  click(w, "Equals");
  assert.strictEqual(resultText(w), "6.28");
});

test("UI 0.5 + 0.5 = 1", () => {
  const w = bootCalculator();
  click(w, "Clear all");
  click(w, "0");
  click(w, "Decimal point");
  click(w, "5");
  click(w, "Add");
  click(w, "0");
  click(w, "Decimal point");
  click(w, "5");
  click(w, "Equals");
  assert.strictEqual(resultText(w), "1");
});

test("UI 1.5 + 2.5 = 4", () => {
  const w = bootCalculator();
  click(w, "Clear all");
  click(w, "1");
  click(w, "Decimal point");
  click(w, "5");
  click(w, "Add");
  click(w, "2");
  click(w, "Decimal point");
  click(w, "5");
  click(w, "Equals");
  assert.strictEqual(resultText(w), "4");
});

test("UI 5 EXP 3 = 5000", () => {
  const w = bootCalculator();
  click(w, "Clear all");
  click(w, "5");
  click(w, "Scientific notation EXP");
  assert.ok(/5E$/i.test(expressionText(w)), `expression should end with 5E, got ${expressionText(w)}`);
  click(w, "3");
  click(w, "Equals");
  assert.strictEqual(resultText(w), "5000");
});

test("UI EXP alone shows friendly error", () => {
  const w = bootCalculator();
  click(w, "Clear all");
  click(w, "Scientific notation EXP");
  assert.strictEqual(resultText(w), "Enter a number before EXP");
});

test("UI e key inserts Euler constant", () => {
  const w = bootCalculator();
  click(w, "Clear all");
  click(w, "Euler's number");
  assert.ok(expressionText(w).includes("e"));
});

test("UI 2 + 3 × 4 = 14", () => {
  const w = bootCalculator();
  click(w, "Clear all");
  click(w, "2");
  click(w, "Add");
  click(w, "3");
  click(w, "Multiply");
  click(w, "4");
  click(w, "Equals");
  assert.strictEqual(resultText(w), "14");
});

test("UI sin(30) DEG = 0.5", () => {
  const w = bootCalculator();
  click(w, "Clear all");
  const sinBtn = w.document.querySelector(
    '#calc-keypad button[aria-label="Sine"]'
  );
  sinBtn.click();
  click(w, "3");
  click(w, "0");
  click(w, "Right parenthesis");
  click(w, "Equals");
  assert.strictEqual(resultText(w), "0.5");
});

console.log("");
console.log(`${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);

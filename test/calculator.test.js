/**
 * MathTools calculator regression tests.
 * Covers original success criteria plus decimal / EXP defects from eval_main_1.
 */
"use strict";

const assert = require("assert");
const fs = require("fs");
const path = require("path");
const { evaluate, formatResult, tokenize, CalcError } = require("../public/calculator.js");

function approxEqual(actual, expected, eps = 1e-10) {
  assert.ok(
    Math.abs(actual - expected) < eps,
    `expected ${expected}, got ${actual}`
  );
}

function expectError(fn, messageIncludes) {
  assert.throws(fn, (err) => {
    assert.ok(err instanceof CalcError, "should throw CalcError");
    if (messageIncludes) {
      assert.ok(
        String(err.message).includes(messageIncludes),
        `message "${err.message}" should include "${messageIncludes}"`
      );
    }
    return true;
  });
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

/* ── Original success criteria ── */
test("2 + 3 × 4 → 14", () => {
  approxEqual(evaluate("2 + 3 × 4"), 14);
});

test("sin(30) DEG → 0.5", () => {
  approxEqual(evaluate("sin(30)", { angleMode: "DEG" }), 0.5);
});

test("sqrt(81) → 9", () => {
  approxEqual(evaluate("sqrt(81)"), 9);
});

test("5! → 120", () => {
  approxEqual(evaluate("5!"), 120);
});

test("(2 + 3)^3 → 125", () => {
  approxEqual(evaluate("(2 + 3)^3"), 125);
});

test("sin(30) RAD differs from DEG", () => {
  const deg = evaluate("sin(30)", { angleMode: "DEG" });
  const rad = evaluate("sin(30)", { angleMode: "RAD" });
  approxEqual(deg, 0.5);
  approxEqual(rad, Math.sin(30));
  assert.ok(Math.abs(deg - rad) > 0.1);
});

/* ── Decimal tokenization defects ── */
test("tokenize 0.5 as one number token", () => {
  const tokens = tokenize("0.5");
  assert.strictEqual(tokens.length, 1);
  assert.strictEqual(tokens[0].type, "number");
  approxEqual(tokens[0].value, 0.5);
});

test("tokenize 3.14 as one number token", () => {
  const tokens = tokenize("3.14");
  assert.strictEqual(tokens.length, 1);
  approxEqual(tokens[0].value, 3.14);
});

test("tokenize 2.0 as one number token", () => {
  const tokens = tokenize("2.0");
  assert.strictEqual(tokens.length, 1);
  approxEqual(tokens[0].value, 2);
});

test("evaluate 0.5", () => {
  approxEqual(evaluate("0.5"), 0.5);
});

test("evaluate 3.14", () => {
  approxEqual(evaluate("3.14"), 3.14);
});

test("evaluate 2.0", () => {
  approxEqual(evaluate("2.0"), 2);
});

test("evaluate 1.5+2.5 → 4", () => {
  approxEqual(evaluate("1.5+2.5"), 4);
});

test("evaluate 3.14×2 → 6.28", () => {
  approxEqual(evaluate("3.14×2"), 6.28);
});

test("evaluate 5. → 5", () => {
  approxEqual(evaluate("5."), 5);
});

test("evaluate .5 → 0.5", () => {
  approxEqual(evaluate(".5"), 0.5);
});

test("formatResult trims trailing zeros", () => {
  assert.strictEqual(formatResult(2.0), "2");
  assert.strictEqual(formatResult(0.5), "0.5");
});

/* ── Scientific notation / EXP ── */
test("5E3 → 5000", () => {
  approxEqual(evaluate("5E3"), 5000);
});

test("1.5E2 → 150", () => {
  approxEqual(evaluate("1.5E2"), 150);
});

test("2.5e-1 → 0.25", () => {
  approxEqual(evaluate("2.5e-1"), 0.25);
});

test("incomplete EXP 5E errors", () => {
  expectError(() => evaluate("5E"), "scientific");
});

test("Euler constant e still works", () => {
  approxEqual(evaluate("ln(e)"), 1);
});

test("e after operator is constant, not EXP", () => {
  approxEqual(evaluate("2×e"), 2 * Math.E);
});

/* ── Extra regressions still green ── */
test("log(1000) → 3", () => {
  approxEqual(evaluate("log(1000)"), 3);
});

test("abs(-7) → 7", () => {
  approxEqual(evaluate("abs(-7)"), 7);
});

test("division by zero friendly error", () => {
  expectError(() => evaluate("1/0"), "Division by zero");
});

test("no dynamic code APIs in calculator.js", () => {
  const src = fs.readFileSync(
    path.join(__dirname, "../public/calculator.js"),
    "utf8"
  );
  assert.ok(!/(?<![\w.])eval\s*\(/.test(src), "must not call eval(");
  assert.ok(!/(?<![\w.])Function\s*\(/.test(src), "must not call Function(");
});

test("numpad markup keeps standard digit order", () => {
  const html = fs.readFileSync(
    path.join(__dirname, "../public/calculator.html"),
    "utf8"
  );
  const block = html.match(
    /keypad-numblock[\s\S]*?<\/div>/
  );
  assert.ok(block, "keypad-numblock missing");
  const digits = [...block[0].matchAll(/data-insert="([0-9])"/g)].map((m) => m[1]);
  assert.deepStrictEqual(
    digits,
    ["7", "8", "9", "4", "5", "6", "1", "2", "3", "0"],
    `digit order was ${digits.join(",")}`
  );
});

test("CSS numblock is 4-column at all breakpoints", () => {
  const css = fs.readFileSync(
    path.join(__dirname, "../public/calculator.css"),
    "utf8"
  );
  assert.ok(
    /\.keypad-numblock\s*\{[\s\S]*?grid-template-columns:\s*repeat\(4/.test(css) ||
      /\.key-row-4,\s*\.keypad-numblock\s*\{[\s\S]*?repeat\(4/.test(css),
    "numblock must use 4 columns"
  );
  assert.ok(
    !/\.calc-keypad\s*\{[^}]*grid-template-columns:\s*repeat\(4/.test(
      css.replace(/@media[^{]+\{[\s\S]*?\}/g, "")
    ),
    "outer keypad should not be a flat 4-col grid that scrambles rows"
  );
});

console.log("");
console.log(`${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);

/**
 * MathTools Hub regression tests.
 * Tool count, safe APIs, category coverage, and success examples.
 */
"use strict";

const assert = require("assert");
const fs = require("fs");
const path = require("path");
const {
  TOOLS,
  CATEGORIES,
  calculateTool,
  filterTools,
  categoryCounts,
  categoryForSearchInput,
  formatNumber,
} = require("../public/tools.js");

function approxEqual(actual, expected, eps = 1e-9) {
  assert.ok(
    Math.abs(actual - expected) < eps,
    `expected ${expected}, got ${actual}`
  );
}

function expectOk(id, values) {
  const out = calculateTool(id, values);
  assert.ok(out.ok, `${id} failed: ${out.error}`);
  return out;
}

function expectFail(id, values, messageIncludes) {
  const out = calculateTool(id, values);
  assert.strictEqual(out.ok, false, `${id} should fail`);
  if (messageIncludes) {
    assert.ok(
      String(out.error).includes(messageIncludes),
      `message "${out.error}" should include "${messageIncludes}"`
    );
  }
  return out;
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

/* ── Catalog shape ── */
test("tool count is >= 35", () => {
  assert.ok(TOOLS.length >= 35, `only ${TOOLS.length} tools`);
});

test("each tool has required fields", () => {
  for (const t of TOOLS) {
    assert.ok(t.id && t.category && t.name && t.description, t.id);
    assert.ok(Array.isArray(t.inputs) && t.inputs.length, t.id);
    assert.strictEqual(typeof t.calculate, "function", t.id);
  }
});

test("unique tool ids", () => {
  const ids = TOOLS.map((t) => t.id);
  assert.strictEqual(ids.length, new Set(ids).size);
});

test("categories cover expected domains", () => {
  const needed = [
    "Algebra",
    "Geometry",
    "Trigonometry",
    "Statistics",
    "Probability",
    "Number theory",
    "Finance",
    "Matrices",
  ];
  for (const cat of needed) {
    assert.ok(CATEGORIES.includes(cat), `missing category ${cat}`);
    assert.ok(TOOLS.some((t) => t.category === cat), `no tools in ${cat}`);
  }
});

test("no eval or Function in tools.js", () => {
  const src = fs.readFileSync(
    path.join(__dirname, "../public/tools.js"),
    "utf8"
  );
  assert.ok(!/(?<![\w.])eval\s*\(/.test(src), "must not call eval(");
  assert.ok(!/(?<![\w.])Function\s*\(/.test(src), "must not call Function(");
});

test("filterTools and categoryCounts shape", () => {
  const all = filterTools("", "All");
  assert.strictEqual(all.length, TOOLS.length);
  const quad = filterTools("quadratic", "All");
  assert.ok(quad.some((t) => t.id === "quadratic"));
  const algebra = filterTools("", "Algebra");
  assert.ok(algebra.every((t) => t.category === "Algebra"));
  const counts = categoryCounts("");
  assert.strictEqual(counts.All, TOOLS.length);
  assert.ok(counts.Algebra > 0);
});

test("search input clears active category to prevent false empty results", () => {
  assert.strictEqual(categoryForSearchInput("heron", "Finance", ""), "All");
  assert.strictEqual(categoryForSearchInput("", "Finance", ""), "Finance");
  assert.strictEqual(categoryForSearchInput("loan", "All", ""), "All");
});

test("formatNumber trims trailing zeros", () => {
  assert.strictEqual(formatNumber(2.0), "2");
  assert.strictEqual(formatNumber(0.5), "0.5");
});

/* ── Success examples from brief ── */
test("quadratic 1, -3, 2 → roots 2 and 1", () => {
  const out = expectOk("quadratic", { a: "1", b: "-3", c: "2" });
  assert.deepStrictEqual(out.data.roots.slice().sort((a, b) => a - b), [1, 2]);
  assert.ok(out.result.includes("2") && out.result.includes("1"));
});

test("GCD 48, 18 → 6", () => {
  const out = expectOk("gcd", { nums: "48, 18" });
  assert.strictEqual(out.data.gcd, 6);
  assert.strictEqual(out.result, "6");
});

test("LCM 12, 18 → 36", () => {
  const out = expectOk("lcm", { nums: "12, 18" });
  assert.strictEqual(out.data.lcm, 36);
});

test("circle radius 3 → area ≈ 28.2743338823", () => {
  const out = expectOk("circle", { r: "3" });
  approxEqual(out.data.area, Math.PI * 9, 1e-10);
  approxEqual(out.data.area, 28.274333882308138, 1e-9);
});

test("mean list 1,2,3,4 → 2.5", () => {
  const out = expectOk("descriptive", { list: "1,2,3,4" });
  approxEqual(out.data.mean, 2.5);
});

test("nCr 5,2 → 10", () => {
  const out = expectOk("combinations", { n: "5", r: "2" });
  assert.strictEqual(out.data.value, 10);
});

test("simple interest 1000, 5, 2 → 100", () => {
  const out = expectOk("simple-interest", { P: "1000", rate: "5", t: "2" });
  approxEqual(out.data.interest, 100);
});

test("2x2 determinant [[1,2],[3,4]] → -2", () => {
  const out = expectOk("det2", { a: "1", b: "2", c: "3", d: "4" });
  assert.strictEqual(out.data.det, -2);
});

test("fraction simplify 8/12 → 2/3", () => {
  const out = expectOk("fraction-simplify", { frac: "8/12" });
  assert.strictEqual(out.data.num, 2);
  assert.strictEqual(out.data.den, 3);
  assert.strictEqual(out.result, "2/3");
});

/* ── Representative calculations per category ── */
test("algebra: linear and distance", () => {
  const lin = expectOk("linear", { a: "2", b: "3", c: "11" });
  approxEqual(lin.data.x, 4);
  const dist = expectOk("distance", { x1: "0", y1: "0", x2: "3", y2: "4" });
  approxEqual(dist.data.distance, 5);
});

test("geometry: heron 3-4-5 and pythagorean", () => {
  const h = expectOk("heron", { a: "3", b: "4", c: "5" });
  approxEqual(h.data.area, 6);
  const p = expectOk("pythagorean", { a: "3", b: "4", c: "" });
  approxEqual(p.data.c, 5);
});

test("trigonometry: deg-rad and right triangle", () => {
  const r = expectOk("deg-rad", { mode: "toRad", value: "180" });
  approxEqual(r.data.radians, Math.PI);
  const rt = expectOk("right-triangle", { a: "3", b: "4" });
  approxEqual(rt.data.c, 5);
});

test("statistics: sample variance and z-score", () => {
  const z = expectOk("z-score", { x: "85", mean: "70", sd: "10" });
  approxEqual(z.data.z, 1.5);
  const s = expectOk("sample-variance", { list: "2,4,4,4,5,5,7,9" });
  approxEqual(s.data.variance, 4.571428571428571, 1e-9);
});

test("probability: factorial and nPr", () => {
  const f = expectOk("factorial", { n: "5" });
  assert.strictEqual(f.data.value, 120);
  const p = expectOk("permutations", { n: "5", r: "2" });
  assert.strictEqual(p.data.value, 20);
});

test("number theory: prime factors and ratio", () => {
  const pf = expectOk("prime-factors", { n: "60" });
  assert.deepStrictEqual(pf.data.factors, [
    [2, 2],
    [3, 1],
    [5, 1],
  ]);
  const ratio = expectOk("ratio", { a: "8", b: "12" });
  assert.strictEqual(ratio.result, "2:3");
});

test("finance: compound interest and discount", () => {
  const d = expectOk("discount", { price: "80", pct: "25" });
  approxEqual(d.data.sale, 60);
  const c = expectOk("compound-interest", {
    P: "1000",
    rate: "5",
    t: "1",
    n: "1",
  });
  approxEqual(c.data.amount, 1050);
});

test("matrices: inverse and system", () => {
  const inv = expectOk("inv2", { a: "4", b: "7", c: "2", d: "6" });
  approxEqual(inv.data.det, 10);
  const sys = expectOk("system2", {
    a: "2",
    b: "1",
    e: "5",
    c: "1",
    d: "3",
    f: "5",
  });
  approxEqual(sys.data.x, 2);
  approxEqual(sys.data.y, 1);
});

/* ── Edge cases ── */
test("invalid triangle errors", () => {
  expectFail("heron", { a: "1", b: "2", c: "10" }, "Invalid triangle");
});

test("division by zero friendly errors", () => {
  expectFail("linear", { a: "0", b: "1", c: "2" }, "cannot be 0");
  expectFail("unit-rate", { amount: "10", qty: "0" }, "cannot be 0");
  expectFail("modulo", { a: "5", b: "0" }, "Division by zero");
});

test("impossible 2x2 system", () => {
  expectFail(
    "system2",
    { a: "1", b: "2", e: "3", c: "2", d: "4", f: "7" },
    "determinant 0"
  );
});

test("negative factorial errors", () => {
  expectFail("factorial", { n: "-1" }, "non-negative");
});

test("singular matrix has no inverse", () => {
  expectFail("inv2", { a: "1", b: "2", c: "2", d: "4" }, "singular");
});

test("HTML page and nav wiring exist", () => {
  const html = fs.readFileSync(
    path.join(__dirname, "../public/tools.html"),
    "utf8"
  );
  assert.ok(html.includes('id="tools-grid"'));
  assert.ok(html.includes("Math toolbox"));
  assert.ok(html.includes("tools.js"));

  const index = fs.readFileSync(
    path.join(__dirname, "../public/index.html"),
    "utf8"
  );
  assert.ok(index.includes("/tools.html"));
  assert.ok(index.includes("/reference.html"));

  const calc = fs.readFileSync(
    path.join(__dirname, "../public/calculator.html"),
    "utf8"
  );
  assert.ok(calc.includes("/tools.html"));
  assert.ok(calc.includes("/reference.html"));

  const ref = fs.readFileSync(
    path.join(__dirname, "../public/reference.html"),
    "utf8"
  );
  assert.ok(ref.includes("data/reference.js"));
  assert.ok(ref.includes("reference-app.js"));

  const refApp = fs.readFileSync(
    path.join(__dirname, "../public/reference-app.js"),
    "utf8"
  );
  assert.ok(
    refApp.includes('classList.add("is-ready")') ||
      refApp.includes("classList.add('is-ready')"),
    "reference-app must set body.is-ready so .reveal content becomes visible"
  );
});

console.log("");
console.log(`${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);

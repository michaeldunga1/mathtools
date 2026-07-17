/**
 * Formula reference catalog integrity tests.
 */
const fs = require("fs");
const path = require("path");
const assert = require("assert");

const jsonPath = path.join(__dirname, "..", "public", "data", "reference.json");
const raw = fs.readFileSync(jsonPath, "utf8");
const data = JSON.parse(raw);

assert.ok(Array.isArray(data.fields), "fields array");
assert.ok(Array.isArray(data.entries), "entries array");
assert.ok(data.fields.length >= 30, `expected ≥30 fields, got ${data.fields.length}`);
assert.ok(data.entries.length >= 600, `expected ≥600 entries, got ${data.entries.length}`);

const fieldNames = new Set(data.fields.map((f) => f.name));
const ids = new Set();
const types = new Set([
  "formula",
  "concept",
  "identity",
  "theorem",
  "constant",
  "law",
  "definition",
  "table",
  "procedure",
]);

for (const e of data.entries) {
  assert.ok(e.id && typeof e.id === "string", "entry id");
  assert.ok(!ids.has(e.id), `duplicate id ${e.id}`);
  ids.add(e.id);
  assert.ok(fieldNames.has(e.field), `unknown field ${e.field} on ${e.id}`);
  assert.ok(types.has(e.type), `bad type ${e.type} on ${e.id}`);
  assert.ok(e.name, `missing name on ${e.id}`);
  assert.ok(e.description, `missing description on ${e.id}`);
  if (["formula", "identity", "law"].includes(e.type)) {
    assert.ok(e.formula, `missing formula on ${e.id}`);
  }
}

for (const e of data.entries) {
  for (const rel of e.related || []) {
    assert.ok(ids.has(rel), `broken related link ${rel} from ${e.id}`);
  }
}

const covered = new Set(data.entries.map((e) => e.field));
assert.strictEqual(covered.size, data.fields.length, "every field should have entries");

console.log(
  `reference.test.js OK — ${data.entries.length} entries, ${data.fields.length} fields`
);

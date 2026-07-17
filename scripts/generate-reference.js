#!/usr/bin/env node
/** Regenerate reference data via the Python builder. */
const { spawnSync } = require("child_process");
const path = require("path");
const res = spawnSync("python3", [path.join(__dirname, "build_reference_data.py")], {
  stdio: "inherit",
});
process.exit(res.status == null ? 1 : res.status);

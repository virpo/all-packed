import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

test("keeps the deployable app at repository root", () => {
  for (const file of [
    "index.html",
    "app.js",
    "data.js",
    "recommend.js",
    "state.js",
    "styles.css",
    "manifest.webmanifest",
  ]) {
    assert.equal(fs.existsSync(file), true, `${file} must exist at repository root`);
  }
});

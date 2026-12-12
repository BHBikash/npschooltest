const test = require("node:test");
const assert = require("node:assert/strict");
const { queryString } = require("../utils/query");

test("plain text passes through, trimmed", () => {
  assert.equal(queryString("sports"), "sports");
  assert.equal(queryString("  sports "), "sports");
});

test("anything that is not plain text is ignored", () => {
  assert.equal(queryString({ $ne: "x" }), "");
  assert.equal(queryString(["a", "b"]), "");
  assert.equal(queryString(undefined), "");
  assert.equal(queryString(42), "");
});

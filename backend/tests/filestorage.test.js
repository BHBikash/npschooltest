const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { removeUpload } = require("../services/filestorage");

const uploadsRoot = path.join(__dirname, "..", "uploads");
const folder = path.join(uploadsRoot, `zz-test-${process.pid}`);

test.before(() => fs.mkdirSync(folder, { recursive: true }));
test.after(() => {
  fs.rmSync(folder, { recursive: true, force: true });
  if (fs.existsSync(uploadsRoot) && fs.readdirSync(uploadsRoot).length === 0) fs.rmdirSync(uploadsRoot);
});

test("deletes an uploaded file", async () => {
  const file = path.join(folder, "a.jpg");
  fs.writeFileSync(file, "x");
  await removeUpload(`/uploads/${path.basename(folder)}/a.jpg`);
  assert.equal(fs.existsSync(file), false);
});

test("a file that is already gone is not an error", async () => {
  await removeUpload(`/uploads/${path.basename(folder)}/missing.jpg`);
});

test("cannot reach outside the uploads folder", async () => {
  const outside = path.join(__dirname, "..", "package.json");
  await removeUpload("/uploads/../package.json");
  await removeUpload(`/uploads/${path.basename(folder)}/../../package.json`);
  assert.equal(fs.existsSync(outside), true);
});

test("ignores empty values and links to other websites", async () => {
  await removeUpload("");
  await removeUpload(undefined);
  await removeUpload("https://example.com/uploads/x.jpg");
});

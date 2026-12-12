const test = require("node:test");
const assert = require("node:assert/strict");
const { replaceModule, call } = require("./helpers");

const saved = [];
replaceModule("../models/admission", { create: async (data) => saved.push(data) });
replaceModule("../services/activitylogger", async () => {});
const { createAdmission } = require("../controllers/admissioncontroller");

const valid = {
  applicantName: "  Rahim Uddin ",
  gradeAppliedFor: "Class Three",
  guardianName: "Karim Uddin",
  contact: "01712345678",
  submittedBy: "",
  language: "bn"
};

test.beforeEach(() => {
  saved.length = 0;
});

test("saves a complete application, trimmed", async () => {
  const { res, error } = await call(createAdmission, valid);
  assert.equal(error, null);
  assert.equal(res.statusCode, 201);
  assert.equal(saved.length, 1);
  assert.equal(saved[0].applicantName, "Rahim Uddin");
  assert.equal(saved[0].language, "bn");
});

test("the answer never contains the saved record", async () => {
  const { res } = await call(createAdmission, valid);
  assert.deepEqual(Object.keys(res.body), ["message"]);
});

test("accepts Bengali digits in the phone number", async () => {
  const { error } = await call(createAdmission, { ...valid, contact: "০১৭১২৩৪৫৬৭৮" });
  assert.equal(error, null);
  assert.equal(saved.length, 1);
});

test("rejects missing fields and bad phone numbers", async () => {
  const missing = await call(createAdmission, { ...valid, guardianName: "" });
  assert.equal(missing.res.statusCode, 400);
  const badPhone = await call(createAdmission, { ...valid, contact: "call me maybe" });
  assert.equal(badPhone.res.statusCode, 400);
  assert.equal(saved.length, 0);
});

test("the hidden trap field makes it look successful but saves nothing", async () => {
  const { res } = await call(createAdmission, { ...valid, website: "http://spam.example" });
  assert.equal(res.statusCode, 201);
  assert.equal(saved.length, 0);
});

test("an unknown language falls back to English and very long text is cut", async () => {
  await call(createAdmission, { ...valid, language: "fr", applicantName: "A".repeat(500) });
  assert.equal(saved[0].language, "en");
  assert.equal(saved[0].applicantName.length, 100);
});
